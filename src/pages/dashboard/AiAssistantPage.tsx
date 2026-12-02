import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Check,
  Mic,
  ShieldCheck,
  Copy,
  Trash2,
  Languages,
  Square,
} from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import {
  useLiveTranscript,
  type SpeechLanguage,
} from '../../hooks/useLiveTranscript'

export function AiAssistantPage() {
  const {
    activeVoiceIntent,
    setActiveVoiceIntent,
    confirmVoiceDraft,
  } = useStore()

  const live = useLiveTranscript()
  const [language, setLanguage] = useState<SpeechLanguage>('auto')

  const isListening = live.status === 'listening'
  const isBusy = live.status === 'connecting' || live.status === 'processing'

  const handleCopy = async () => {
    if (!live.text.trim()) return
    await navigator.clipboard.writeText(live.text)
  }

  return (
    <main className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 w-full">
      {/* PAGE HEADING */}
      <div className="text-center space-y-3 pb-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-neutral-950 px-3 py-1 text-xs text-neutral-300">
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-black">
            Phase 2
          </span>
          <span>Live Multilingual Translation</span>
        </div>

        <h2 className="text-2xl md:text-3xl font-medium text-white tracking-tight">
          Saathi AI Voice Assistant
        </h2>

        <p className="text-sm text-neutral-400 max-w-lg mx-auto">
          Speak continuously in English, Hindi, or Odia.
          Saathi recognizes your speech and appends live English translation below.
        </p>
      </div>

      {/* VOICE ASSISTANT CARD */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-5 md:p-8 space-y-6">
        {/* MICROPHONE */}
        <div className="flex justify-center">
          <motion.button
            type="button"
            onClick={() => (isListening ? live.stop() : void live.start(language, live.engine))}
            disabled={isBusy}
            aria-label={isListening ? 'Stop Listening' : 'Start Listening'}
            animate={isListening ? { scale: [1, 1.08, 1] } : { scale: 1 }}
            transition={{
              duration: 1.5,
              repeat: isListening ? Infinity : 0,
            }}
            className={`flex h-24 w-24 items-center justify-center rounded-full border transition-colors cursor-pointer disabled:opacity-60 ${
              isListening
                ? 'border-red-500/40 bg-red-500/10'
                : 'border-white/10 bg-neutral-900 hover:border-white/30'
            }`}
          >
            <Mic
              size={36}
              className={isListening ? 'text-red-400' : 'text-white'}
            />
          </motion.button>
        </div>

        {/* STATUS */}
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold text-white">
            {isListening
              ? 'Listening continuously...'
              : isBusy
                ? 'Translating audio...'
                : 'Start Speaking'}
          </h3>

          <p className="text-xs text-neutral-400">
            Speak in English, Hindi, or Odia. Translated English text appends continuously without erasing earlier notes.
          </p>

          {isListening && (
            <p role="status" className="text-xs font-medium text-red-400">
              ● Microphone is active — click Stop Listening when finished
            </p>
          )}
        </div>

        {/* LANGUAGE & ENGINE SELECTORS */}
        <div className="flex flex-col items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <Languages size={16} />
            Spoken Language
          </label>

          <select
            value={language}
            disabled={isListening || isBusy}
            onChange={(event) =>
              setLanguage(event.target.value as SpeechLanguage)
            }
            className="w-full max-w-xs rounded-xl border border-white/20 bg-neutral-900 px-4 py-3 text-sm text-white outline-none"
          >
            <option value="auto">Auto Detect (English / Hindi)</option>
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="or">Odia (ଓଡ଼ିଆ)</option>
          </select>

          {live.supportsInstant && (
            <div className="inline-flex rounded-xl border border-white/10 bg-neutral-900 p-1 text-xs">
              <button
                type="button"
                disabled={isListening || isBusy}
                onClick={() => live.setEngine('instant')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  live.engine === 'instant'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Real-Time (EN · HI · OD)
              </button>
              <button
                type="button"
                disabled={isListening || isBusy}
                onClick={() => live.setEngine('whisper')}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  live.engine === 'whisper'
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Whisper Offline
              </button>
            </div>
          )}

          <p className="text-xs text-neutral-500">Output language: English</p>
        </div>

        {/* START / STOP */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => void live.start(language, live.engine)}
            disabled={isListening || isBusy}
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 disabled:opacity-50"
          >
            <Mic size={16} />
            Start Listening
          </button>

          <button
            type="button"
            onClick={live.stop}
            disabled={!isListening}
            className="flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5 disabled:opacity-40"
          >
            <Square size={14} />
            Stop Listening
          </button>
        </div>

        {/* BACKEND STATUS & LIVE INTERIM PREVIEW */}
        <div className="text-center text-xs text-neutral-500 space-y-1.5">
          <div>
            Status: {live.status}
            {live.detectedLanguage ? ` · Detected: ${live.detectedLanguage.toUpperCase()} → EN` : ''}
          </div>
          {live.interimText && (
            <div className="rounded-lg border border-white/10 bg-neutral-900/80 px-3 py-2 text-xs text-neutral-300 max-w-md mx-auto">
              Hearing: <span className="italic text-white">{live.interimText}</span>
            </div>
          )}
          {!live.interimText && live.lastHeardText && live.isTranslating && (
            <div className="text-amber-400">
              Translating "{live.lastHeardText}" → English...
            </div>
          )}
          {live.engine === 'whisper' && (live.isTranslating || isBusy) && (
            <div className="text-amber-400">
              Translating audio segment on CPU — please wait a few seconds...
            </div>
          )}
        </div>

        {live.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            {live.error}
          </div>
        )}

        {/* ENGLISH TRANSLATION */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-white">
              Live English Translation
            </h4>
            <span className="text-xs text-neutral-500">Editable text</span>
          </div>

          <textarea
            value={live.text}
            onChange={(event) => live.setText(event.target.value)}
            placeholder="Start speaking... Your English translation will appear here."
            rows={8}
            className="w-full resize-y rounded-xl border border-white/10 bg-neutral-900 p-4 text-sm leading-7 text-white outline-none placeholder:text-neutral-600 focus:border-white/30"
          />

          {/* TRANSCRIPT ACTIONS */}
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => live.setText('')}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-xs text-neutral-300 hover:text-white"
            >
              <Trash2 size={14} />
              Clear Text
            </button>

            <button
              type="button"
              onClick={() => void handleCopy()}
              disabled={!live.text.trim()}
              className="flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black disabled:opacity-50"
            >
              <Copy size={14} />
              Copy English Text
            </button>
          </div>
        </div>

        {/* SAFETY NOTE */}
        <div className="flex items-start gap-2 border-t border-white/10 pt-4 text-xs text-neutral-400">
          <ShieldCheck size={16} className="shrink-0" />
          <p>
            This feature converts speech into English text only.
            No business transaction is created automatically.
          </p>
        </div>
      </div>

      {/* EXISTING FINANCIAL DRAFT UI */}
      {activeVoiceIntent && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-white/30 bg-neutral-950 p-6 space-y-4 shadow-2xl"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Structured Financial Draft
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Dialect: {activeVoiceIntent.language}
              {' · '}
              Intent: {activeVoiceIntent.intent}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-neutral-900 p-4 text-xs font-mono space-y-2">
            <div>
              Transcript:{' '}
              <span className="font-sans text-white">
                "{activeVoiceIntent.text}"
              </span>
            </div>
            {activeVoiceIntent.amount && (
              <div>
                Amount:{' '}
                <span className="font-bold text-white">
                  ₹{activeVoiceIntent.amount}
                </span>
              </div>
            )}
            {activeVoiceIntent.category && (
              <div>
                Category:{' '}
                <span className="text-white">
                  {activeVoiceIntent.category}
                </span>
              </div>
            )}
            {activeVoiceIntent.customer && (
              <div>
                Customer:{' '}
                <span className="text-white">
                  {activeVoiceIntent.customer}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <ShieldCheck size={16} />
            <span>Review the draft before saving any financial transaction.</span>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setActiveVoiceIntent(null)}
              className="rounded-xl border border-white/10 px-4 py-2 text-xs text-neutral-400 hover:text-white"
            >
              Discard Draft
            </button>

            <button
              type="button"
              onClick={confirmVoiceDraft}
              className="flex items-center gap-1.5 rounded-xl bg-white px-5 py-2 text-xs font-bold text-black hover:bg-neutral-200"
            >
              <Check size={14} />
              Confirm & Save to Books
            </button>
          </div>
        </motion.div>
      )}
    </main>
  )
}
