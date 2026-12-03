import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  AlertTriangle,
  Mic,
  Plus,
  Wallet,
} from 'lucide-react'
import { formatINR, useStore } from '../../context/StoreContext'

export function OverviewPage() {
  const navigate = useNavigate()
  const {
    products,
    customers,
    invoices,
    activeVoiceIntent,
    setActiveVoiceIntent,
    handleVoiceTrigger,
    confirmVoiceDraft,
    handleRestock,
    setRepaymentCustomer,
    setRepaymentAmount,
    setViewingInvoice,
    showToast,
  } = useStore()

  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-5 lg:space-y-8 max-w-7xl w-full">
      {/* Header: Liquid Glass Pill + Instrument Serif Italic Title */}
      <div className="space-y-2 pb-2 border-b border-white/10">
        <div className="liquid-glass inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-neutral-300">
          <span className="bg-white text-black px-2 py-0.5 rounded-md text-[10px] font-bold">Live Pulse</span>
          <span>Say Hello to Saathi Retail OS v3.2</span>
        </div>
        <h2 className="text-2xl sm:text-3xl md:text-5xl font-medium tracking-tight text-white leading-tight">
          Your Retail Operations. <span className="font-serif italic font-normal text-neutral-300">One clear overview.</span>
        </h2>
        <p className="text-xs md:text-sm text-neutral-400 max-w-2xl">
          Automated sales reconciliation, customer udhar credit ledgers, inventory threshold monitoring, and multilingual voice accounting.
        </p>
      </div>

      {/* 4 Pure Black Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-3 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="font-medium">Gross Sales Today</span>
            <span className="inline-flex items-center gap-0.5 text-emerald-400 text-xs font-medium">
              <ArrowUpRight size={13} /> 14.2%
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-white font-sans">
            {formatINR(86420)}
          </div>
          <div className="text-[11px] text-neutral-500 pt-2 border-t border-white/5 flex justify-between font-mono">
            <span>Target: ₹1,00,000</span>
            <span className="text-neutral-300">86.4% achieved</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-3 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="font-medium">Estimated Net Profit</span>
            <span className="inline-flex items-center gap-0.5 text-emerald-400 text-xs font-medium">
              <ArrowUpRight size={13} /> 18.5%
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-white font-sans">
            {formatINR(32680)}
          </div>
          <div className="text-[11px] text-neutral-500 pt-2 border-t border-white/5 flex justify-between font-mono">
            <span>COGS: ₹53,740</span>
            <span className="text-emerald-400 font-medium">37.8% margin</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-3 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="font-medium">Customer Udhar Dues</span>
            <span className="inline-flex items-center gap-0.5 text-amber-400 text-xs font-medium">
              4 Due
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-white font-sans">
            {formatINR(18760)}
          </div>
          <div className="text-[11px] text-neutral-500 pt-2 border-t border-white/5 flex justify-between">
            <button onClick={() => navigate('/udhar')} className="text-amber-400 hover:underline">
              View customer ledgers →
            </button>
            <span className="font-mono">Avg 6 days</span>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-3 hover:border-white/20 transition-all">
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="font-medium">Inventory Tracked</span>
            <span className="inline-flex items-center gap-0.5 text-rose-400 text-xs font-medium">
              3 Low Stock
            </span>
          </div>
          <div className="text-3xl font-bold tracking-tight text-white font-sans">
            156 <span className="text-sm font-normal text-neutral-500">SKUs</span>
          </div>
          <div className="text-[11px] text-neutral-500 pt-2 border-t border-white/5 flex justify-between">
            <button onClick={() => navigate('/inventory')} className="text-rose-400 hover:underline">
              Restock alerts →
            </button>
            <span className="text-neutral-300 font-mono">100% in sync</span>
          </div>
        </div>
      </div>

      {/* Row 2: Sales Rhythm Chart + Saathi Multilingual Voice AI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">Daily Counter Sales Rhythm</h3>
                <p className="text-xs text-neutral-400">Hourly store revenue volume · Keshav General Store</p>
              </div>
              <div className="flex items-center gap-3 text-xs text-neutral-400 font-mono">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-white" /> Today's Flow</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-neutral-600" /> Target</span>
              </div>
            </div>

            <div className="relative h-44 sm:h-56 w-full mt-4">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="cleanFillGraph" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[40, 90, 140, 190].map((y) => (
                  <line key={y} x1="0" y1={y} x2="700" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                ))}
                <path
                  d="M 0,170 Q 120,150 220,130 T 420,70 T 580,30 L 700,50 L 700,200 L 0,200 Z"
                  fill="url(#cleanFillGraph)"
                />
                <path
                  d="M 0,170 Q 120,150 220,130 T 420,70 T 580,30 L 700,50"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                />
                <circle cx="220" cy="130" r="4.5" fill="#000000" stroke="#ffffff" strokeWidth="2.5" />
                <circle cx="420" cy="70" r="4.5" fill="#000000" stroke="#ffffff" strokeWidth="2.5" />
                <circle cx="580" cy="30" r="5" fill="#000000" stroke="#ffffff" strokeWidth="2.5" />
              </svg>
            </div>

            <div className="grid grid-cols-3 sm:flex sm:justify-between gap-y-1.5 text-[10px] sm:text-[11px] text-neutral-500 pt-3 border-t border-white/5 font-mono">
              <span>8 AM (₹4.2k)</span>
              <span>11 AM (₹14.8k)</span>
              <span>2 PM (₹9.6k)</span>
              <span>5 PM (₹22.4k)</span>
              <span>8 PM (₹31.2k)</span>
              <span>10 PM (₹4.2k)</span>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-neutral-400">
            <span>Peak trading window: <b>6:30 PM - 8:30 PM</b></span>
            <span className="text-white font-medium">Evening sales accounted for 42% of volume</span>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Mic size={16} className="text-white" />
                <h3 className="text-sm font-semibold text-white">Saathi Voice AI</h3>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-neutral-300 font-mono">
                EN · Hindi · Odia
              </span>
            </div>

            <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
              Spoken store accounting with strict confirmation before saving to financial books.
            </p>

            <div className="space-y-2 mt-4">
              <button
                onClick={() => handleVoiceTrigger('What was today total sales revenue?', 'English')}
                className="w-full text-left p-2.5 rounded-xl border border-white/10 bg-neutral-900 hover:border-white/30 text-xs text-neutral-300 hover:text-white transition-all flex items-center justify-between group"
              >
                <span className="truncate">"What was today total sales revenue?" (EN)</span>
                <ArrowRight size={13} className="text-neutral-500 group-hover:text-white" />
              </button>
              <button
                onClick={() => handleVoiceTrigger('Ramesh ne 500 rupaye ka udhar liya', 'Hindi')}
                className="w-full text-left p-2.5 rounded-xl border border-white/10 bg-neutral-900 hover:border-white/30 text-xs text-neutral-300 hover:text-white transition-all flex items-center justify-between group"
              >
                <span className="truncate">"Ramesh ne 500 rupaye ka udhar liya" (हिन्दी)</span>
                <ArrowRight size={13} className="text-neutral-500 group-hover:text-white" />
              </button>
              <button
                onClick={() => handleVoiceTrigger('Aji electricity bill pain 1500 tanka kharcha hela', 'Odia')}
                className="w-full text-left p-2.5 rounded-xl border border-white/10 bg-neutral-900 hover:border-white/30 text-xs text-neutral-300 hover:text-white transition-all flex items-center justify-between group"
              >
                <span className="truncate">"Aji electricity bill pain 1500 tanka kharcha hela" (ଓଡ଼ିଆ)</span>
                <ArrowRight size={13} className="text-neutral-500 group-hover:text-white" />
              </button>
            </div>

            {activeVoiceIntent && (
              <div className="mt-3 p-3.5 rounded-xl border border-white/20 bg-neutral-900 space-y-2">
                <div className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                  Structured Draft Created
                </div>
                <div className="text-xs text-white">
                  {activeVoiceIntent.intent === 'CREATE_EXPENSE'
                    ? `Record Expense: ₹${activeVoiceIntent.amount} for ${activeVoiceIntent.category}`
                    : `Record Udhar: ₹${activeVoiceIntent.amount} for ${activeVoiceIntent.customer}`}
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={confirmVoiceDraft}
                    className="flex-1 py-1.5 rounded-lg bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
                  >
                    Confirm Entry
                  </button>
                  <button
                    onClick={() => setActiveVoiceIntent(null)}
                    className="px-3 py-1.5 rounded-lg border border-white/10 text-neutral-400 text-xs hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/ai-assistant')}
            className="w-full py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-white hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
          >
            <Mic size={14} />
            <span>Open Full Voice AI Terminal</span>
          </button>
        </div>
      </div>

      {/* Row 3: Smart Udhar Khata Spotlight & Critical Stock Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Wallet size={16} /> Smart Udhar Khata Ledger
              </h3>
              <p className="text-xs text-neutral-400">Total Outstanding: <b className="text-white font-mono">{formatINR(18760)}</b></p>
            </div>
            <button
              onClick={() => navigate('/udhar')}
              className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 shrink-0 py-1"
            >
              <span>View all</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="divide-y divide-white/5">
            {customers.slice(0, 3).map((cust) => (
              <div key={cust.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center justify-between sm:block">
                  <div>
                    <div className="text-xs font-semibold text-white">{cust.name}</div>
                    <div className="text-[10px] text-neutral-500 font-mono">
                      {cust.phone} · Overdue {cust.overdueDays} days
                    </div>
                  </div>
                  <div className="text-right sm:hidden">
                    <div className="text-xs font-bold font-mono text-white">{formatINR(cust.totalDue)}</div>
                    <div className="text-[10px] text-neutral-500 font-mono">Limit: {formatINR(cust.creditLimit)}</div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 sm:gap-3">
                  <div className="hidden sm:block text-right">
                    <div className="text-xs font-bold font-mono text-white">{formatINR(cust.totalDue)}</div>
                    <div className="text-[10px] text-neutral-500 font-mono">Limit: {formatINR(cust.creditLimit)}</div>
                  </div>
                  <button
                    onClick={() => {
                      setRepaymentCustomer(cust)
                      setRepaymentAmount(1000)
                    }}
                    className="flex-1 sm:flex-none min-h-[38px] sm:min-h-0 sm:h-7 px-3 sm:px-2.5 rounded-lg border border-white/10 hover:bg-white hover:text-black text-[11px] font-medium text-neutral-300 transition-colors"
                  >
                    Repay
                  </button>
                  <button
                    onClick={() => showToast(`WhatsApp payment reminder dispatched to ${cust.name}`)}
                    className="flex-1 sm:flex-none min-h-[38px] sm:min-h-0 sm:h-7 px-3 sm:px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[11px] font-medium transition-colors"
                    title="Send polite WhatsApp payment reminder"
                  >
                    WhatsApp
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <AlertTriangle size={16} className="text-rose-400" />
                <span>Low Stock Threshold Alerts</span>
              </h3>
              <p className="text-xs text-neutral-400">Products requiring distributor replenishment</p>
            </div>
            <button
              onClick={() => navigate('/inventory')}
              className="text-xs text-neutral-400 hover:text-white flex items-center gap-1 shrink-0 py-1"
            >
              <span>Stockroom</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="space-y-2.5">
            {products.filter((p) => p.stock <= p.minStock).map((prod) => (
              <div key={prod.id} className="p-3 rounded-xl border border-white/5 bg-neutral-900 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-white truncate">{prod.name}</div>
                  <div className="text-[11px] text-rose-400 font-mono">
                    Remaining: {prod.stock} {prod.unit} · Min: {prod.minStock}
                  </div>
                </div>
                <button
                  onClick={() => handleRestock(prod.id, 10)}
                  className="shrink-0 min-h-[38px] sm:min-h-0 sm:h-8 px-3 rounded-lg bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
                >
                  +10 Units
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 4: Recent Counter Invoices (Cards on Mobile, Table on Desktop) */}
      <div className="rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h3 className="text-base font-semibold text-white">Recent POS Store Invoices</h3>
            <p className="text-xs text-neutral-400">Real-time counter transactions synchronized across devices</p>
          </div>
          <button
            onClick={() => navigate('/billing/new')}
            className="min-h-[40px] sm:min-h-0 sm:h-8 px-3.5 rounded-xl sm:rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus size={13} /> New Invoice
          </button>
        </div>

        {/* Mobile Invoice Cards */}
        <div className="md:hidden space-y-2.5">
          {invoices.map((inv) => (
            <div key={inv.id} className="p-3.5 rounded-xl border border-white/10 bg-neutral-900/70 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-white">{inv.number}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        inv.mode === 'Udhar'
                          ? 'bg-amber-500/15 text-amber-300'
                          : inv.mode === 'UPI'
                          ? 'bg-blue-500/15 text-blue-300'
                          : 'bg-white/10 text-neutral-300'
                      }`}
                    >
                      {inv.mode}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-neutral-200 mt-0.5">{inv.customerName}</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-bold text-white">{formatINR(inv.total)}</div>
                  <div className="text-[10px] text-neutral-500">{inv.itemsCount} items · {inv.time}</div>
                </div>
              </div>
              <button
                onClick={() => setViewingInvoice(inv)}
                className="w-full min-h-[38px] rounded-lg border border-white/15 bg-black/40 text-xs font-medium text-neutral-200 hover:bg-white/10 transition-colors"
              >
                View Bill
              </button>
            </div>
          ))}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider border-b border-white/10">
              <tr>
                <th className="py-2.5 px-3">Invoice #</th>
                <th className="py-2.5 px-3">Customer</th>
                <th className="py-2.5 px-3">Items Count</th>
                <th className="py-2.5 px-3">Payment Mode</th>
                <th className="py-2.5 px-3">Total Amount</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3 text-right">Receipt Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 px-3 font-mono font-semibold text-white">{inv.number}</td>
                  <td className="py-3 px-3 font-medium text-white">{inv.customerName}</td>
                  <td className="py-3 px-3 font-mono text-neutral-400">{inv.itemsCount} items</td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        inv.mode === 'Udhar'
                          ? 'bg-amber-500/15 text-amber-300'
                          : inv.mode === 'UPI'
                          ? 'bg-blue-500/15 text-blue-300'
                          : 'bg-white/10 text-neutral-300'
                      }`}
                    >
                      {inv.mode}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-white">{formatINR(inv.total)}</td>
                  <td className="py-3 px-3 text-neutral-400">{inv.time}</td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => setViewingInvoice(inv)}
                      className="px-2.5 py-1 rounded-lg border border-white/10 hover:bg-white/10 text-xs text-neutral-300 hover:text-white transition-colors"
                    >
                      View Bill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}

