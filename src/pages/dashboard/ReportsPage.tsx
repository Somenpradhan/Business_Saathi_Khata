import React from 'react'
import { Download } from 'lucide-react'
import { formatINR, useStore } from '../../context/StoreContext'

export function ReportsPage() {
  const { showToast } = useStore()

  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-5 lg:space-y-6 max-w-7xl w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white">Business Health & P&L Estimates</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Automated accounting synthesis from sales receipts, vendor invoices, and expenses.
          </p>
        </div>
        <button
          onClick={() => showToast('Exported P&L financial statement (Excel format)')}
          className="min-h-[42px] sm:min-h-0 sm:h-8 px-4 rounded-xl sm:rounded-full border border-white/10 text-xs font-semibold text-white hover:bg-white/5 flex items-center justify-center gap-1.5"
        >
          <Download size={13} /> Export P&L Report
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-2">
          <div className="text-xs text-neutral-400">Total Billed Sales (Gross)</div>
          <div className="text-3xl font-bold text-white font-mono">{formatINR(86420)}</div>
          <div className="text-[11px] text-neutral-500">Includes cash, UPI, and billed credit</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-2">
          <div className="text-xs text-neutral-400">Cost of Goods Sold (COGS)</div>
          <div className="text-3xl font-bold text-white font-mono">{formatINR(53740)}</div>
          <div className="text-[11px] text-neutral-500">Based on supplier purchase price</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-2">
          <div className="text-xs text-neutral-400">Estimated Net Operating Margin</div>
          <div className="text-3xl font-bold text-emerald-400 font-mono">{formatINR(32680)}</div>
          <div className="text-[11px] text-neutral-500">37.8% profit margin after deductions</div>
        </div>
      </div>
    </main>
  )
}

