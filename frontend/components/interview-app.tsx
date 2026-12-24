'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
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
  Mic,
  Shield,
  Square,
  X,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Video,
} from 'lucide-react'

const DURATION_SECONDS = 5 * 60
const SUCCESS_REDIRECT_MS = 5000
const MOBILE_QUERY = '(max-width: 760px)'
const FIRST_GREETING = 'Welcome to Clarity! To begin, please tell me your name.'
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

function LandingPage({
  onStart,
  closed = false,
}: {
  onStart: (category: string) => void
  closed?: boolean
}) {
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

          <div
            className="category-grid"
            role="group"
            aria-labelledby="category-title"
          >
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
              disabled={!accepted || !selectedCategory || closed}
              onClick={() =>
                selectedCategory &&
                !closed &&
                onStart(selectedCategory)
              }
              whileHover={
                accepted && selectedCategory && !closed && !reduceMotion
                  ? { y: -2 }
                  : undefined
              }
              whileTap={
                accepted && selectedCategory && !closed && !reduceMotion
                  ? { scale: 0.98 }
                  : undefined
              }
            >
              {closed ? 'Interview closed' : 'Begin interview'}
              <ArrowRight size={17} aria-hidden="true" />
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

function InterviewClosedScreen({
  terminated = false,
  completed = false,
  responsesSaved = false,
  onClose,
  onRedirect,
}: {
  terminated?: boolean
  completed?: boolean
  responsesSaved?: boolean
  onClose?: () => void
  onRedirect?: () => void
}) {
  const reduceMotion = useReducedMotion()

  // After a successful completion, return to the Begin Interview page.
  useEffect(() => {
    if (!completed || !onRedirect) return

    const timeout = window.setTimeout(onRedirect, SUCCESS_REDIRECT_MS)

    return () => window.clearTimeout(timeout)
  }, [completed, onRedirect])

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

        {terminated ? (
          <>
            <p className="closed-kicker">INTERVIEW TERMINATED</p>
            <h1 id="closed-title">Interview Terminated</h1>
            <p>
              Your interview has been closed due to repeated screen switching
              during the interview.
            </p>

            {responsesSaved ? (
              <p>
                Your recorded responses have been submitted and saved
                successfully. Our team will review your interview responses and
                contact you if further action is required.
              </p>
            ) : (
              <p>
                The interview service did not confirm that responses were saved.
                Any answers submitted before termination remain subject to the
                service&apos;s confirmation.
              </p>
            )}

            <p>Thank you for your participation.</p>

            <button
              className="close-interview-button"
              type="button"
              onClick={onClose}
            >
              Close Interview
            </button>
          </>
        ) : completed ? (
          <>
            <p className="closed-kicker">INTERVIEW COMPLETE</p>
            <h1 id="closed-title">Thank you for your response!</h1>
            <p role="status">
              Your response has been recorded. Our team will contact you as soon
              as possible.
            </p>
          </>
        ) : (
          <>
            <p className="closed-kicker">INTERVIEW COMPLETE</p>
            <h1 id="closed-title">Your Interview Has Been Closed</h1>
            <p>
              Thank you for taking the time to participate in our interview.
            </p>
            <p>
              Your response has been recorded successfully. Our team will review
              your submission and get back to you soon.
            </p>
            <p>We appreciate your time and interest.</p>
            <strong>Thank you!</strong>
          </>
        )}
      </section>

      <footer className="closed-footer">
        © 2026 clarity <span>We appreciate your time.</span>
      </footer>
    </motion.main>
  )
}

function IntegrityDialog({
  title,
  description,
  children,
}: {
  title: string
  description: ReactNode
  children: ReactNode
}) {
  return (
    <div className="integrity-overlay">
      <section
        className="integrity-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="integrity-title"
        aria-describedby="integrity-description"
      >
        <div className="integrity-icon">
          <TriangleAlert size={22} aria-hidden="true" />
        </div>

        <p className="closed-kicker">INTERVIEW INTEGRITY</p>

        <h2 id="integrity-title">{title}</h2>

        <p id="integrity-description">{description}</p>

        {children}
      </section>
    </div>
  )
}

async function readApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`

    if (typeof data?.detail === 'string') {
      errorMessage = data.detail
    } else if (Array.isArray(data?.detail)) {
      errorMessage = data.detail
        .map((item: { loc?: unknown[]; msg?: string }) => {
          const field = item.loc?.slice(1).join('.') || 'Request'
          return `${field}: ${item.msg || 'Invalid value'}`
        })
        .join('\n')
    } else if (typeof data?.message === 'string') {
      errorMessage = data.message
    }

    throw new Error(errorMessage)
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
  onExit,
  onComplete,
}: {
  startedAt: number
  category: string
  onEnd: (responsesSaved?: boolean) => void
  onExit: () => void
  onComplete: () => void
}) {
  const [remaining, setRemaining] = useState(DURATION_SECONDS)
  const [isExpired, setIsExpired] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [isTerminated, setIsTerminated] = useState(false)
  const [warningOpen, setWarningOpen] = useState(false)
  const [confirmEndOpen, setConfirmEndOpen] = useState(false)
  const [apiError, setApiError] = useState('')
  const [speechStatus, setSpeechStatus] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isStartingRecording, setIsStartingRecording] = useState(false)
  const [isProcessingTranscript, setIsProcessingTranscript] = useState(false)
  const [voiceLevel, setVoiceLevel] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: 'assistant', content: FIRST_GREETING },
  ])

  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)

  const conversationRef = useRef<HTMLDivElement>(null)
  const followChatRef = useRef(true)
  const lastScrollTopRef = useRef(0)
  const messageIdRef = useRef(1)
  const onEndRef = useRef(onEnd)
  const onCompleteRef = useRef(onComplete)
  const sessionIdRef = useRef<string | null>(null)
  const cleanupStartedRef = useRef(false)
  const endTriggeredRef = useRef(false)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioStreamRef = useRef<MediaStream | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const startingRecordingRef = useRef(false)
  const recordingBaseRef = useRef('')
  const discardRecordingRef = useRef(false)
  const cancelledStartRef = useRef(false)
  const sendAfterTranscribeRef = useRef(false)
  const sendAnswerRef = useRef<(answer: string) => Promise<void>>(
    async () => { }
  )

  const warningCountRef = useRef(0)
  const wasVisibleRef = useRef(true)
  const pendingSubmissionRef = useRef<Promise<void> | null>(null)
  const confirmedAnswersRef = useRef(0)
  const submissionFailedRef = useRef(false)

  onEndRef.current = onEnd
  onCompleteRef.current = onComplete

  const interviewLocked = isExpired || isCompleted || isTerminated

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

  useEffect(() => {
    if (!(isExpired || isCompleted) || !sessionId || cleanupStartedRef.current) {
      return
    }

    cleanupStartedRef.current = true

    void fetch(`${API_BASE_URL}/api/interview/${sessionId}`, {
      method: 'DELETE',
    }).catch(() => { })
  }, [isCompleted, isExpired, sessionId])

  const stopAudioMonitor = useCallback((stopTracks = true) => {
    if (animationFrameRef.current !== null) {
      window.cancelAnimationFrame(animationFrameRef.current)
      animationFrameRef.current = null
    }

    if (stopTracks) {
      audioStreamRef.current?.getTracks().forEach((track) => track.stop())
      audioStreamRef.current = null
    }

    const context = audioContextRef.current
    audioContextRef.current = null

    if (context && context.state !== 'closed') {
      void context.close()
    }

    setVoiceLevel(0)
  }, [])

  const stopRecording = useCallback(() => {
    const recorder = mediaRecorderRef.current

    if (!recorder || recorder.state === 'inactive') return

    setSpeechStatus('Finalizing your recording…')
    setIsProcessingTranscript(true)

    // Keep microphone tracks active until MediaRecorder finishes.
    recorder.stop()

    setIsListening(false)
    stopAudioMonitor(false)
  }, [stopAudioMonitor])

  const stopSession = useCallback(() => {
    if (endTriggeredRef.current) return false

    endTriggeredRef.current = true
    discardRecordingRef.current = true

    const recorder = mediaRecorderRef.current

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
      stopAudioMonitor(false)
    } else {
      stopAudioMonitor()
    }

    setIsListening(false)
    setIsProcessingTranscript(false)

    const currentSessionId = sessionIdRef.current

    if (currentSessionId && !cleanupStartedRef.current) {
      cleanupStartedRef.current = true

      void fetch(`${API_BASE_URL}/api/interview/${currentSessionId}`, {
        method: 'DELETE',
      }).catch(() => { })
    }

    return true
  }, [stopAudioMonitor])

  // Footer button: unchanged behavior (shows the closed screen)
  const endInterview = useCallback(() => {
    if (stopSession()) onEndRef.current()
  }, [stopSession])

  // Header button, after OK: return to the Begin Interview page
  const confirmEnd = () => {
    if (stopSession()) onExit()
  }
  const terminateForRepeatedSwitching = useCallback(async () => {
    if (endTriggeredRef.current) return

    endTriggeredRef.current = true
    discardRecordingRef.current = true
    setIsTerminated(true)
    setWarningOpen(false)
    setConfirmEndOpen(false)

    const recorder = mediaRecorderRef.current

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
      stopAudioMonitor(false)
    } else {
      stopAudioMonitor()
    }

    setIsListening(false)
    setIsProcessingTranscript(false)

    setSpeechStatus(
      'Recording stopped because the interview was terminated.'
    )

    const pendingSubmission = pendingSubmissionRef.current

    if (pendingSubmission) {
      await pendingSubmission
    }

    const currentSessionId = sessionIdRef.current

    if (currentSessionId && !cleanupStartedRef.current) {
      cleanupStartedRef.current = true

      try {
        await fetch(`${API_BASE_URL}/api/interview/${currentSessionId}`, {
          method: 'DELETE',
        })
      } catch {
        // Previously confirmed answer submissions remain the source of save status.
      }
    }

    const responsesSaved =
      confirmedAnswersRef.current > 0 && !submissionFailedRef.current

    onEndRef.current(responsesSaved)
  }, [stopAudioMonitor])

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        wasVisibleRef.current = true
        return
      }

      if (
        document.visibilityState !== 'hidden' ||
        !wasVisibleRef.current ||
        interviewLocked
      ) {
        return
      }

      wasVisibleRef.current = false

      if (warningCountRef.current === 0) {
        warningCountRef.current = 1
        setWarningOpen(true)
      } else {
        void terminateForRepeatedSwitching()
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () =>
      document.removeEventListener('visibilitychange', handleVisibility)
  }, [interviewLocked, terminateForRepeatedSwitching])

  useEffect(() => {
    return () => {
      discardRecordingRef.current = true

      const recorder = mediaRecorderRef.current

      if (recorder && recorder.state !== 'inactive') {
        recorder.stop()
      }

      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
      }

      audioStreamRef.current?.getTracks().forEach((track) => track.stop())

      if (
        audioContextRef.current &&
        audioContextRef.current.state !== 'closed'
      ) {
        void audioContextRef.current.close()
      }
    }
  }, [])

  const startRecording = async () => {
    if (
      startingRecordingRef.current ||
      isStartingRecording ||
      isListening ||
      isProcessingTranscript ||
      interviewLocked
    ) {
      return
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setSpeechStatus(
        'Audio recording is not supported in this browser. Please type your answer.'
      )
      return
    }

    startingRecordingRef.current = true
    cancelledStartRef.current = false
    discardRecordingRef.current = false
    sendAfterTranscribeRef.current = false
    audioChunksRef.current = []
    recordingBaseRef.current = input.trim()

    setIsStartingRecording(true)
    setSpeechStatus('')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      })

      if (endTriggeredRef.current || cancelledStartRef.current) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }

      audioStreamRef.current = stream

      // Audio level monitor for the waveform.
      const audioContext = new AudioContext()
      audioContextRef.current = audioContext

      if (audioContext.state === 'suspended') {
        await audioContext.resume()
      }

      if (cancelledStartRef.current || endTriggeredRef.current) {
        stopAudioMonitor()
        return
      }

      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256

      audioContext.createMediaStreamSource(stream).connect(analyser)

      const samples = new Uint8Array(analyser.fftSize)

      const updateVoiceLevel = () => {
        analyser.getByteTimeDomainData(samples)

        let energy = 0

        for (const sample of samples) {
          const amplitude = (sample - 128) / 128
          energy += amplitude * amplitude
        }

        setVoiceLevel(
          Math.min(1, Math.sqrt(energy / samples.length) * 5)
        )

        animationFrameRef.current =
          window.requestAnimationFrame(updateVoiceLevel)
      }

      updateVoiceLevel()

      // Choose a recording format supported by the current browser.
      const mimeTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
      ]

      const supportedMimeType = mimeTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      )

      const recorder = supportedMimeType
        ? new MediaRecorder(stream, { mimeType: supportedMimeType })
        : new MediaRecorder(stream)

      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      recorder.onerror = () => {
        discardRecordingRef.current = true
        mediaRecorderRef.current = null

        setIsListening(false)
        setIsProcessingTranscript(false)

        setSpeechStatus(
          'Recording failed. Please try again or type your answer.'
        )

        stopAudioMonitor()
      }

      recorder.onstop = async () => {
        mediaRecorderRef.current = null

        const chunks = audioChunksRef.current
        audioChunksRef.current = []

        stopAudioMonitor()

        if (discardRecordingRef.current || endTriggeredRef.current) {
          setIsProcessingTranscript(false)
          return
        }

        const audioBlob = new Blob(chunks, {
          type: recorder.mimeType || 'audio/webm',
        })

        if (!audioBlob.size) {
          setIsProcessingTranscript(false)
          setSpeechStatus('No audio was recorded. Please try again.')
          return
        }

        setIsProcessingTranscript(true)
        setSpeechStatus('Gemini is transcribing your audio…')

        try {
          const question =
            [...messages]
              .reverse()
              .find((message) => message.role === 'assistant')?.content ?? ''

          const formData = new FormData()

          const extension = audioBlob.type.includes('mp4') ? 'mp4' : 'webm'

          formData.append(
            'audio',
            new File([audioBlob], `interview-recording.${extension}`, {
              type: audioBlob.type,
            })
          )

          formData.append('question', question)

          const response = await fetch('/api/voice/correct-transcript', {
            method: 'POST',
            body: formData,
          })

          const result = await response.json()

          if (!response.ok) {
            throw new Error(
              typeof result.error === 'string'
                ? result.error
                : 'Gemini transcription failed.'
            )
          }

          if (
            typeof result.transcript !== 'string' ||
            !result.transcript.trim()
          ) {
            throw new Error('Gemini could not recognize your speech.')
          }

          if (endTriggeredRef.current) return

          const combined = [recordingBaseRef.current, result.transcript.trim()]
            .filter(Boolean)
            .join(' ')

          if (sendAfterTranscribeRef.current) {
            sendAfterTranscribeRef.current = false
            setSpeechStatus('')
            void sendAnswerRef.current(combined)
            return
          }

          setInput(combined)

          setSpeechStatus(
            'Audio transcribed successfully. Review and edit your answer before sending.'
          )
        } catch (error) {
          if (endTriggeredRef.current) return

          setSpeechStatus(
            error instanceof Error
              ? error.message
              : 'Could not transcribe audio. Please try again.'
          )
        } finally {
          setIsProcessingTranscript(false)
        }
      }

      recorder.start(250)

      setIsListening(true)
      setSpeechStatus('Listening. Press Enter to send your answer.')
    } catch (error) {
      stopAudioMonitor()

      const denied =
        error instanceof DOMException && error.name === 'NotAllowedError'

      if (!cancelledStartRef.current && !endTriggeredRef.current) {
        setSpeechStatus(
          denied
            ? 'Microphone permission was denied. Allow microphone access or type your answer.'
            : 'Could not start microphone recording. Check your microphone and try again.'
        )
      }
    } finally {
      startingRecordingRef.current = false
      setIsStartingRecording(false)
    }
  }

  const cancelRecording = () => {
    cancelledStartRef.current = true
    discardRecordingRef.current = true
    sendAfterTranscribeRef.current = false

    const recorder = mediaRecorderRef.current

    if (recorder && recorder.state !== 'inactive') {
      recorder.stop()
    } else {
      stopAudioMonitor()
    }

    audioChunksRef.current = []

    setIsListening(false)
    setIsProcessingTranscript(false)
    setInput(recordingBaseRef.current)
    setSpeechStatus('Recording discarded.')
  }

  const reduceMotion = useReducedMotion()

  // On mobile, stop following new messages while the user reads older ones.
  const trackChatScroll = () => {
    const conversation = conversationRef.current

    if (!conversation) return

    const { scrollTop, scrollHeight, clientHeight } = conversation

    if (scrollHeight - scrollTop - clientHeight < 48) {
      followChatRef.current = true
    } else if (scrollTop < lastScrollTopRef.current) {
      followChatRef.current = false
    }

    lastScrollTopRef.current = scrollTop
  }

  useEffect(() => {
    const conversation = conversationRef.current

    if (!conversation) return

    const behavior = reduceMotion ? 'instant' : 'smooth'

    // Desktop: always scroll to the newest message.
    if (!window.matchMedia(MOBILE_QUERY).matches) {
      conversation.scrollTo({ top: conversation.scrollHeight, behavior })
      return
    }

    const lastMessage = messages[messages.length - 1]

    // Sending an answer always brings the user back to the latest message.
    if (lastMessage?.role === 'user') followChatRef.current = true

    if (!followChatRef.current) return

    let top = conversation.scrollHeight - conversation.clientHeight
    const question = conversation.querySelector('[aria-current="true"]')

    // A very long question is shown from its first line, not its last.
    if (!isTyping && lastMessage?.role === 'assistant' && question) {
      const questionTop =
        question.getBoundingClientRect().top -
        conversation.getBoundingClientRect().top +
        conversation.scrollTop

      top = Math.min(top, questionTop)
    }

    conversation.scrollTo({ top, behavior })
  }, [isTyping, messages, reduceMotion])

  const sendAnswer = async (answer: string) => {
    if (!answer || interviewLocked || isTyping || endTriggeredRef.current) {
      return
    }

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

    let resolveSubmission!: () => void

    const pendingSubmission = new Promise<void>((resolve) => {
      resolveSubmission = resolve
    })

    pendingSubmissionRef.current = pendingSubmission

    try {
      let nextQuestion: string | null = null
      let completed = false

      // First answer starts the backend interview.
      // The backend expects both the selected category and candidate name.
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

        sessionIdRef.current = data.session_id
        setSessionId(data.session_id)

        if (endTriggeredRef.current) {
          if (!cleanupStartedRef.current) {
            cleanupStartedRef.current = true
            void fetch(`${API_BASE_URL}/api/interview/${data.session_id}`, {
              method: 'DELETE',
            }).catch(() => { })
          }
          return
        }

        nextQuestion = data.question
      } else {
        // Send subsequent answers to the backend.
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

        confirmedAnswersRef.current += 1
        nextQuestion = data.question
        completed = data.completed
      }

      if (endTriggeredRef.current) return

      if (completed) {
        // The server has accepted the final answer: close the session
        // and show the success screen.
        setIsCompleted(true)

        if (stopSession()) onCompleteRef.current()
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
      submissionFailedRef.current = true

      if (endTriggeredRef.current) return

      // Remove the failed user message so the answer can be retried.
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
      resolveSubmission()

      if (pendingSubmissionRef.current === pendingSubmission) {
        pendingSubmissionRef.current = null
      }

      if (!endTriggeredRef.current) {
        setIsTyping(false)
      }
    }
  }

  sendAnswerRef.current = sendAnswer

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isListening || isStartingRecording || isProcessingTranscript) return

    void sendAnswer(input.trim())
  }

  // Enter sends a voice answer, even while still recording.
  useEffect(() => {
    const handleEnter = (event: KeyboardEvent) => {
      if (
        event.key !== 'Enter' ||
        event.shiftKey ||
        event.repeat ||
        event.isComposing ||
        warningOpen ||
        confirmEndOpen
      ) {
        return
      }

      const button = (event.target as HTMLElement).closest?.('button')
      const onMic = button?.classList.contains('composer-mic-button')

      // Other buttons keep their normal Enter behavior.
      if (button && !onMic) return

      if (isListening || isProcessingTranscript) {
        event.preventDefault()
        sendAfterTranscribeRef.current = true
        if (isListening) stopRecording()
      } else if (onMic && input.trim()) {
        event.preventDefault()
        void sendAnswerRef.current(input.trim())
      }
    }

    window.addEventListener('keydown', handleEnter)

    return () => window.removeEventListener('keydown', handleEnter)
  }, [
    isListening,
    isProcessingTranscript,
    input,
    warningOpen,
    confirmEndOpen,
    stopRecording,
  ])

  const latestAssistantMessageId = [...messages]
    .reverse()
    .find((message) => message.role === 'assistant')?.id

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
          className={`interview-status${interviewLocked ? ' interview-status-expired' : ''
            }`}
        >
          <span className="status-dot" />
          {isCompleted
            ? 'Interview completed'
            : isExpired
              ? 'Time expired'
              : 'Interview in progress'}
        </div>

        <div className="header-actions">
          <CountdownTimer remaining={remaining} />

          <button
            className="header-end-button"
            type="button"
            onClick={() => setConfirmEndOpen(true)}
            disabled={isTerminated}
          >
            End Interview
          </button>
        </div>
      </header>

      <section
        className="interview-workspace"
        aria-label="Interview workspace"
      >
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
            ref={conversationRef}
            className="conversation"
            aria-label="Interview conversation"
            aria-live="polite"
            onScroll={trackChatScroll}
          >
            {messages.map((message) => (
              <motion.div
                key={message.id}
                className={`chat-message chat-message-${message.role}${message.role === 'assistant'
                  ? message.id === latestAssistantMessageId
                    ? ' chat-message-current'
                    : ' chat-message-previous'
                  : ''
                  }`}
                aria-current={
                  message.role === 'assistant' &&
                    message.id === latestAssistantMessageId
                    ? 'true'
                    : undefined
                }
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
          </div>

          {isExpired && (
            <p className="interview-expired-message" role="status">
              Your interview time has ended. Thank you for taking part in this
              session.
            </p>
          )}

          {apiError && (
            <p className="interview-expired-message" role="alert">
              {apiError}
            </p>
          )}

          <form className="answer-form" onSubmit={submitMessage}>
            {(isListening || isStartingRecording) && (
              <button
                className="composer-cancel-button"
                type="button"
                onClick={cancelRecording}
                aria-label="Discard voice recording"
                title="Discard recording"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}

            <div
              className={`answer-composer${isListening ? ' answer-composer-listening' : ''
                }${isProcessingTranscript
                  ? ' answer-composer-processing'
                  : ''
                }`}
            >
              {isListening ? (
                <div
                  className="voice-waveform"
                  role="img"
                  aria-label="Listening to your voice"
                  style={{ transform: `scaleY(${0.55 + voiceLevel * 0.45})` }}
                >
                  {Array.from({ length: 39 }, (_, index) => (
                    <i
                      key={index}
                      style={{
                        height: `${8 + ((index * 17) % 13) * 2}px`,
                        animationDelay: `-${((index * 7) % 11) * 0.09}s`,
                      }}
                    />
                  ))}
                </div>
              ) : (
                <textarea
                  rows={1}
                  placeholder={
                    isExpired
                      ? 'Interview time has ended'
                      : isCompleted || isTerminated
                        ? 'Interview closed'
                        : 'Give your answer...'
                  }
                  aria-label="Give your answer"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault()
                      event.currentTarget.form?.requestSubmit()
                    }
                  }}
                  disabled={
                    interviewLocked || isTyping || isProcessingTranscript
                  }
                  autoComplete="off"
                />
              )}

              <button
                className={`composer-mic-button${isListening ? ' composer-mic-active' : ''
                  }`}
                type="button"
                onClick={() =>
                  isListening ? stopRecording() : void startRecording()
                }
                disabled={
                  interviewLocked ||
                  isTyping ||
                  isStartingRecording ||
                  isProcessingTranscript
                }
                aria-label={
                  isListening
                    ? 'Stop recording'
                    : isStartingRecording
                      ? 'Requesting microphone permission'
                      : 'Start voice input'
                }
                aria-pressed={isListening}
                title={isListening ? 'Stop recording' : 'Start voice input'}
              >
                {isListening ? (
                  <Square
                    size={16}
                    fill="currentColor"
                    aria-hidden="true"
                  />
                ) : (
                  <Mic size={18} aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              className="send-button"
              type="submit"
              disabled={
                !input.trim() ||
                isListening ||
                isStartingRecording ||
                isProcessingTranscript ||
                interviewLocked ||
                isTyping
              }
              aria-label="Submit answer"
            >
              <ArrowRight size={17} aria-hidden="true" />
              <span className="sr-only">Submit answer</span>
            </button>
          </form>

          <p
            className={`composer-hint${speechStatus ? ' composer-hint-status' : ''
              }`}
            role={speechStatus ? 'status' : undefined}
            aria-live="polite"
          >
            {speechStatus || (
              <>
                <LockKeyhole size={12} /> Your response stays within this
                session
              </>
            )}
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

      {confirmEndOpen && !warningOpen && (
        <IntegrityDialog
          title="End Interview?"
          description="Are you sure you want to end your interview? You will return to the Begin Interview page."
        >
          <button
            className="close-interview-button"
            type="button"
            autoFocus
            onClick={confirmEnd}
          >
            OK
          </button>
          <button
            className="close-interview-button"
            type="button"
            onClick={() => setConfirmEndOpen(false)}
          >
            Cancel
          </button>
        </IntegrityDialog>
      )}

      {warningOpen && (
        <IntegrityDialog
          title="Warning: Interview Integrity Alert"
          description={
            <>
              Switching tabs or leaving the interview screen is not allowed
              during the interview.
              <br />
              <br />
              This activity has been detected and recorded.
              <br />
              <br />
              If you switch screens again, your interview will be automatically
              terminated.
              <br />
              <br />
              Please return to your interview and continue without changing
              tabs.
            </>
          }
        >
          <button
            className="close-interview-button"
            type="button"
            autoFocus
            onClick={() => setWarningOpen(false)}
          >
            Return to Interview
          </button>
        </IntegrityDialog>
      )}
    </motion.main>
  )
}

export default function InterviewApp() {
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [closed, setClosed] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [terminated, setTerminated] = useState(false)
  const [responsesSaved, setResponsesSaved] = useState(false)
  const [hasTerminated, setHasTerminated] = useState(false)

  const startInterview = (category: string) => {
    if (closed || hasTerminated) return

    setSelectedCategory(category)
    setStartedAt(Date.now())
  }

  const endInterview = (saved?: boolean) => {
    setClosed(true)
    setTerminated(saved !== undefined)
    setResponsesSaved(Boolean(saved))
    setStartedAt(null)
  }

  const exitToStart = () => {
    setSelectedCategory(null)
    setStartedAt(null)
  }

  const completeInterview = () => {
    setCompleted(true)
    setStartedAt(null)
  }

  const returnAfterSuccess = useCallback(() => {
    setCompleted(false)
    setSelectedCategory(null)
  }, [])

  if (completed) {
    return <InterviewClosedScreen completed onRedirect={returnAfterSuccess} />
  }

  if (closed) {
    return (
      <InterviewClosedScreen
        terminated={terminated}
        responsesSaved={responsesSaved}
        onClose={
          terminated
            ? () => {
              setClosed(false)
              setHasTerminated(true)
            }
            : undefined
        }
      />
    )
  }

  if (startedAt !== null) {
    return (
      <InterviewScreen
        key={startedAt}
        startedAt={startedAt}
        category={selectedCategory ?? ''}
        onEnd={endInterview}
        onExit={exitToStart}
        onComplete={completeInterview}
      />
    )
  }

  return (
    <div
      className="app-frame"
      data-interview-category={selectedCategory ?? undefined}
    >
      <LandingPage onStart={startInterview} closed={hasTerminated} />
    </div>
  )
}