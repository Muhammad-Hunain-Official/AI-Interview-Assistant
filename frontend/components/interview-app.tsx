
'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  AudioLines,
  BrainCircuit,
  Check,
  ChartNoAxesColumnIncreasing,
  Clock3,
  FileCheck2,
  Focus,
  Gamepad2,
  LockKeyhole,
  Shield,
  ShieldCheck,
  Sparkles,
  Video,
} from 'lucide-react'

const DURATION_SECONDS = 20 * 60
const FIRST_GREETING = 'Hello, Welcome to your interview. To begin, what is your name?'
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000'

type StartResponse = {
  session_id: string
  question: string
}

type AnswerResponse = {
  question: string | null
  completed: boolean
}

type ChatMessage = {
  id: number
  role: 'assistant' | 'user'
  content: string
}

const categories = [
  {
    title: 'AI Engineer',
    description: 'Build intelligent systems and put machine learning into practice.',
    icon: BrainCircuit,
  },
  {
    title: 'Data Science',
    description: 'Explore data, uncover patterns, and turn insights into decisions.',
    icon: ChartNoAxesColumnIncreasing,
  },
  {
    title: 'Cyber Security',
    description: 'Protect systems and reason through real-world security challenges.',
    icon: Shield,
  },
  {
    title: 'Gaming & Animation',
    description: 'Bring interactive worlds and visual ideas to life.',
    icon: Gamepad2,
  },
] as const

const terms = [
  'The interview duration is strictly limited to 20 minutes.',
  'Complete the interview independently without external assistance.',
  'Do not switch browser tabs or navigate away from the interview window.',
  'Maintain a stable internet connection throughout the interview.',
  'Once the timer reaches zero, the interview will automatically end.',
]

function CountdownTimer({ remaining }: { remaining: number }) {
  const warning = remaining <= 300 && remaining > 60
  const urgent = remaining <= 60
  const minutes = Math.floor(remaining / 60).toString().padStart(2, '0')
  const seconds = (remaining % 60).toString().padStart(2, '0')

  return (
    <div
      className={`timer-pill${urgent ? ' timer-urgent' : warning ? ' timer-warning' : ''}`}
      aria-label={`${minutes} minutes and ${seconds} seconds remaining`}
    >
      <Clock3 size={16} aria-hidden="true" />
      <span className="timer-digits" aria-live="off">
        {minutes}:{seconds}
      </span>
      <span className="timer-caption">remaining</span>
    </div>
  )
}

function TermsAndConditions({
  accepted,
  onChange,
}: {
  accepted: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <section className="terms-card" aria-labelledby="terms-title">
      <div className="terms-heading">
        <div className="terms-icon">
          <FileCheck2 size={17} aria-hidden="true" />
        </div>
        <div>
          <h2 id="terms-title">Before you begin</h2>
          <p>A few things to keep in mind</p>
        </div>
      </div>

      <ol className="terms-list">
        {terms.map((term) => (
          <li key={term}>
            <span className="term-check">
              <Check size={12} aria-hidden="true" />
            </span>
            <span>{term}</span>
          </li>
        ))}
      </ol>

      <label className="agreement-row">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="custom-checkbox" aria-hidden="true">
          <Check size={13} />
        </span>
        <span>I have read and agree to the terms above</span>
      </label>
    </section>
  )
}

function LandingPage({ onStart }: { onStart: (category: string) => void }) {
  const [accepted, setAccepted] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const reduceMotion = useReducedMotion()

  const enter = reduceMotion
    ? {}
    : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 } }

  return (
    <motion.main
      className="landing-shell"
      {...enter}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Clarity home">
          <span className="brand-mark">
            <AudioLines size={17} strokeWidth={2.4} />
          </span>
          <span>
            clarity<span className="brand-period">.</span>
          </span>
        </a>
        <div className="topbar-note">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>Private &amp; secure session</span>
        </div>
      </header>

      <section className="landing-content" id="home">
        <div className="hero-copy">
          <motion.div
            className="eyebrow"
            {...(reduceMotion
              ? {}
              : { initial: { opacity: 0 }, animate: { opacity: 1 } })}
            transition={{ delay: 0.1 }}
          >
            <span className="eyebrow-dot" /> YOUR NEXT CHAPTER STARTS HERE
          </motion.div>

          <motion.h1
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 18 },
                  animate: { opacity: 1, y: 0 },
                })}
            transition={{ delay: 0.16, duration: 0.6 }}
          >
            Start Your
            <br />
            <span>Interview</span>
          </motion.h1>

          <motion.p
            className="hero-description"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 12 },
                  animate: { opacity: 1, y: 0 },
                })}
            transition={{ delay: 0.26, duration: 0.55 }}
          >
            Welcome to your AI-powered interview experience. Take a breath, find
            your focus, and show us what you do best.
          </motion.p>

          <div className="hero-details">
            <span>
              <Clock3 size={15} /> 20 minutes
            </span>
            <i />
            <span>
              <Focus size={15} /> One focused session
            </span>
          </div>
        </div>

        <motion.aside
          className="visual-card"
          aria-label="Interview session preview"
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, scale: 0.97 },
                animate: { opacity: 1, scale: 1 },
              })}
          transition={{ delay: 0.18, duration: 0.65 }}
        >
          <div className="visual-topline">
            <span className="live-label">
              <span /> SESSION PREVIEW
            </span>
            <span className="visual-lock">
              <LockKeyhole size={13} /> PRIVATE
            </span>
          </div>

          <div className="visual-center">
            <div className="orbit orbit-outer" />
            <div className="orbit orbit-inner" />

            <motion.div
              className="focus-emblem"
              animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <div className="emblem-shine">
                <Sparkles size={24} />
              </div>
            </motion.div>

            <div className="visual-chip chip-left">
              <span className="chip-icon">
                <Video size={14} />
              </span>
              <span>
                <b>Camera</b>
                <small>Ready when you are</small>
              </span>
              <span className="ready-dot" />
            </div>

            <div className="visual-chip chip-right">
              <span className="chip-icon">
                <AudioLines size={14} />
              </span>
              <span>
                <b>Your moment</b>
                <small>Take your time</small>
              </span>
            </div>
          </div>

          <div className="visual-footer">
            <div className="avatar-stack">
              <span>J</span>
              <span>A</span>
              <span>M</span>
            </div>
            <span>A space to think clearly</span>
            <span className="footer-spark">✳</span>
          </div>
        </motion.aside>

        <section className="category-section" aria-labelledby="category-title">
          <div className="category-heading">
            <div>
              <p className="category-kicker">CHOOSE YOUR PATH</p>
              <h2 id="category-title">Which role are you interviewing for?</h2>
            </div>
            <p>Select a category to tailor your interview experience.</p>
          </div>

          <div className="category-grid" role="group" aria-labelledby="category-title">
            {categories.map(({ title, description, icon: Icon }) => {
              const selected = selectedCategory === title

              return (
                <button
                  className={`category-card${selected ? ' category-card-selected' : ''}`}
                  type="button"
                  key={title}
                  aria-pressed={selected}
                  onClick={() => setSelectedCategory(title)}
                >
                  <span className="category-icon">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="category-card-title">{title}</span>
                  <span className="category-description">{description}</span>
                  <span className="category-check" aria-hidden="true">
                    <Check size={13} />
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <motion.div
          className="start-panel"
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 16 },
                animate: { opacity: 1, y: 0 },
              })}
          transition={{ delay: 0.32, duration: 0.55 }}
        >
          <TermsAndConditions
            accepted={accepted}
            onChange={setAccepted}
          />

          <div className="start-action">
            <div className="action-note">
              <span className="action-lock">
                <LockKeyhole size={14} />
              </span>
              <span>
                Your session is private
                <br />
                <b>20 minutes, just for you</b>
              </span>
            </div>

            <motion.button
              className="start-button"
              type="button"
              disabled={!accepted || !selectedCategory}
              onClick={() => selectedCategory && onStart(selectedCategory)}
              whileHover={
                accepted && selectedCategory && !reduceMotion
                  ? { y: -2 }
                  : undefined
              }
              whileTap={
                accepted && selectedCategory && !reduceMotion
                  ? { scale: 0.98 }
                  : undefined
              }
            >
              Begin interview <ArrowRight size={17} aria-hidden="true" />
            </motion.button>
          </div>
        </motion.div>
      </section>

      <footer className="site-footer">
        <span>© 2026 clarity</span>
        <span>Take a breath. You&apos;ve got this.</span>
      </footer>
    </motion.main>
  )
}

function InterviewClosedScreen() {
  const reduceMotion = useReducedMotion()

  return (
    <motion.main
      className="closed-shell"
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <header className="closed-header">
        <a className="brand" href="#home" aria-label="Clarity home">
          <span className="brand-mark">
            <AudioLines size={17} strokeWidth={2.4} />
          </span>
          <span>
            clarity<span className="brand-period">.</span>
          </span>
        </a>
        <span className="closed-status">
          <span className="closed-status-dot" /> SESSION CLOSED
        </span>
      </header>

      <section className="closed-content" aria-labelledby="closed-title">
        <div className="closed-mark">
          <Check size={25} aria-hidden="true" />
        </div>
        <p className="closed-kicker">INTERVIEW COMPLETE</p>
        <h1 id="closed-title">Your Interview Has Been Closed</h1>
        <p>Thank you for taking the time to participate in our interview.</p>
        <p>
          Your response has been recorded successfully. Our team will review
          your submission and get back to you soon.
        </p>
        <p>We appreciate your time and interest.</p>
        <strong>Thank you!</strong>
      </section>

      <footer className="closed-footer">
        © 2026 clarity <span>We appreciate your time.</span>
      </footer>
    </motion.main>
  )
}

async function readApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      data?.detail || data?.message || `Request failed (${response.status})`
    )
  }

  if (!data) {
    throw new Error('The server returned an invalid response.')
  }

  return data as T
}

function InterviewScreen({
  startedAt,
  category,
  onEnd,
}: {
  startedAt: number
  category: string
  onEnd: () => void
}) {
  const [remaining, setRemaining] = useState(DURATION_SECONDS)
  const [isExpired, setIsExpired] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [apiError, setApiError] = useState('')
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: 'assistant', content: FIRST_GREETING },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const conversationEndRef = useRef<HTMLDivElement>(null)
  const messageIdRef = useRef(1)
  const onEndRef = useRef(onEnd)
  const sessionIdRef = useRef<string | null>(null)
  const cleanupStartedRef = useRef(false)
  const endTriggeredRef = useRef(false)
  const completedRef = useRef(false)

  onEndRef.current = onEnd

  const interviewLocked = isExpired || isCompleted

  useEffect(() => {
    sessionIdRef.current = sessionId
  }, [sessionId])

  useEffect(() => {
    const update = () => {
      const next = Math.max(
        0,
        Math.ceil(
          (startedAt + DURATION_SECONDS * 1000 - Date.now()) / 1000
        )
      )

      setRemaining(next)

      if (next === 0) {
        setIsExpired(true)
      }
    }

    update()
    const interval = window.setInterval(update, 250)

    return () => window.clearInterval(interval)
  }, [startedAt])

  // Delete the backend session if the timer expires.
  useEffect(() => {
    if (!isExpired || !sessionId || cleanupStartedRef.current) return

    cleanupStartedRef.current = true

    void fetch(`${API_BASE_URL}/api/interview/${sessionId}`, {
      method: 'DELETE',
    }).catch(() => {})
  }, [isExpired, sessionId])

  const endInterview = useCallback(() => {
    if (endTriggeredRef.current) return

    endTriggeredRef.current = true

    const currentSessionId = sessionIdRef.current

    // Do not delete a successfully completed interview session here.
    if (
      currentSessionId &&
      !cleanupStartedRef.current &&
      !completedRef.current
    ) {
      cleanupStartedRef.current = true

      void fetch(`${API_BASE_URL}/api/interview/${currentSessionId}`, {
        method: 'DELETE',
      }).catch(() => {})
    }

    onEndRef.current()
  }, [])

  // Switching away from the active interview closes it.
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === 'hidden' &&
        !interviewLocked
      ) {
        endInterview()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [endInterview, interviewLocked])

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'instant' : 'smooth',
      block: 'end',
    })
  }, [isTyping, messages, reduceMotion])

  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const answer = input.trim()

    if (!answer || interviewLocked || isTyping) return

    const userMessageId = messageIdRef.current++

    setMessages((current) => [
      ...current,
      {
        id: userMessageId,
        role: 'user',
        content: answer,
      },
    ])

    setInput('')
    setIsTyping(true)
    setApiError('')

    try {
      let nextQuestion: string | null = null
      let completed = false

      // First submitted answer is the candidate's name.
      // The backend creates the session and returns the education question.
      if (!sessionId) {
        const response = await fetch(
          `${API_BASE_URL}/api/interview/start`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              category,
              answer,
            }),
          }
        )

        const data = await readApiResponse<StartResponse>(response)

        if (!data.session_id || !data.question) {
          throw new Error('Invalid interview start response.')
        }

        if (endTriggeredRef.current) {
          void fetch(`${API_BASE_URL}/api/interview/${data.session_id}`, {
            method: 'DELETE',
          }).catch(() => {})
          return
        }

        sessionIdRef.current = data.session_id
        setSessionId(data.session_id)
        nextQuestion = data.question
      } else {
        const response = await fetch(
          `${API_BASE_URL}/api/interview/answer`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              session_id: sessionId,
              answer,
            }),
          }
        )

        const data = await readApiResponse<AnswerResponse>(response)

        nextQuestion = data.question
        completed = data.completed
      }

      if (endTriggeredRef.current) return

      if (completed) {
        completedRef.current = true
        setIsCompleted(true)

        setMessages((current) => [
          ...current,
          {
            id: messageIdRef.current++,
            role: 'assistant',
            content:
              'Thank you for your responses. Your interview is now complete.',
          },
        ])

        // Show the existing interview-closed screen.
        window.setTimeout(() => {
          endTriggeredRef.current = true
          onEndRef.current()
        }, 1200)
      } else if (nextQuestion) {
        setMessages((current) => [
          ...current,
          {
            id: messageIdRef.current++,
            role: 'assistant',
            content: nextQuestion,
          },
        ])
      } else {
        throw new Error('The interviewer did not return a question.')
      }
    } catch (error) {
      if (endTriggeredRef.current) return

      setMessages((current) =>
        current.filter((message) => message.id !== userMessageId)
      )

      setInput(answer)

      setApiError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      )
    } finally {
      if (!endTriggeredRef.current) {
        setIsTyping(false)
      }
    }
  }

  return (
    <motion.main
      className="interview-shell"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <header className="interview-header">
        <a className="brand" href="#home" aria-label="Clarity home">
          <span className="brand-mark">
            <AudioLines size={17} strokeWidth={2.4} />
          </span>
          <span>
            clarity<span className="brand-period">.</span>
          </span>
        </a>

        <div
          className={`interview-status${
            interviewLocked ? ' interview-status-expired' : ''
          }`}
        >
          <span className="status-dot" />
          {isCompleted
            ? 'Interview completed'
            : isExpired
              ? 'Time expired'
              : 'Interview in progress'}
        </div>

        <CountdownTimer remaining={remaining} />
      </header>

      <section className="interview-workspace" aria-label="Interview workspace">
        <motion.div
          className="workspace-content"
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, y: 14 },
                animate: { opacity: 1, y: 0 },
              })}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <div className="workspace-mark">
            <AudioLines size={23} />
          </div>

          <p className="workspace-kicker">YOUR SPACE</p>

          <h1>
            Take a moment.
            <br />
            <span>Find your words.</span>
          </h1>

          <p className="workspace-subtitle">
            Whenever you&apos;re ready, you can begin your response.
          </p>

          <div
            className="conversation"
            aria-label="Interview conversation"
            aria-live="polite"
          >
            {messages.map((message) => (
              <motion.div
                key={message.id}
                className={`chat-message chat-message-${message.role}`}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
              >
                <span className="chat-message-author">
                  {message.role === 'assistant' ? 'Clarity' : 'You'}
                </span>
                <p>{message.content}</p>
              </motion.div>
            ))}

            <AnimatePresence>
              {isTyping && (
                <motion.div
                  className="chat-message chat-message-assistant typing-message"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  role="status"
                  aria-label="Clarity is responding"
                >
                  <span className="chat-message-author">Clarity</span>
                  <span className="typing-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={conversationEndRef} />
          </div>

          {isExpired && (
            <p className="interview-expired-message" role="status">
              Your interview time has ended. Thank you for taking part in this
              session.
            </p>
          )}

          {isCompleted && (
            <p className="interview-expired-message" role="status">
              Your interview has been completed successfully. Thank you for
              participating.
            </p>
          )}

          {apiError && (
            <p className="interview-expired-message" role="alert">
              {apiError}
            </p>
          )}

          <form className="answer-form" onSubmit={submitMessage}>
            <label className="answer-composer">
              <span className="sr-only">Give your answer</span>
              <input
                type="text"
                placeholder={
                  isExpired
                    ? 'Interview time has ended'
                    : isCompleted
                      ? 'Interview completed'
                      : 'Give your answer...'
                }
                aria-label="Give your answer"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                disabled={interviewLocked || isTyping}
                autoComplete="off"
              />
              <span className="composer-mic" aria-hidden="true">
                <AudioLines size={18} />
              </span>
            </label>

            <button
              className="send-button"
              type="submit"
              disabled={!input.trim() || interviewLocked || isTyping}
              aria-label="Send answer"
            >
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </form>

          <p className="composer-hint">
            <LockKeyhole size={12} /> Your response stays within this session
          </p>
        </motion.div>
      </section>

      <footer className="interview-footer">
        <span>
          <Focus size={14} /> Stay present. You&apos;re doing great.
        </span>
        <button type="button" onClick={endInterview}>
          End interview
        </button>
      </footer>
    </motion.main>
  )
}

export default function InterviewApp() {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [closed, setClosed] = useState(false)

  const startInterview = (category: string) => {
    if (closed) return

    setSelectedCategory(category)
    setStartedAt(Date.now())
  }

  const endInterview = () => {
    setClosed(true)
    setStartedAt(null)
  }

  if (closed) {
    return <InterviewClosedScreen />
  }

  if (startedAt !== null && selectedCategory !== null) {
    return (
      <InterviewScreen
        key={startedAt}
        startedAt={startedAt}
        category={selectedCategory}
        onEnd={endInterview}
      />
    )
  }

  return (
    <div
      className="app-frame"
      data-interview-category={selectedCategory ?? undefined}
    >
      <LandingPage onStart={startInterview} />
    </div>
  )
}
