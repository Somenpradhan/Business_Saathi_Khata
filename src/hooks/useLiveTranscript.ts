import { useCallback, useEffect, useRef, useState } from 'react'

export type SpeechLanguage = 'auto' | 'en' | 'hi' | 'or'

export type SpeechStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'error'

export type SpeechEngine = 'whisper' | 'instant'

export interface AudioInputOption {
  deviceId: string
  label: string
}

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

function getAudioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null
  const win = window as unknown as {
    AudioContext?: typeof AudioContext
    webkitAudioContext?: typeof AudioContext
  }
  return win.AudioContext || win.webkitAudioContext || null
}

function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
}

function getWsUrl(): string {
  const raw = (
    (import.meta.env.VITE_SPEECH_WS_URL as string | undefined) ||
    'ws://127.0.0.1:8000/ws/transcribe'
  ).trim().replace(/\/+$/, '')

  let url = raw
  if (/^https:\/\//i.test(url)) {
    url = url.replace(/^https:\/\//i, 'wss://')
  } else if (/^http:\/\//i.test(url)) {
    url = url.replace(/^http:\/\//i, 'ws://')
  } else if (!/^wss?:\/\//i.test(url)) {
    const proto =
      typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'wss://' : 'ws://'
    url = `${proto}${url}`
  }

  if (!url.endsWith('/ws/transcribe')) {
    url = `${url}/ws/transcribe`
  }
  return url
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

function downsampleTo16kInt16(input: Float32Array, sourceRate: number): ArrayBuffer {
  if (!input.length) return new ArrayBuffer(0)
  const step = sourceRate / 16000
  const outputLen = Math.max(1, Math.floor(input.length / step))
  const out = new Int16Array(outputLen)
  for (let i = 0; i < outputLen; i++) {
    const pos = i * step
    const idx = Math.floor(pos)
    const frac = pos - idx
    const s0 = input[idx] ?? 0
    const s1 = input[Math.min(input.length - 1, idx + 1)] ?? s0
    const sample = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac))
    out[i] = sample < 0 ? sample * 32768 : sample * 32767
  }
  return out.buffer
}

async function openMicStream(deviceId?: string): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone requires http://localhost:5173 or HTTPS')
  }

  const preferred: MediaTrackConstraints = {
    echoCancellation: true,
    autoGainControl: true,
    ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
  }

  try {
    return await navigator.mediaDevices.getUserMedia({ audio: preferred })
  } catch {
    return await navigator.mediaDevices.getUserMedia({
      audio: deviceId ? { deviceId: { exact: deviceId } } : true,
    })
  }
}

export function useLiveTranscript() {
  const [text, setText] = useState('')
  const [interimText, setInterimText] = useState('')
  const [lastHeardText, setLastHeardText] = useState('')
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [detectedLanguage, setDetectedLanguage] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [micLevel, setMicLevel] = useState(0)
  const [activeMicLabel, setActiveMicLabel] = useState('')
  const [devices, setDevices] = useState<AudioInputOption[]>([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const [processingSeconds, setProcessingSeconds] = useState(0)
  const [error, setError] = useState('')
  const [engine, setEngine] = useState<SpeechEngine>('whisper')

  const wsRef = useRef<WebSocket | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const processorRef = useRef<AudioWorkletNode | null>(null)
  const legacyProcessorRef = useRef<ScriptProcessorNode | null>(null)
  const sinkRef = useRef<GainNode | null>(null)
  const flushSentRef = useRef(false)
  const flushTimerRef = useRef<number | null>(null)
  const workletFallbackTimerRef = useRef<number | null>(null)

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)
  const shouldKeepListeningRef = useRef(false)
  const activeLanguageRef = useRef<SpeechLanguage>('auto')
  const pendingTranslationsRef = useRef(0)
  const interimRef = useRef('')
  const recognitionWatchdogRef = useRef<number | null>(null)
  const meterTimerRef = useRef<number | null>(null)
  const sessionIdRef = useRef(0)

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    try {
      const all = await navigator.mediaDevices.enumerateDevices()
      const mics = all
        .filter((d) => d.kind === 'audioinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Microphone ${idx + 1}`,
        }))
      setDevices(mics)
    } catch {
      // Ignore permission/enumeration errors
    }
  }, [])

  useEffect(() => {
    void refreshDevices()
    const md = navigator.mediaDevices
    if (!md?.addEventListener) return
    const handler = () => void refreshDevices()
    md.addEventListener('devicechange', handler)
    return () => md.removeEventListener('devicechange', handler)
  }, [refreshDevices])

  useEffect(() => {
    if (!isTranslating && status !== 'processing') {
      setProcessingSeconds(0)
      return
    }
    const started = Date.now()
    setProcessingSeconds(0)
    const id = window.setInterval(() => {
      setProcessingSeconds(Math.floor((Date.now() - started) / 1000))
    }, 1000)
    return () => window.clearInterval(id)
  }, [isTranslating, status])

  const attachLevelMeter = useCallback(
    (ctx: AudioContext, src: MediaStreamAudioSourceNode, onSample?: (lvl: number) => void) => {
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 512
      src.connect(analyser)
      const buf = new Float32Array(analyser.fftSize)
      meterTimerRef.current = window.setInterval(() => {
        analyser.getFloatTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i]
        const rms = Math.sqrt(sum / buf.length)
        const lvl = Math.min(100, Math.round(Math.max(0, rms - 0.0005) * 2200))
        setMicLevel(lvl)
        onSample?.(lvl)
      }, 100)
    },
    []
  )

  const cleanup = useCallback(() => {
    sessionIdRef.current += 1
    shouldKeepListeningRef.current = false
    interimRef.current = ''
    setInterimText('')
    setMicLevel(0)
    setActiveMicLabel('')

    if (flushTimerRef.current !== null) {
      window.clearTimeout(flushTimerRef.current)
      flushTimerRef.current = null
    }
    if (workletFallbackTimerRef.current !== null) {
      window.clearTimeout(workletFallbackTimerRef.current)
      workletFallbackTimerRef.current = null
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

    if (legacyProcessorRef.current) {
      legacyProcessorRef.current.onaudioprocess = null
      legacyProcessorRef.current.disconnect()
      legacyProcessorRef.current = null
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
        const isMixedContent =
          typeof window !== 'undefined' &&
          window.location.protocol === 'https:' &&
          baseUrl.startsWith('http://')

        let translated = clean
        let detected = ''

        if (!isMixedContent) {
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
          translated = (data.translated_text || clean).trim()
          detected = data.source_language || ''
        } else {
          const sl = language === 'en' || language === 'hi' || language === 'or' ? language : 'auto'
          if (!(sl === 'en' && /^[\x00-\x7F]*$/.test(clean))) {
            const url =
              `https://translate.googleapis.com/translate_a/single` +
              `?client=gtx&sl=${sl}&tl=en&dt=t&q=${encodeURIComponent(clean)}`
            const res = await fetch(url)
            if (res.ok) {
              const data = (await res.json()) as [Array<[string]>, unknown, string?]
              const joined = (data[0] || []).map((part) => part?.[0] || '').join('').trim()
              if (joined) translated = joined
              if (typeof data[2] === 'string') detected = data[2]
            }
          } else {
            detected = 'en'
          }
        }

        if (detected) {
          setDetectedLanguage(detected)
        }
        if (translated) {
          setText((previous) => `${previous} ${translated}`.trim())
        }
      } catch {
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
    async (
      language: SpeechLanguage,
      precreatedContext?: AudioContext,
      deviceId?: string
    ): Promise<boolean> => {
      if (wsRef.current) return true

      const mySession = sessionIdRef.current
      setEngine('whisper')
      setStatus('connecting')
      setError('')
      setDetectedLanguage('')
      setIsTranslating(false)
      flushSentRef.current = false

      const wsUrl = getWsUrl()
      if (
        typeof window !== 'undefined' &&
        window.location.protocol === 'https:' &&
        wsUrl.startsWith('ws://')
      ) {
        return false
      }

      let socket: WebSocket
      try {
        socket = new WebSocket(`${wsUrl}?language=${language}`)
      } catch {
        return false
      }
      wsRef.current = socket

      let opened = false

      try {
        const connectTimeoutMs = wsUrl.startsWith('wss://') ? 15000 : 3000
        await new Promise<void>((resolve, reject) => {
          const timeoutId = window.setTimeout(() => {
            reject(new Error('FastAPI speech server connection timed out'))
          }, connectTimeoutMs)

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
            if (event.code === 1000 || event.code === 1001) {
              setStatus('idle')
            } else {
              setError('Speech connection closed before completion. Check FastAPI server and try again.')
              setStatus('error')
            }
          }
        }

        const stream = await openMicStream(deviceId || selectedDeviceId || undefined)

        if (mySession !== sessionIdRef.current || wsRef.current !== socket) {
          stream.getTracks().forEach((t) => t.stop())
          return false
        }

        streamRef.current = stream
        const primaryTrack = stream.getAudioTracks()[0]
        if (primaryTrack) {
          setActiveMicLabel(primaryTrack.label || 'Microphone active')
        }
        void refreshDevices()

        const AudioCtx = getAudioContextCtor()
        if (!AudioCtx) {
          throw new Error('AudioContext is not supported in this browser')
        }
        const context =
          precreatedContext && precreatedContext.state !== 'closed'
            ? precreatedContext
            : new AudioCtx()
        contextRef.current = context

        const source = context.createMediaStreamSource(stream)
        const sink = context.createGain()
        sink.gain.value = 0

        sourceRef.current = source
        sinkRef.current = sink
        attachLevelMeter(context, source)

        const sendPcmBuffer = (buffer: ArrayBuffer) => {
          if (buffer.byteLength === 0 || socket.readyState !== WebSocket.OPEN) return
          if (socket.bufferedAmount > 512000) {
            setError('Speech server is overloaded')
            cleanup()
            setStatus('error')
            return
          }
          socket.send(buffer)
        }

        const sendFlush = () => {
          if (flushSentRef.current) return
          flushSentRef.current = true
          if (socket.readyState === WebSocket.OPEN) {
            socket.send('flush')
          }
        }

        const attachScriptProcessorFallback = () => {
          if (legacyProcessorRef.current || mySession !== sessionIdRef.current) return
          const scriptNode = context.createScriptProcessor(4096, 1, 1)
          legacyProcessorRef.current = scriptNode
          scriptNode.onaudioprocess = (audioEvent) => {
            const input = audioEvent.inputBuffer.getChannelData(0)
            const pcm = downsampleTo16kInt16(input, context.sampleRate)
            sendPcmBuffer(pcm)
          }
          source.connect(scriptNode)
          scriptNode.connect(sink)
          sink.connect(context.destination)
        }

        let workletPackets = 0
        try {
          await context.audioWorklet.addModule('/pcm-worklet.js')
          if (mySession !== sessionIdRef.current || wsRef.current !== socket) {
            return false
          }

          const processor = new AudioWorkletNode(context, 'saathi-pcm')
          processorRef.current = processor

          processor.port.onmessage = (event) => {
            if (event.data instanceof ArrayBuffer) {
              workletPackets += 1
              sendPcmBuffer(event.data)
            } else if (event.data === 'flushed') {
              sendFlush()
            }
          }

          source.connect(processor)
          processor.connect(sink)
          sink.connect(context.destination)

          // Firefox Windows fallback: if AudioWorklet produces 0 frames in 700ms, switch to ScriptProcessor
          workletFallbackTimerRef.current = window.setTimeout(() => {
            if (
              mySession === sessionIdRef.current &&
              workletPackets === 0 &&
              socket.readyState === WebSocket.OPEN
            ) {
              processor.port.onmessage = null
              processor.disconnect()
              processorRef.current = null
              attachScriptProcessorFallback()
            }
          }, 700)
        } catch {
          attachScriptProcessorFallback()
        }

        await context.resume()
        setStatus('listening')
        return true
      } catch (err) {
        const cancelled = mySession !== sessionIdRef.current
        cleanup()
        if (precreatedContext && precreatedContext.state !== 'closed') {
          void precreatedContext.close().catch(() => {})
        }
        if (cancelled || !opened) {
          return false
        }
        setError(err instanceof Error ? err.message : 'Microphone could not start')
        setStatus('error')
        return true
      }
    },
    [attachLevelMeter, cleanup, refreshDevices, selectedDeviceId]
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
      let audibleSpeechFrames = 0
      let lastFinalText = ''
      let lastFinalAt = 0

      // Avoid opening a competing second mic stream on mobile Android/iOS while SpeechRecognition uses the mic
      if (!isMobileBrowser()) {
        void openMicStream(selectedDeviceId || undefined)
          .then((stream) => {
            if (!shouldKeepListeningRef.current || mySession !== sessionIdRef.current) {
              stream.getTracks().forEach((t) => t.stop())
              return
            }
            streamRef.current = stream
            const primaryTrack = stream.getAudioTracks()[0]
            if (primaryTrack) {
              setActiveMicLabel(primaryTrack.label || 'Microphone active')
            }
            void refreshDevices()
            const AudioCtx = getAudioContextCtor()
            if (!AudioCtx) return
            const ctx = new AudioCtx()
            contextRef.current = ctx
            void ctx.resume().catch(() => {})
            const src = ctx.createMediaStreamSource(stream)
            sourceRef.current = src
            attachLevelMeter(ctx, src, (lvl) => {
              if (lvl >= 6) audibleSpeechFrames += 1
            })
          })
          .catch(() => {})
      }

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
              const trimmedChunk = chunk.trim()
              const now = Date.now()
              if (trimmedChunk && !(trimmedChunk === lastFinalText && now - lastFinalAt < 450)) {
                lastFinalText = trimmedChunk
                lastFinalAt = now
                interimRef.current = ''
                void translateAndAppend(trimmedChunk, activeLanguageRef.current)
              }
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
    [attachLevelMeter, cleanup, refreshDevices, selectedDeviceId, translateAndAppend]
  )

  const start = useCallback(
    async (language: SpeechLanguage = 'auto', deviceId?: string) => {
      cleanup()
      const mySession = sessionIdRef.current
      const chosenDeviceId = deviceId ?? selectedDeviceId

      // Create & resume AudioContext synchronously on click so Firefox/iOS Safari never block audio capture
      let gestureContext: AudioContext | undefined
      try {
        const AudioCtx = getAudioContextCtor()
        if (AudioCtx) {
          gestureContext = new AudioCtx()
          void gestureContext.resume().catch(() => {})
        }
      } catch {
        gestureContext = undefined
      }

      if (language === 'or' && getSpeechRecognitionCtor()) {
        if (gestureContext && gestureContext.state !== 'closed') {
          void gestureContext.close().catch(() => {})
        }
        startInstantRecognition('or', () => {
          const fallbackSession = sessionIdRef.current
          void startWhisperWebSocket('auto', undefined, chosenDeviceId).then((ok) => {
            if (!ok && fallbackSession === sessionIdRef.current) {
              setError('Could not connect to FastAPI speech server or browser Odia speech recognition.')
              setStatus('error')
            }
          })
        })
        return
      }

      const wsStarted = await startWhisperWebSocket(language, gestureContext, chosenDeviceId)
      if (wsStarted || mySession !== sessionIdRef.current) {
        return
      }

      if (gestureContext && gestureContext.state !== 'closed') {
        void gestureContext.close().catch(() => {})
      }

      if (getSpeechRecognitionCtor()) {
        startInstantRecognition(language)
        return
      }

      const wsUrl = getWsUrl()
      const isHttpsMissingWss =
        typeof window !== 'undefined' &&
        window.location.protocol === 'https:' &&
        wsUrl.startsWith('ws://')

      setError(
        isHttpsMissingWss
          ? 'Open this page in Chrome or Edge for instant HTTPS voice translation, or set VITE_SPEECH_WS_URL to your deployed FastAPI wss:// URL for Firefox.'
          : `Cannot connect to FastAPI speech server (${wsUrl}). Start the FastAPI backend on port 8000.`
      )
      setStatus('error')
    },
    [cleanup, selectedDeviceId, startInstantRecognition, startWhisperWebSocket]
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

    if (processorRef.current) {
      processorRef.current.port.postMessage('flush')
    } else if (legacyProcessorRef.current) {
      legacyProcessorRef.current.onaudioprocess = null
    }

    flushTimerRef.current = window.setTimeout(() => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      if (!flushSentRef.current && wsRef.current?.readyState === WebSocket.OPEN) {
        flushSentRef.current = true
        wsRef.current.send('flush')
      }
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
    activeMicLabel,
    devices,
    selectedDeviceId,
    setSelectedDeviceId,
    processingSeconds,
    supportsInstant: Boolean(getSpeechRecognitionCtor()),
    error,
    engine,
    start,
    stop,
  }
}
