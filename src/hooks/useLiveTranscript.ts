import { useCallback, useEffect, useRef, useState } from 'react'

export type SpeechLanguage = 'auto' | 'en' | 'hi' | 'or'

export type SpeechStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'error'

export type SpeechEngine = 'whisper' | 'instant'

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

function getWsUrl(): string {
  return (
    (import.meta.env.VITE_SPEECH_WS_URL as string | undefined) ||
    'ws://127.0.0.1:8000/ws/transcribe'
  )
}

function getHttpBaseUrl(): string {
  return getWsUrl()
    .replace(/^wss:/i, 'https:')
    .replace(/^ws:/i, 'http:')
    .replace(/\/ws\/transcribe.*$/, '')
}

function toRecognitionLocale(language: SpeechLanguage): string {
  if (language === 'en') return 'en-IN'
  if (language === 'or') return 'or-IN'
  return 'hi-IN'
}

function computePcmLevel(buffer: ArrayBuffer): number {
  const samples = new Int16Array(buffer)
  if (!samples.length) return 0
  let sumSq = 0
  for (let i = 0; i < samples.length; i++) {
    const normalized = samples[i] / 32768
    sumSq += normalized * normalized
  }
  const rms = Math.sqrt(sumSq / samples.length)
  return Math.min(100, Math.round(rms * 650))
}

export function useLiveTranscript() {
  const [text, setText] = useState('')
  const [interimText, setInterimText] = useState('')
  const [lastHeardText, setLastHeardText] = useState('')
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [detectedLanguage, setDetectedLanguage] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [micLevel, setMicLevel] = useState(0)
  const [error, setError] = useState('')
  const [engine, setEngine] = useState<SpeechEngine>('whisper')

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
  const interimRef = useRef('')
  const recognitionWatchdogRef = useRef<number | null>(null)
  const meterTimerRef = useRef<number | null>(null)
  const sessionIdRef = useRef(0)

  const cleanup = useCallback(() => {
    sessionIdRef.current += 1
    shouldKeepListeningRef.current = false
    interimRef.current = ''
    setInterimText('')
    setMicLevel(0)

    if (flushTimerRef.current !== null) {
      window.clearTimeout(flushTimerRef.current)
      flushTimerRef.current = null
    }
    if (recognitionWatchdogRef.current !== null) {
      window.clearTimeout(recognitionWatchdogRef.current)
      recognitionWatchdogRef.current = null
    }
    if (meterTimerRef.current !== null) {
      window.clearInterval(meterTimerRef.current)
      meterTimerRef.current = null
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
    if (pendingTranslationsRef.current === 0) {
      setIsTranslating(false)
    }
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
      } catch {
        // Preserve recognized text in box if HTTP translation is offline
        setText((previous) => `${previous} ${clean}`.trim())
      } finally {
        pendingTranslationsRef.current = Math.max(0, pendingTranslationsRef.current - 1)
        if (pendingTranslationsRef.current === 0) {
          setIsTranslating(false)
          if (!shouldKeepListeningRef.current && !wsRef.current) {
            setStatus('idle')
          }
        }
      }
    },
    []
  )

  const startWhisperWebSocket = useCallback(
    async (language: SpeechLanguage): Promise<boolean> => {
      if (wsRef.current) return true

      const mySession = sessionIdRef.current
      setEngine('whisper')
      setStatus('connecting')
      setError('')
      setDetectedLanguage('')
      setIsTranslating(false)
      flushSentRef.current = false

      const wsUrl = getWsUrl()
      const socket = new WebSocket(`${wsUrl}?language=${language}`)
      wsRef.current = socket

      let opened = false

      try {
        await new Promise<void>((resolve, reject) => {
          const timeoutId = window.setTimeout(() => {
            reject(new Error('FastAPI speech server connection timed out'))
          }, 3000)

          socket.onopen = () => {
            opened = true
            window.clearTimeout(timeoutId)
            resolve()
          }
          socket.onerror = () => {
            window.clearTimeout(timeoutId)
            reject(new Error('Cannot connect to FastAPI speech server'))
          }
          socket.onclose = () => {
            window.clearTimeout(timeoutId)
            reject(new Error('Speech connection closed'))
          }
        })

        if (mySession !== sessionIdRef.current || wsRef.current !== socket) {
          socket.close()
          return false
        }

        socket.onmessage = (event: MessageEvent) => {
          let message: {
            type?: string
            text?: string
            source_language?: string
            message?: string
          }
          try {
            message = JSON.parse(event.data)
          } catch {
            return
          }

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

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Microphone requires http://localhost:5173 or HTTPS')
        }

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
            channelCount: 1,
          },
        })

        if (mySession !== sessionIdRef.current || wsRef.current !== socket) {
          stream.getTracks().forEach((t) => t.stop())
          return false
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
            setMicLevel(computePcmLevel(event.data))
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
        return true
      } catch (err) {
        const cancelled = mySession !== sessionIdRef.current
        cleanup()
        if (cancelled || !opened) {
          // Return false if user cancelled during connect, or to fall back to SpeechRecognition
          return false
        }
        setError(err instanceof Error ? err.message : 'Microphone could not start')
        setStatus('error')
        return true
      }
    },
    [cleanup]
  )

  const startInstantRecognition = useCallback(
    (language: SpeechLanguage, onFallbackToWhisper?: () => void) => {
      const RecognitionCtor = getSpeechRecognitionCtor()
      if (!RecognitionCtor) {
        return false
      }

      const mySession = sessionIdRef.current
      setEngine('instant')
      shouldKeepListeningRef.current = true
      activeLanguageRef.current = language
      interimRef.current = ''
      setStatus('connecting')
      setError('')
      setInterimText('')

      let gotAnyResult = false

      // Also open a passive mic level meter so user sees live mic input and watchdog knows speech occurred
      let audibleSpeechFrames = 0
      void navigator.mediaDevices
        ?.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
        .then((stream) => {
          if (!shouldKeepListeningRef.current || mySession !== sessionIdRef.current) {
            stream.getTracks().forEach((t) => t.stop())
            return
          }
          streamRef.current = stream
          const ctx = new AudioContext()
          contextRef.current = ctx
          void ctx.resume().catch(() => {})
          const src = ctx.createMediaStreamSource(stream)
          const analyser = ctx.createAnalyser()
          analyser.fftSize = 512
          src.connect(analyser)
          sourceRef.current = src
          const buf = new Float32Array(analyser.fftSize)
          meterTimerRef.current = window.setInterval(() => {
            analyser.getFloatTimeDomainData(buf)
            let sum = 0
            for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
            const rms = Math.sqrt(sum / buf.length)
            const lvl = Math.min(100, Math.round(rms * 650))
            setMicLevel(lvl)
            if (lvl >= 6) audibleSpeechFrames += 1
          }, 120)
        })
        .catch(() => {})

      if (onFallbackToWhisper) {
        recognitionWatchdogRef.current = window.setTimeout(() => {
          if (
            mySession === sessionIdRef.current &&
            shouldKeepListeningRef.current &&
            !gotAnyResult &&
            audibleSpeechFrames >= 3
          ) {
            cleanup()
            onFallbackToWhisper()
          }
        }, 4500)
      }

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
          gotAnyResult = true
          if (recognitionWatchdogRef.current !== null) {
            window.clearTimeout(recognitionWatchdogRef.current)
            recognitionWatchdogRef.current = null
          }

          let interim = ''
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i]
            const chunk = result[0]?.transcript || ''
            if (result.isFinal) {
              interimRef.current = ''
              void translateAndAppend(chunk, activeLanguageRef.current)
            } else {
              interim += chunk
            }
          }
          const cleanInterim = interim.trim()
          interimRef.current = cleanInterim
          setInterimText(cleanInterim)
        }

        rec.onerror = (event: SpeechRecognitionErrorEventLike) => {
          if (event.error === 'no-speech' || event.error === 'aborted') {
            return
          }
          if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
            cleanup()
            setError('Microphone permission denied. Allow microphone access in your browser.')
            setStatus('error')
            return
          }
          if (
            onFallbackToWhisper &&
            mySession === sessionIdRef.current &&
            (event.error === 'network' ||
              event.error === 'language-not-supported' ||
              event.error === 'audio-capture')
          ) {
            cleanup()
            onFallbackToWhisper()
            return
          }
          setError(`Speech recognition error: ${event.error}`)
        }

        rec.onend = () => {
          const leftover = interimRef.current.trim()
          interimRef.current = ''
          setInterimText('')
          if (leftover) {
            void translateAndAppend(leftover, activeLanguageRef.current)
          }
          if (shouldKeepListeningRef.current) {
            window.setTimeout(() => launchRecognizer(), 150)
          } else if (pendingTranslationsRef.current === 0) {
            cleanup()
            setStatus('idle')
          }
        }

        try {
          rec.start()
        } catch {
          if (onFallbackToWhisper && mySession === sessionIdRef.current) {
            cleanup()
            onFallbackToWhisper()
            return
          }
          if (shouldKeepListeningRef.current) {
            cleanup()
            setStatus('error')
            setError('Could not start browser speech recognition')
          }
        }
      }

      launchRecognizer()
      return true
    },
    [cleanup, translateAndAppend]
  )

  const start = useCallback(
    async (language: SpeechLanguage = 'auto') => {
      cleanup()
      const mySession = sessionIdRef.current

      // Odia is not in Whisper's native language set: try browser or-IN first, fall back to Whisper auto
      if (language === 'or' && getSpeechRecognitionCtor()) {
        startInstantRecognition('or', () => {
          const fallbackSession = sessionIdRef.current
          void startWhisperWebSocket('auto').then((ok) => {
            if (!ok && fallbackSession === sessionIdRef.current) {
              setError('Could not connect to FastAPI speech server or browser Odia speech recognition.')
              setStatus('error')
            }
          })
        })
        return
      }

      // Primary path: local/FastAPI Faster-Whisper WebSocket works across Chrome, Edge, Brave, Firefox
      const wsStarted = await startWhisperWebSocket(language)
      if (wsStarted || mySession !== sessionIdRef.current) {
        return
      }

      // Fallback when FastAPI WebSocket is unavailable (e.g. frontend-only preview)
      if (getSpeechRecognitionCtor()) {
        startInstantRecognition(language)
        return
      }

      setError(
        `Cannot connect to FastAPI speech server (${getWsUrl()}). Start the FastAPI backend on port 8000.`
      )
      setStatus('error')
    },
    [cleanup, startInstantRecognition, startWhisperWebSocket]
  )

  const stop = useCallback(() => {
    if (recognitionRef.current || shouldKeepListeningRef.current) {
      shouldKeepListeningRef.current = false
      const leftover = interimRef.current.trim()
      interimRef.current = ''
      setInterimText('')
      if (leftover) {
        void translateAndAppend(leftover, activeLanguageRef.current)
      }
      cleanup()
      if (pendingTranslationsRef.current > 0) {
        setStatus('processing')
      } else {
        setStatus('idle')
      }
      return
    }

    if (status === 'connecting') {
      cleanup()
      setStatus('idle')
      return
    }

    if (status !== 'listening') return

    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      cleanup()
      setStatus('idle')
      return
    }

    setStatus('processing')
    setIsTranslating(true)
    setMicLevel(0)
    processorRef.current?.port.postMessage('flush')

    flushTimerRef.current = window.setTimeout(() => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      if (!flushSentRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
        flushSentRef.current = true
        wsRef.current.send('flush')
      }
      // Safety net so UI never hangs indefinitely if socket stalls silently
      flushTimerRef.current = window.setTimeout(() => {
        if (wsRef.current) {
          cleanup()
          setStatus('idle')
        }
      }, 60000)
    }, 250)
  }, [cleanup, status, translateAndAppend])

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
    micLevel,
    error,
    engine,
    start,
    stop,
  }
}
