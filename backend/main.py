
import os
import uuid
import logging
from datetime import datetime, timezone
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage
from supabase import create_client


# =====================================================
# 1. CONFIGURATION
# =====================================================

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("interview-assistant")

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not GOOGLE_API_KEY:
    raise RuntimeError("GOOGLE_API_KEY is missing from backend/.env")

llm = ChatGoogleGenerativeAI(
    model=MODEL_NAME,
    google_api_key=GOOGLE_API_KEY,
    temperature=0.2,
)

# Supabase is optional for interview operation.
# If connection fails, the interview can still continue.
supabase = None

if SUPABASE_URL and SUPABASE_KEY:
    try:
        supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
        logger.info("Supabase client initialized.")
    except Exception:
        logger.exception("Supabase initialization failed. Database saving disabled.")
else:
    logger.warning("Supabase credentials missing. Database saving disabled.")


app = FastAPI(title="AI Interview Assistant")


# =====================================================
# 2. CORS
# =====================================================

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# 3. INTERVIEW QUESTIONS
# =====================================================

BASIC_QUESTIONS = [
    "What is your name?",
    "Where did you complete your education?",
    "What are your technical skills?",
]

MODULE_QUESTIONS = {
    "AI Engineer": [
        "What is the difference between RAG and fine-tuning?",
        "How does a Transformer architecture handle long-range dependencies?",
        "What is the vanishing gradient problem in deep neural networks?",
        "How does an embedding model convert text into vector representations?",
        "What is the difference between an AI agent and a traditional LLM-based chatbot?",
    ],

    "Data Science": [
        "What is the difference between L1 and L2 regularization?",
        "What is multicollinearity, and how does it affect regression models?",
        "What is the difference between bagging and boosting?",
        "How does Principal Component Analysis reduce dimensionality?",
        "What is the difference between precision, recall, and F1-score?",
    ],

    "Cyber Security": [
        "What is the difference between symmetric and asymmetric encryption?",
        "What is the difference between IDS and IPS?",
        "How does a SQL injection vulnerability occur?",
        "What is the difference between hashing and encryption?",
        "What is the principle of least privilege in cybersecurity?",
    ],

    "Gaming & Animation": [
        "What is the difference between forward and inverse kinematics?",
        "What is the difference between rasterization and ray tracing?",
        "What is the purpose of Level of Detail (LOD) in game development?",
        "What is the difference between rigid body and soft body physics?",
        "What is the difference between skeletal animation and blend shapes?",
    ],
}

PROJECT_QUESTION = (
    "Tell me about a project in this field that you are particularly proud of."
)

MAX_PROJECT_FOLLOWUPS = 2


# =====================================================
# 4. GEMINI ANSWER EVALUATION
# =====================================================

class AnswerEvaluation(BaseModel):
    relevant: bool = Field(
        description="Whether the answer meaningfully addresses the question."
    )

    abusive: bool = Field(
        description="Whether the answer contains abusive or inappropriate language."
    )

    follow_up_question: str = Field(
        default="",
        description="A useful follow-up question for project stages only."
    )


evaluator = llm.with_structured_output(AnswerEvaluation)


def evaluate_answer(question: str, answer: str, stage: str):
    prompt = f"""
You are evaluating a candidate's answer in a professional interview.

Stage: {stage}

Question:
{question}

Candidate answer:
{answer}

Rules:
1. relevant=True only if the answer meaningfully addresses the question.
2. Random words and unrelated answers are irrelevant.
3. Short but meaningful answers can be relevant.
4. abusive=True only for abusive or inappropriate language.
5. Do not create follow-ups for basic or technical questions.
6. For a relevant project answer, create one useful follow-up.
7. For a relevant project follow-up answer, create another useful follow-up.
8. If irrelevant, leave follow_up_question empty.
9. Never ask the same question again.
10. Keep the evaluation professional.
"""

    try:
        return evaluator.invoke([
            SystemMessage(content=prompt),
            HumanMessage(content=answer),
        ])
    except Exception:
        logger.exception("Gemini answer evaluation failed.")
        raise HTTPException(
            status_code=502,
            detail="AI evaluation failed. Please try submitting your answer again."
        )


# =====================================================
# 5. SAFE SUPABASE FUNCTIONS
# =====================================================

def db_insert_interview(interview_id, candidate_name, category):
    if supabase is None:
        return False

    try:
        supabase.table("interviews").insert({
            "id": interview_id,
            "candidate_name": candidate_name,
            "category": category,
            "status": "in_progress",
            "started_at": datetime.now(timezone.utc).isoformat(),
        }).execute()

        logger.info("Interview saved: %s", interview_id)
        return True

    except Exception:
        logger.exception("Could not save interview to Supabase.")
        return False

def db_save_answer(
    interview_id,
    question,
    answer,
    relevant,
    attempt_number=1,
):
    if supabase is None:
        return False

    try:
        supabase.table("interview_answers").insert({
            "interview_id": interview_id,
            "question": question,
            "answer": answer,
            "relevant": relevant,
            "attempt_number": attempt_number,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()

        logger.info("Answer saved for interview: %s", interview_id)
        return True

    except Exception:
        logger.exception("Could not save answer to Supabase.")
        return False

def db_update_status(interview_id, status):
    if supabase is None:
        return False

    try:
        update_data = {"status": status}

        if status in ["completed", "abandoned"]:
            update_data["completed_at"] = datetime.now(
                timezone.utc
            ).isoformat()

        supabase.table("interviews").update(
            update_data
        ).eq("id", interview_id).execute()

        return True

    except Exception:
        logger.exception("Could not update interview status.")
        return False


# =====================================================
# 6. SESSION STORAGE
# =====================================================

class Session:
    def __init__(self, category, candidate_name, interview_id):
        self.category = category
        self.candidate_name = candidate_name
        self.interview_id = interview_id

        self.basic_index = 1
        self.module_index = 0

        self.stage = "basic"
        self.project_followups = 0

        self.current_question = BASIC_QUESTIONS[1]
        self.completed = False


sessions = {}


# =====================================================
# 7. REQUEST / RESPONSE MODELS
# =====================================================

class StartRequest(BaseModel):
    category: str
    answer: str = Field(min_length=1)


class AnswerRequest(BaseModel):
    session_id: str
    answer: str = Field(min_length=1)


class StartResponse(BaseModel):
    session_id: str
    question: str


class AnswerResponse(BaseModel):
    question: Optional[str] = None
    completed: bool = False


# =====================================================
# 8. HELPER FUNCTIONS
# =====================================================

def get_feedback(evaluation):
    if evaluation.abusive:
        return (
            "Please keep your responses professional. "
            "We are moving on to the next question."
        )

    if not evaluation.relevant:
        return (
            "Your previous answer was still not relevant to the question. "
            "We cannot spend more time on it. Let's move on."
        )

    return ""


def add_feedback(question, feedback):
    if feedback:
        return f"{feedback}\n\n{question}"
    return question


def save_answer(session, question, answer, relevant):
    # Database errors do not stop the interview.
    db_save_answer(
        session.interview_id,
        question,
        answer,
        relevant,
        attempt_number=1,
    )


def get_next_basic_question(session):
    session.basic_index += 1

    if session.basic_index < len(BASIC_QUESTIONS):
        session.current_question = BASIC_QUESTIONS[session.basic_index]
        return session.current_question

    session.stage = "module"
    session.module_index = 0
    session.current_question = MODULE_QUESTIONS[session.category][0]

    return session.current_question


def get_next_module_question(session):
    session.module_index += 1

    questions = MODULE_QUESTIONS[session.category]

    if session.module_index < len(questions):
        session.current_question = questions[session.module_index]
        return session.current_question

    session.stage = "project"
    session.current_question = PROJECT_QUESTION

    return session.current_question


def complete_session(session):
    if not session.completed:
        db_update_status(session.interview_id, "completed")

    session.completed = True
    session.stage = "completed"
    session.current_question = ""

    return (
        "Thank you for completing the interview! "
        "Your responses have been recorded. "
        "We appreciate your time and wish you the best."
    )


# =====================================================
# 9. HEALTH CHECK
# =====================================================

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "database_configured": supabase is not None,
    }


# =====================================================
# 10. START INTERVIEW
# =====================================================

@app.post("/api/interview/start", response_model=StartResponse)
def start_interview(request: StartRequest):
    category = request.category.strip()
    candidate_name = request.answer.strip()

    if category not in MODULE_QUESTIONS:
        raise HTTPException(
            status_code=400,
            detail="Invalid interview category."
        )

    if not candidate_name:
        raise HTTPException(
            status_code=400,
            detail="Please provide your name."
        )

    interview_id = str(uuid.uuid4())

    # Best-effort database saving. Never block interview startup.
    db_insert_interview(
        interview_id,
        candidate_name,
        category,
    )

    db_save_answer(
        interview_id,
        BASIC_QUESTIONS[0],
        candidate_name,
        True,
    )

    session = Session(
        category,
        candidate_name,
        interview_id,
    )

    sessions[interview_id] = session

    return StartResponse(
        session_id=interview_id,
        question=session.current_question,
    )


# =====================================================
# 11. SUBMIT ANSWER
# =====================================================

@app.post("/api/interview/answer", response_model=AnswerResponse)
def submit_answer(request: AnswerRequest):
    session = sessions.get(request.session_id)

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Interview session not found. Please start again."
        )

    if session.completed:
        return AnswerResponse(
            question=None,
            completed=True,
        )

    answer = request.answer.strip()

    if not answer:
        answer = "No answer provided."

    current_question = session.current_question

    # -----------------------------------------------
    # BASIC QUESTIONS
    # -----------------------------------------------

    if session.stage == "basic":
        evaluation = evaluate_answer(
            current_question,
            answer,
            "basic",
        )

        save_answer(
            session,
            current_question,
            answer,
            evaluation.relevant,
        )

        feedback = get_feedback(evaluation)
        next_question = get_next_basic_question(session)

        return AnswerResponse(
            question=add_feedback(next_question, feedback),
            completed=False,
        )

    # -----------------------------------------------
    # TECHNICAL MODULE QUESTIONS
    # -----------------------------------------------

    if session.stage == "module":
        evaluation = evaluate_answer(
            current_question,
            answer,
            "module",
        )

        save_answer(
            session,
            current_question,
            answer,
            evaluation.relevant,
        )

        feedback = get_feedback(evaluation)
        next_question = get_next_module_question(session)

        return AnswerResponse(
            question=add_feedback(next_question, feedback),
            completed=False,
        )

    # -----------------------------------------------
    # PROJECT QUESTION
    # -----------------------------------------------

    if session.stage == "project":
        evaluation = evaluate_answer(
            current_question,
            answer,
            "project",
        )

        save_answer(
            session,
            current_question,
            answer,
            evaluation.relevant,
        )

        feedback = get_feedback(evaluation)

        follow_up = evaluation.follow_up_question.strip()

        if not follow_up:
            follow_up = (
                "What was your specific role and contribution "
                "in this project?"
            )

        session.stage = "project_followup"
        session.project_followups = 1
        session.current_question = follow_up

        return AnswerResponse(
            question=add_feedback(follow_up, feedback),
            completed=False,
        )

    # -----------------------------------------------
    # PROJECT FOLLOW-UP QUESTIONS
    # -----------------------------------------------

    if session.stage == "project_followup":
        evaluation = evaluate_answer(
            current_question,
            answer,
            "project_followup",
        )

        save_answer(
            session,
            current_question,
            answer,
            evaluation.relevant,
        )

        feedback = get_feedback(evaluation)

        if session.project_followups >= MAX_PROJECT_FOLLOWUPS:
            closing_message = complete_session(session)

            return AnswerResponse(
                question=add_feedback(closing_message, feedback),
                completed=True,
            )

        follow_up = evaluation.follow_up_question.strip()

        if not follow_up:
            follow_up = (
                "What was the biggest challenge you faced "
                "while working on this project?"
            )

        session.project_followups += 1
        session.current_question = follow_up

        return AnswerResponse(
            question=add_feedback(follow_up, feedback),
            completed=False,
        )

    closing_message = complete_session(session)

    return AnswerResponse(
        question=closing_message,
        completed=True,
    )


# =====================================================
# 12. CLOSE INTERVIEW
# =====================================================

@app.delete("/api/interview/{session_id}")
def delete_interview(session_id: str):
    session = sessions.get(session_id)

    if session:
        if not session.completed:
            db_update_status(
                session.interview_id,
                "abandoned",
            )

        sessions.pop(session_id, None)

    return {"message": "Interview session closed."}
