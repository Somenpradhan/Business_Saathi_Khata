import { useCallback, useEffect, useRef, useState } from 'react'

export type SpeechLanguage = 'auto' | 'en' | 'hi'

export type SpeechStatus = 'idle' | 'connecting' | 'listening' | 'processing' | 'error'

export function useLiveTranscript() {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<SpeechStatus>('idle')
  const [detectedLanguage, setDetectedLanguage] = useState('')
  const [isTranslating, setIsTranslating] = useState(false)
  const [error, setError] = useState('')

  const wsRef = useRef<WebSocket | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const contextRef = useRef<AudioContext | null>(null)
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null)
  const processorRef = useRef<AudioWorkletNode | null>(null)
  const sinkRef = useRef<GainNode | null>(null)
  const flushSentRef = useRef(false)
  const flushTimerRef = useRef<number | null>(null)

  const cleanup = useCallback(() => {
    if (flushTimerRef.current !== null) {
      window.clearTimeout(flushTimerRef.current)
      flushTimerRef.current = null
    }
    flushSentRef.current = false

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

  const start = useCallback(
    async (language: SpeechLanguage = 'auto') => {
      if (wsRef.current) return

      setStatus('connecting')
      setError('')
      setDetectedLanguage('')
      setIsTranslating(false)
      flushSentRef.current = false

      const wsUrl =
        import.meta.env.VITE_SPEECH_WS_URL || 'ws://127.0.0.1:8000/ws/transcribe'
      const socket = new WebSocket(`${wsUrl}?language=${language}`)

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

        // The user might have navigated away.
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

  const stop = useCallback(() => {
    if (status !== 'listening') return

    setStatus('processing')
    setIsTranslating(true)
    processorRef.current?.port.postMessage('flush')

    // Stop mic tracks slightly after requesting flush, and guarantee 'flush' reaches FastAPI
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
    status,
    detectedLanguage,
    isTranslating,
    error,
    start,
    stop,
  }
}
