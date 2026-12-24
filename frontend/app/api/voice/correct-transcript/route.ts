
import { generateText } from 'ai'
import { google } from '@ai-sdk/google'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

const MAX_AUDIO_SIZE = 15 * 1024 * 1024

const SUPPORTED_AUDIO_TYPES = [
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/aac',
  'audio/flac',
  'audio/opus',
  'audio/m4a',
]

export async function POST(request: NextRequest) {
  try {
    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      return NextResponse.json(
        { error: 'Google Gemini API key is missing.' },
        { status: 500 }
      )
    }

    const formData = await request.formData()

    const audio = formData.get('audio')
    const questionValue = formData.get('question')

    const question =
      typeof questionValue === 'string' ? questionValue.trim() : ''

    if (!(audio instanceof File)) {
      return NextResponse.json(
        { error: 'Audio file is required.' },
        { status: 400 }
      )
    }

    if (audio.size === 0) {
      return NextResponse.json(
        { error: 'Audio recording is empty.' },
        { status: 400 }
      )
    }

    if (audio.size > MAX_AUDIO_SIZE) {
      return NextResponse.json(
        { error: 'Audio file is too large. Maximum size is 15 MB.' },
        { status: 413 }
      )
    }

    if (question.length > 2000) {
      return NextResponse.json(
        { error: 'Interview question is too long.' },
        { status: 413 }
      )
    }

    const mediaType = audio.type
      .split(';')[0]
      .trim()
      .toLowerCase()

    if (!SUPPORTED_AUDIO_TYPES.includes(mediaType)) {
      return NextResponse.json(
        { error: `Unsupported audio format: ${mediaType || 'unknown'}` },
        { status: 415 }
      )
    }

    const audioData = new Uint8Array(await audio.arrayBuffer())

    const { text } = await generateText({
      model: google('gemini-3.5-flash-lite'),

      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'file',
              data: audioData,
              mediaType,
            },
            {
              type: 'text',
              text: `
You are an accurate speech transcription assistant for an AI interview application.

Transcribe the attached audio and clean up unnecessary speech fillers.

Interview question:
${question || 'Not provided'}

IMPORTANT TRANSCRIPTION RULES:

1. ACCURACY
- Listen carefully to the actual audio.
- Preserve the speaker's original words and intended meaning.
- Pay special attention to proper nouns, university names, and technical vocabulary.
- Examples include NED University, Python, FastAPI, LangChain, Supabase, TypeScript, React, Machine Learning, Generative AI, and Retrieval-Augmented Generation (RAG).
- Use the interview question as context when identifying potentially misheard words.
- Do not invent words or information.

2. FILLER WORD REMOVAL
- Remove unnecessary filler words such as "uh", "um", "erm", "hmm", and "ah".
- Remove hesitation sounds that do not contribute meaning.
- Remove accidental repeated words, for example "I, I am a student" should become "I am a student".
- Remove unnecessary verbal pauses and false starts when they add no meaning.
- Do not remove meaningful words just because they sound like fillers.

3. PRESERVE THE ANSWER
- Do not summarize the candidate's answer.
- Do not shorten the answer unnecessarily.
- Do not rewrite the answer to make it sound more professional.
- Do not change grammar or vocabulary unnecessarily.
- Preserve all meaningful details, examples, and explanations.
- Keep the candidate's original sentence structure as much as possible.

4. LANGUAGE
- Preserve the original language.
- If the speaker uses English, transcribe in English.
- If the speaker uses Urdu, preserve Urdu.
- Do not translate the answer into another language.

5. OUTPUT
- Return only the cleaned transcription.
- Do not include explanations, labels, or comments.
              `,
            },
          ],
        },
      ],

      temperature: 0.1,
      maxOutputTokens: 1500,
    })

    const transcript = text.trim()

    if (!transcript) {
      return NextResponse.json(
        { error: 'Gemini could not recognize the audio.' },
        { status: 422 }
      )
    }

    return NextResponse.json({
      transcript,
      corrected: true,
    })
  } catch (error) {
    console.error('Gemini audio transcription error:', error)

    return NextResponse.json(
      {
        error: 'Audio transcription failed. Please try again.',
      },
      { status: 500 }
    )
  }
}
