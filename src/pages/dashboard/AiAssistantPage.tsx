import React from 'react'
import { motion } from 'framer-motion'
import { Check, Mic, ShieldCheck } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export function AiAssistantPage() {
  const {
    isVoiceRecording,
    voiceTranscript,
    activeVoiceIntent,
    setActiveVoiceIntent,
    handleVoiceTrigger,
    confirmVoiceDraft,
  } = useStore()

  return (
    <main className="p-8 max-w-3xl mx-auto space-y-6 w-full">
      <div className="text-center space-y-2 pb-2">
        <div className="liquid-glass inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium text-neutral-300">
          <span className="bg-white text-black px-2 py-0.5 rounded-full text-[10px] font-bold">Phase 2</span>
          <span>SRS Voice Assistant Specification</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-medium text-white tracking-tight">
          Saathi Multilingual Voice Assistant
        </h2>
        <p className="text-xs text-neutral-400 max-w-lg mx-auto">
          Spoken intelligence in Odia, Hindi, and English. Eliminates physical typing while protecting ledger integrity through explicit confirmation.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-8 text-center space-y-6">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-neutral-900 border border-white/10">
          <Mic size={36} className="text-white" />
        </div>

        <div>
          <h3 className="text-base font-semibold text-white">
            {isVoiceRecording ? 'Listening in Odia / Hindi / English...' : 'Speak or Select a Business Scenario'}
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            Click any sample command below to simulate realistic shopkeeper speech input
          </p>
        </div>

        {voiceTranscript && (
          <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/10 text-xs font-mono text-white max-w-lg mx-auto">
            "{voiceTranscript}"
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={() => handleVoiceTrigger('Aji electricity bill pain 1500 tanka kharcha hela', 'Odia')}
            className="px-4 py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors flex items-center gap-2 shadow-sm"
          >
            <Mic size={14} /> Odia: Electricity Bill (ଓଡ଼ିଆ)
          </button>
          <button
            onClick={() => handleVoiceTrigger('Ramesh ne 500 rupaye ka udhar liya', 'Hindi')}
            className="px-4 py-2.5 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/5 transition-colors flex items-center gap-2"
          >
            <Mic size={14} /> Hindi: Record Udhar (हिन्दी)
          </button>
          <button
            onClick={() => handleVoiceTrigger('What was today total sales revenue?', 'English')}
            className="px-4 py-2.5 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/5 transition-colors flex items-center gap-2"
          >
            <Mic size={14} /> English: Query Sales
          </button>
        </div>
      </div>

      {activeVoiceIntent && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-white/30 bg-neutral-950 p-6 space-y-4 shadow-2xl"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Structured Financial Draft
            </span>
            <span className="text-xs text-neutral-400 font-mono">
              Dialect: {activeVoiceIntent.language} · Intent: {activeVoiceIntent.intent}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-neutral-900 border border-white/10 text-xs font-mono space-y-2">
            <div>Transcript: <span className="text-white font-sans">"{activeVoiceIntent.text}"</span></div>
            {activeVoiceIntent.amount && <div>Amount: <span className="text-white font-bold">₹{activeVoiceIntent.amount}</span></div>}
            {activeVoiceIntent.category && <div>Category: <span className="text-white">{activeVoiceIntent.category}</span></div>}
            {activeVoiceIntent.customer && <div>Customer: <span className="text-white">{activeVoiceIntent.customer}</span></div>}
          </div>

          <div className="text-xs text-neutral-400 flex items-center gap-2">
            <ShieldCheck size={16} className="text-white flex-shrink-0" />
            <span>SRS Security Guarantee: No transaction is committed to books without explicit confirmation.</span>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-white/10">
            <button
              onClick={() => setActiveVoiceIntent(null)}
              className="px-4 py-2 rounded-xl border border-white/10 text-xs text-neutral-400 hover:text-white"
            >
              Discard Draft
            </button>
            <button
              onClick={confirmVoiceDraft}
              className="px-5 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-neutral-200 transition-colors flex items-center gap-1.5 shadow-md"
            >
              <Check size={14} /> Confirm & Save to Books
            </button>
          </div>
        </motion.div>
      )}
    </main>
  )
}

