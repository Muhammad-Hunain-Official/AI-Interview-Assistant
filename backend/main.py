
import os
import uuid
import random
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

    # -----------------------------------------------
    # AI ENGINEER - 20 QUESTIONS
    # -----------------------------------------------

    "AI Engineer": [
        "What is the difference between RAG and fine-tuning?",
        "How does a Transformer architecture handle long-range dependencies?",
        "What is the vanishing gradient problem in deep neural networks?",
        "How does an embedding model convert text into vector representations?",
        "What is the difference between an AI agent and a traditional LLM-based chatbot?",
        "How does the attention mechanism work in Transformer models?",
        "What is the difference between dense and sparse vector retrieval?",
        "How does cosine similarity measure semantic similarity between embeddings?",
        "What is the role of chunking in a RAG pipeline?",
        "How does a vector database differ from a traditional relational database?",
        "What is the difference between supervised and self-supervised learning?",
        "How does LoRA reduce the computational cost of fine-tuning?",
        "What is hallucination in LLMs, and how can it be reduced?",
        "How does temperature affect the output of a language model?",
        "What is the difference between function calling and tool calling in AI agents?",
        "How does an AI agent decide which tool to execute?",
        "What is the difference between precision and recall in information retrieval?",
        "What is prompt injection, and why is it a security concern for AI applications?",
        "How would you evaluate the performance of a RAG-based application?",
        "What are the major challenges when deploying LLM applications in production?"
    ],

    # -----------------------------------------------
    # DATA SCIENCE - 20 QUESTIONS
    # -----------------------------------------------

    "Data Science": [
        "What is the difference between L1 and L2 regularization?",
        "What is multicollinearity, and how does it affect regression models?",
        "What is the difference between bagging and boosting?",
        "How does Principal Component Analysis reduce dimensionality?",
        "What is the difference between precision, recall, and F1-score?",
        "What is the bias-variance tradeoff in machine learning?",
        "How does cross-validation help evaluate a machine learning model?",
        "What is the difference between feature selection and feature extraction?",
        "How does gradient descent optimize model parameters?",
        "What is the difference between classification and regression?",
        "How does an ensemble learning method improve prediction accuracy?",
        "What is data leakage, and how can it affect model evaluation?",
        "How would you handle missing values in a large dataset?",
        "What is the difference between normalization and standardization?",
        "How does the Random Forest algorithm make predictions?",
        "What is the purpose of a confusion matrix?",
        "How does K-Means clustering determine its clusters?",
        "What is the difference between parametric and non-parametric models?",
        "How would you detect and handle outliers in a dataset?",
        "What factors would you consider when selecting a machine learning algorithm?"
    ],

    # -----------------------------------------------
    # CYBER SECURITY - 20 QUESTIONS
    # -----------------------------------------------

    "Cyber Security": [
        "What is the difference between symmetric and asymmetric encryption?",
        "What is the difference between IDS and IPS?",
        "How does a SQL injection vulnerability occur?",
        "What is the difference between hashing and encryption?",
        "What is the principle of least privilege in cybersecurity?",
        "What is the difference between authentication and authorization?",
        "How does a Man-in-the-Middle attack compromise communication?",
        "What is the role of a firewall in network security?",
        "What is the difference between TCP and UDP from a security perspective?",
        "How does a Public Key Infrastructure (PKI) work?",
        "What is a zero-day vulnerability?",
        "How does multi-factor authentication improve account security?",
        "What is the difference between vulnerability assessment and penetration testing?",
        "What is the purpose of digital certificates?",
        "How does a Distributed Denial-of-Service attack affect a system?",
        "What is the difference between black-box and white-box security testing?",
        "What is the role of SIEM in security monitoring?",
        "How does cross-site scripting (XSS) affect web applications?",
        "What is the principle of defense in depth?",
        "How would you approach identifying security weaknesses in an application?"
    ],

    # -----------------------------------------------
    # GAMING & ANIMATION - 20 QUESTIONS
    # -----------------------------------------------

    "Gaming & Animation": [
        "What is the difference between forward and inverse kinematics?",
        "What is the difference between rasterization and ray tracing?",
        "What is the purpose of Level of Detail (LOD) in game development?",
        "What is the difference between rigid body and soft body physics?",
        "What is the difference between skeletal animation and blend shapes?",
        "How does a game engine handle collision detection?",
        "What is the difference between frame rate and frame time?",
        "How does a physics engine simulate realistic object movement?",
        "What is the role of shaders in computer graphics?",
        "What is the difference between vertex and fragment shaders?",
        "How does texture mapping improve the visual appearance of 3D objects?",
        "What is the difference between local space and world space transformations?",
        "How does occlusion culling improve game performance?",
        "What is the purpose of a game loop?",
        "How does procedural generation work in game development?",
        "What is the difference between keyframe animation and motion capture?",
        "How does skeletal rigging work in 3D character animation?",
        "What is the role of a scene graph in a game engine?",
        "How does inverse kinematics help create realistic character movement?",
        "What techniques can be used to optimize a 3D game for real-time performance?"
    ],
}

QUESTIONS_PER_INTERVIEW = 8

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

    has_project: bool = Field(
        default=True,
        description=(
            "For project-stage answers only: False if the candidate "
            "clearly indicates that they have no project or have never "
            "worked on any project. True if they describe an actual project."
        )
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

GENERAL RULES:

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

PROJECT DETECTION RULES:

11. When stage is "project", carefully identify whether the candidate
actually has a project.

12. If the candidate explicitly says they have no project, have never
created a project, have not worked on any project, or have no
project experience, set has_project=False.

13. Examples:
- I don't have any project.
- I haven't made a project yet.
- I have no project experience.
- I haven't worked on any project.
- No, I haven't built anything yet.

14. If has_project=False:
- Do not generate any follow-up question.
- Leave follow_up_question empty.
- Do not ask about their role or contribution.
- Do not ask about project challenges.

15. If the candidate describes an actual project, set has_project=True.

16. For all stages other than "project", keep has_project=True.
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

        # Select 8 unique random questions per interview.
        self.module_questions = random.sample(
            MODULE_QUESTIONS[category],
            QUESTIONS_PER_INTERVIEW
        )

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

    session.current_question = session.module_questions[0]

    return session.current_question


def get_next_module_question(session):

    session.module_index += 1

    questions = session.module_questions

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

    logger.info(
        "Interview started: category=%s, session=%s",
        category,
        interview_id
    )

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

        # Candidate has no project.
        # Complete interview without follow-ups.

        if not evaluation.has_project:

            session.completed = True

            closing_message = complete_session(session)

            return AnswerResponse(
                question=(
                    "Okay, no problem! Thank you for your time.\n\n"
                    + closing_message
                ),
                completed=True,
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
