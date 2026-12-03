import React from 'react'
import { MessageSquare, Wallet } from 'lucide-react'
import { formatINR, useStore } from '../../context/StoreContext'

export function SmartUdharPage() {
  const { customers, setRepaymentCustomer, setRepaymentAmount, showToast } = useStore()

  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-5 lg:space-y-6 max-w-7xl w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Wallet size={20} /> Smart Udhar Khata Ledger
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Track customer credit, record partial repayments, and dispatch polite WhatsApp reminders in English, Hindi, or Odia.
          </p>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-xs text-neutral-400">Total Customer Dues Outstanding</div>
          <div className="text-2xl sm:text-3xl font-bold text-white font-mono">
            {formatINR(customers.reduce((sum, c) => sum + c.totalDue, 0))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {customers.map((cust) => (
          <div
            key={cust.id}
            className="rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 flex flex-col justify-between space-y-4 hover:border-white/20 transition-all"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-sm font-semibold text-white">{cust.name}</div>
                  <div className="text-xs text-neutral-400">{cust.city}</div>
                  <div className="text-[11px] text-neutral-500 font-mono mt-0.5">{cust.phone}</div>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${
                    cust.riskLevel === 'high' ? 'bg-rose-500/15 text-rose-300' : 'bg-white/10 text-neutral-300'
                  }`}
                >
                  {cust.riskLevel.toUpperCase()} RISK
                </span>
              </div>

              <div className="mt-4 p-3.5 rounded-xl bg-neutral-900 border border-white/5 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-400">Total Due:</span>
                  <span className="font-bold text-white font-mono">{formatINR(cust.totalDue)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-neutral-500">
                  <span>Credit Limit:</span>
                  <span className="font-mono">{formatINR(cust.creditLimit)}</span>
                </div>
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="bg-white h-full rounded-full"
                    style={{ width: `${Math.min(100, (cust.totalDue / cust.creditLimit) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="text-[10px] text-neutral-500 mt-2 font-mono">
                Last payment: ₹{cust.lastPaymentAmount} on {cust.lastPaymentDate}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/5">
              <button
                onClick={() => {
                  setRepaymentCustomer(cust)
                  setRepaymentAmount(1000)
                }}
                className="w-full min-h-[42px] py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
              >
                Record Repayment
              </button>
              <button
                onClick={() => showToast(`WhatsApp payment reminder dispatched to ${cust.name}`)}
                className="w-full min-h-[42px] py-2 rounded-xl border border-white/10 text-neutral-300 hover:text-white text-xs font-medium hover:bg-white/5 transition-colors flex items-center justify-center gap-1.5"
              >
                <MessageSquare size={13} /> Send WhatsApp Reminder
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}

