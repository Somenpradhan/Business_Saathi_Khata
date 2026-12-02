import { useCallback, useEffect, useRef, useState } from 'react'

export type SpeechLanguage = 'auto' | 'en' | 'hi' | 'or'

export type SpeechStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'error'

export type SpeechEngine = 'instant' | 'whisper'

interface SpeechRecognitionAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  isFinal: boolean
  0: SpeechRecognitionAlternativeLike
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionErrorEventLike {
  error: string
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onstart: (() => void) | null
  onresult: ((event: SpeechRecognitionEventLike) => void) | null
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return win.SpeechRecognition || win.webkitSpeechRecognition || null
}

function getHttpBaseUrl(): string {
  const wsUrl =
    (import.meta.env.VITE_SPEECH_WS_URL as string | undefined) ||
    'ws://127.0.0.1:8000/ws/transcribe'
  return wsUrl
    .replace(/^wss:/i, 'https:')
    .replace(/^ws:/i, 'http:')
    .replace(/\/ws\/transcribe.*$/, '')
}

function toRecognitionLocale(language: SpeechLanguage): string {
  if (language === 'en') return 'en-IN'
  if (language === 'or') return 'or-IN'
  // hi-IN recognizes both Hindi and Indian English mixed phrases cleanly
  return 'hi-IN'
}

export function useLiveTranscript() {
  const [text, setText] = useState('')
  const [interimText, setInterimText] = useState('')
  const [lastHeardText, setLastHeardText] = useState('')
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [detectedLanguage, setDetectedLanguage] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [error, setError] = useState('')
  const [engine, setEngine] = useState<SpeechEngine>(() =>
    getSpeechRecognitionCtor() ? 'instant' : 'whisper'
  )

  const wsRef = useRef<WebSocket | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const processorRef = useRef<AudioWorkletNode | null>(null)
  const sinkRef = useRef<GainNode | null>(null)
  const flushSentRef = useRef(false)
  const flushTimerRef = useRef<number | null>(null)

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const shouldKeepListeningRef = useRef(false)
  const activeLanguageRef = useRef<SpeechLanguage>('auto')
  const pendingTranslationsRef = useRef(0)

  const cleanup = useCallback(() => {
    shouldKeepListeningRef.current = false
    setInterimText('')

    if (flushTimerRef.current !== null) {
      window.clearTimeout(flushTimerRef.current)
      flushTimerRef.current = null
    }
    flushSentRef.current = false

    const rec = recognitionRef.current
    recognitionRef.current = null
    if (rec) {
      rec.onstart = null
      rec.onresult = null
      rec.onerror = null
      rec.onend = null
      try {
        rec.abort()
      } catch {
        // Ignore already-stopped recognition
      }
    }

    const socket = wsRef.current
    wsRef.current = null

    if (socket) {
      socket.onmessage = null
      socket.onerror = null
      socket.onclose = null

      if (
        socket.readyState === WebSocket.OPEN ||
        socket.readyState === WebSocket.CONNECTING
      ) {
        socket.close()
      }
    }

    processorRef.current?.disconnect()
    sourceRef.current?.disconnect()
    sinkRef.current?.disconnect()

    processorRef.current = null
    sourceRef.current = null
    sinkRef.current = null

    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null

    if (contextRef.current) {
      void contextRef.current.close().catch(() => {})
      contextRef.current = null
    }
    setIsTranslating(false)
  }, [])

  const translateAndAppend = useCallback(
    async (spoken: string, language: SpeechLanguage) => {
      const clean = spoken.trim()
      if (!clean) return

      setLastHeardText(clean)
      pendingTranslationsRef.current += 1
      setIsTranslating(true)

      try {
        const baseUrl = getHttpBaseUrl()
        const res = await fetch(`${baseUrl}/api/translate-text`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: clean, language }),
        })

        if (!res.ok) {
          throw new Error(`Translation failed (${res.status})`)
        }

        const data = (await res.json()) as {
          translated_text?: string
          source_language?: string
        }

        const translated = (data.translated_text || clean).trim()
        if (data.source_language) {
          setDetectedLanguage(data.source_language)
        }
        if (translated) {
          setText((previous) => `${previous} ${translated}`.trim())
        }
      } catch (err) {
        // Append original text if backend translation fails temporarily, and surface notice
        setText((previous) => `${previous} ${clean}`.trim())
        setError(
          err instanceof Error
            ? `${err.message} — verify FastAPI is running on port 8000`
            : 'FastAPI translation request failed'
        )
      } finally {
        pendingTranslationsRef.current = Math.max(0, pendingTranslationsRef.current - 1)
        if (pendingTranslationsRef.current === 0) {
          setIsTranslating(false)
          if (!shouldKeepListeningRef.current) {
            setStatus('idle')
          }
        }
      }
    },
    []
  )

  const startInstantRecognition = useCallback(
    (language: SpeechLanguage) => {
      const RecognitionCtor = getSpeechRecognitionCtor()
      if (!RecognitionCtor) {
        return false
      }

      shouldKeepListeningRef.current = true
      activeLanguageRef.current = language
      setStatus('connecting')
      setError('')
      setInterimText('')

      const launchRecognizer = () => {
        if (!shouldKeepListeningRef.current) return
        const rec = new RecognitionCtor()
        rec.continuous = true
        rec.interimResults = true
        rec.lang = toRecognitionLocale(activeLanguageRef.current)
        recognitionRef.current = rec

        rec.onstart = () => {
          if (shouldKeepListeningRef.current) {
            setStatus('listening')
          }
        }

        rec.onresult = (event: SpeechRecognitionEventLike) => {
          let interim = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i]
            const chunk = result[0]?.transcript || ''
            if (result.isFinal) {
              void translateAndAppend(chunk, activeLanguageRef.current)
            } else {
              interim += chunk
            }
          }
          setInterimText(interim.trim())
        }

        rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
          if (event.error === 'no-speech' || event.error === 'aborted') {
            return
          }
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            shouldKeepListeningRef.current = false
            setError('Microphone permission denied. Allow microphone access in your browser.')
            setStatus('error')
            return
          }
          setError(`Speech recognition notice: ${event.error}`)
        }

        rec.onend = () => {
          setInterimText('')
          if (shouldKeepListeningRef.current) {
            // Keep continuous listening alive until user clicks Stop
            window.setTimeout(() => launchRecognizer(), 150)
          } else if (pendingTranslationsRef.current === 0) {
            setStatus('idle')
          }
        }

        try {
          rec.start()
        } catch {
          if (shouldKeepListeningRef.current) {
            setStatus('error')
            setError('Could not start browser speech recognition')
          }
        }
      }

      launchRecognizer()
      return true
    },
    [translateAndAppend]
  )

  const startWhisperWebSocket = useCallback(
    async (language: SpeechLanguage) => {
      if (wsRef.current) return

      // Faster-Whisper supports auto, en, hi; map 'or' to 'auto'
      const whisperLang = language === 'or' ? 'auto' : language

      setStatus('connecting')
      setError('')
      setDetectedLanguage('')
      setIsTranslating(false)
      flushSentRef.current = false

      const wsUrl =
        import.meta.env.VITE_SPEECH_WS_URL || 'ws://127.0.0.1:8000/ws/transcribe'
      const socket = new WebSocket(`${wsUrl}?language=${whisperLang}`)

      wsRef.current = socket

      try {
        await new Promise<void>((resolve, reject) => {
          socket.onopen = () => resolve()
          socket.onerror = () => {
            reject(new Error('Cannot connect to FastAPI'))
          }
          socket.onclose = () => {
            reject(new Error('Speech connection closed'))
          }
        })

        socket.onmessage = (event: MessageEvent) => {
          const message = JSON.parse(event.data)

          if (message.type === 'processing') {
            setIsTranslating(true)
          }

          if (message.type === 'segment' && message.text) {
            setIsTranslating(false)
            if (message.source_language) {
              setDetectedLanguage(message.source_language)
            }
            setText((previous) => `${previous} ${message.text}`.trim())
          }

          if (message.type === 'done') {
            cleanup()
            setStatus('idle')
          }

          if (message.type === 'error') {
            setError(message.message || 'Speech recognition failed')
            cleanup()
            setStatus('error')
          }
        }

        socket.onclose = (event: CloseEvent) => {
          if (wsRef.current === socket) {
            cleanup()
            if (event.code === 1000) {
              setStatus('idle')
            } else {
              setError('Connection closed before completion')
              setStatus('error')
            }
          }
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
          },
        })

        if (wsRef.current !== socket) {
          stream.getTracks().forEach((t) => t.stop())
          return
        }

        streamRef.current = stream

        const context = new AudioContext()
        contextRef.current = context

        await context.audioWorklet.addModule('/pcm-worklet.js')

        const source = context.createMediaStreamSource(stream)
        const processor = new AudioWorkletNode(context, 'saathi-pcm')
        const sink = context.createGain()
        sink.gain.value = 0

        sourceRef.current = source
        processorRef.current = processor
        sinkRef.current = sink

        const sendFlush = () => {
          if (flushSentRef.current) return
          flushSentRef.current = true
          if (socket.readyState === WebSocket.OPEN) {
            socket.send('flush')
          }
        }

        processor.port.onmessage = (event) => {
          if (event.data instanceof ArrayBuffer) {
            if (socket.readyState === WebSocket.OPEN) {
              if (socket.bufferedAmount > 512000) {
                setError('Speech server is overloaded')
                cleanup()
                setStatus('error')
                return
              }
              socket.send(event.data)
            }
          } else if (event.data === 'flushed') {
            sendFlush()
          }
        }

        source.connect(processor)
        processor.connect(sink)
        sink.connect(context.destination)

        await context.resume()
        setStatus('listening')
      } catch (err) {
        cleanup()
        setError(err instanceof Error ? err.message : 'Microphone could not start')
        setStatus('error')
      }
    },
    [cleanup]
  )

  const start = useCallback(
    async (language: SpeechLanguage = 'auto', selectedEngine: SpeechEngine = engine) => {
      if (selectedEngine === 'instant' && getSpeechRecognitionCtor()) {
        startInstantRecognition(language)
        return
      }
      await startWhisperWebSocket(language)
    },
    [engine, startInstantRecognition, startWhisperWebSocket]
  )

  const stop = useCallback(() => {
    if (recognitionRef.current || shouldKeepListeningRef.current) {
      shouldKeepListeningRef.current = false
      setInterimText('')
      try {
        recognitionRef.current?.stop()
      } catch {
        // Ignore if already stopped
      }
      if (pendingTranslationsRef.current > 0) {
        setStatus('processing')
      } else {
        setStatus('idle')
      }
      return
    }

    if (status !== 'listening') return

    setStatus('processing')
    setIsTranslating(true)
    processorRef.current?.port.postMessage('flush')

    flushTimerRef.current = window.setTimeout(() => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      if (!flushSentRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
        flushSentRef.current = true
        wsRef.current.send('flush')
      }
    }, 250)
  }, [status])

  useEffect(() => {
    return () => cleanup()
  }, [cleanup])

  return {
    text,
    setText,
    interimText,
    lastHeardText,
    status,
    detectedLanguage,
    isTranslating,
    error,
    engine,
    setEngine,
    supportsInstant: Boolean(getSpeechRecognitionCtor()),
    start,
    stop,
  }
}
