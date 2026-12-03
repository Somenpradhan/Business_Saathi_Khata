import React, { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Receipt,
  Wallet,
  Package,
  Mic,
  Layers,
  ShieldCheck,
  Plus,
  Search,
  Languages,
  HelpCircle,
  ExternalLink,
  X,
  Printer,
  Share2,
  Menu,
} from 'lucide-react'
import { formatINR, useStore } from '../context/StoreContext'

const NAV_ITEMS = [
  { id: 'dashboard', path: '/dashboard', label: 'Overview', shortLabel: 'Home', title: 'Dashboard Overview', icon: BarChart3 },
  { id: 'billing', path: '/billing/new', matches: ['/billing', '/billing/new'], label: 'Billing POS', shortLabel: 'Billing', title: 'Billing POS Desk', icon: Receipt, badge: 'Fast' },
  { id: 'voice', path: '/ai-assistant', matches: ['/ai-assistant', '/assistant'], label: 'Saathi Voice AI', shortLabel: 'Voice AI', title: 'Saathi Voice AI Assistant', icon: Mic, badge: 'EN/Hi/Od' },
  { id: 'udhar', path: '/udhar', label: 'Smart Udhar', shortLabel: 'Udhar', title: 'Smart Udhar Ledger', icon: Wallet, badge: '4 Due' },
  { id: 'inventory', path: '/inventory', matches: ['/inventory', '/products'], label: 'Inventory', shortLabel: 'Stock', title: 'Inventory & Stockroom', icon: Package, badge: '3 Low' },
  { id: 'reports', path: '/reports', label: 'Reports & P&L', shortLabel: 'Reports', title: 'Reports & P&L', icon: Layers },
  { id: 'admin', path: '/admin/dashboard', matches: ['/admin', '/admin/dashboard'], label: 'Super Admin', shortLabel: 'Admin', title: 'Super Admin Panel', icon: ShieldCheck },
]

const MOBILE_TAB_IDS = ['dashboard', 'billing', 'voice', 'udhar', 'inventory']

export function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const {
    dateRange,
    setDateRange,
    lang,
    setLang,
    searchQuery,
    setSearchQuery,
    toastMessage,
    showToast,
    viewingInvoice,
    setViewingInvoice,
    repaymentCustomer,
    setRepaymentCustomer,
    repaymentAmount,
    setRepaymentAmount,
    confirmRepayment,
  } = useStore()

  const activeNav = NAV_ITEMS.find(
    (item) =>
      location.pathname === item.path ||
      (item.matches && item.matches.includes(location.pathname))
  ) || NAV_ITEMS[0]

  const mobileTabs = MOBILE_TAB_IDS.map((id) => NAV_ITEMS.find((item) => item.id === id)!).filter(Boolean)

  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname])

  const renderSidebarBody = (onClose?: () => void) => (
    <>
      <div>
        {/* Brand Lockup */}
        <div className="h-16 flex items-center justify-between px-6 gap-3 border-b border-white/10">
          <button
            onClick={() => {
              onClose?.()
              navigate('/')
            }}
            className="flex items-center gap-3 text-left focus:outline-none group"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black font-bold text-sm tracking-tighter">
              S
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-white flex items-center gap-1">
                briskode<span className="text-neutral-400 font-normal">saathi</span>
              </span>
              <span className="text-[10px] text-neutral-500 font-mono">Retail OS</span>
            </div>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Route Navigation Links */}
        <div className="px-3 py-4 space-y-1">
          <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-widest px-3.5 mb-2 font-mono">
            Workspace
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeNav.id === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  navigate(item.path)
                  onClose?.()
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 lg:py-2.5 rounded-xl text-sm lg:text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-white text-black font-semibold shadow-sm'
                    : 'text-neutral-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={17} className={isActive ? 'text-black' : 'text-neutral-400'} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${
                      isActive ? 'bg-black/15 text-black' : 'bg-white/10 text-neutral-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}

          <div className="pt-4 mt-4 border-t border-white/10">
            <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-widest px-3.5 mb-2 font-mono">
              Store Settings
            </div>
            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : lang === 'hi' ? 'or' : 'en')}
              className="w-full flex items-center justify-between px-3.5 py-2.5 lg:py-2 rounded-xl text-sm lg:text-xs text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Languages size={16} />
                <span>Language</span>
              </div>
              <span className="text-[11px] font-mono text-white font-semibold">
                {lang === 'en' ? 'EN' : lang === 'hi' ? 'हिन्दी' : 'ଓଡ଼ିଆ'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar Footer: Store Lockup */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="rounded-xl bg-neutral-950 border border-white/10 p-3 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white truncate">Keshav General Store</span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          </div>
          <div className="text-[10px] text-neutral-400">Balasore, Odisha · GSTIN Active</div>
          <div className="text-[9px] text-neutral-500 font-mono">MongoDB Ready · Tenant-Secure</div>
        </div>

        <div className="flex items-center justify-between px-1 text-xs text-neutral-400">
          <button
            onClick={() => {
              showToast('Opening merchant support')
              onClose?.()
            }}
            className="flex items-center gap-1.5 py-1 hover:text-white transition-colors"
          >
            <HelpCircle size={14} />
            <span>Help & Docs</span>
          </button>
          <button
            onClick={() => {
              onClose?.()
              navigate('/')
            }}
            className="flex items-center gap-1 py-1 hover:text-white transition-colors"
            title="View Public Landing Page"
          >
            <span>Public Site</span>
            <ExternalLink size={12} />
          </button>
        </div>
      </div>
    </>
  )

  return (
    <div className="min-h-[100dvh] bg-black text-white font-sans antialiased selection:bg-white selection:text-black flex">
      {/* ========================================================================= */}
      {/* 1. DESKTOP LEFT SIDEBAR: PURE BLACK LUXURY ARCHITECTURE                   */}
      {/* ========================================================================= */}
      <aside className="hidden lg:flex w-64 flex-shrink-0 bg-black border-r border-white/10 flex-col justify-between z-30 min-h-screen sticky top-0 h-screen overflow-y-auto">
        {renderSidebarBody()}
      </aside>

      {/* ========================================================================= */}
      {/* MOBILE SLIDE-OUT NAVIGATION DRAWER                                        */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="relative z-10 w-[82vw] max-w-[300px] bg-black border-r border-white/15 flex flex-col justify-between h-full overflow-y-auto pb-[env(safe-area-inset-bottom)]"
            >
              {renderSidebarBody(() => setMobileNavOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* 2. MAIN ROUTE CONTENT SHELL                                               */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 bg-black pb-24 lg:pb-0">
        <header className="bg-black/90 backdrop-blur-md border-b border-white/10 sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
          <div className="h-14 lg:h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open menu"
                className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-neutral-950 text-white active:scale-95 transition-transform"
              >
                <Menu size={18} />
              </button>

              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                  {activeNav.title}
                </h1>
                <span className="hidden sm:inline text-xs text-neutral-500 font-serif italic">
                  Keshav General Store
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div className="relative hidden md:block">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Search products, invoices, udhar... ⌘K"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 w-56 lg:w-64 rounded-lg bg-neutral-900 border border-white/10 pl-8 pr-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
                />
              </div>

              <button
                type="button"
                onClick={() => setMobileSearchOpen((v) => !v)}
                aria-label="Toggle search"
                className={`md:hidden flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                  mobileSearchOpen || searchQuery
                    ? 'border-white/40 bg-white/10 text-white'
                    : 'border-white/10 bg-neutral-900 text-neutral-300'
                }`}
              >
                <Search size={15} />
              </button>

              <div className="hidden sm:flex rounded-lg border border-white/10 bg-neutral-900 p-0.5 text-xs text-neutral-300">
                {(['Today', 'Week', 'Month'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setDateRange(r)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      dateRange === r ? 'bg-white text-black font-semibold' : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <button
                onClick={() => navigate('/billing/new')}
                className="flex items-center gap-1.5 h-9 lg:h-8 px-3 rounded-xl lg:rounded-lg bg-white text-black text-xs font-semibold hover:bg-neutral-200 active:scale-95 transition-all shadow-sm"
              >
                <Plus size={14} />
                <span className="hidden sm:inline">New Bill</span>
                <span className="sm:hidden">Bill</span>
              </button>

              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 text-white font-bold text-xs">
                  PK
                </div>
                <span className="hidden lg:inline text-xs font-medium text-neutral-300">Priya K.</span>
              </div>
            </div>
          </div>

          {/* Mobile Date Range + Expandable Search Bar */}
          <div className="sm:hidden px-3 pb-2.5 flex items-center justify-between gap-2 border-t border-white/5 pt-2">
            <span className="text-[11px] text-neutral-400 font-serif italic truncate">
              Keshav General Store
            </span>
            <div className="flex rounded-lg border border-white/10 bg-neutral-900 p-0.5 text-[11px]">
              {(['Today', 'Week', 'Month'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setDateRange(r)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    dateRange === r ? 'bg-white text-black font-semibold' : 'text-neutral-400'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence>
            {mobileSearchOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden px-3 pb-3 border-t border-white/5 pt-2"
              >
                <div className="relative">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Search products, invoices, udhar..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 rounded-xl bg-neutral-900 border border-white/15 pl-10 pr-9 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 p-1"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Individual Route Content */}
        <Outlet />
      </div>

      {/* ========================================================================= */}
      {/* MOBILE FIXED BOTTOM APP NAVIGATION BAR                                    */}
      {/* ========================================================================= */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-black/95 backdrop-blur-xl border-t border-white/10 px-1.5 pt-1.5 pb-[calc(0.45rem+env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 gap-1 max-w-lg mx-auto">
          {mobileTabs.map((item) => {
            const Icon = item.icon
            const isActive = activeNav.id === item.id
            const isVoice = item.id === 'voice'
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-all active:scale-95 ${
                  isActive
                    ? isVoice
                      ? 'bg-white text-black font-semibold shadow-md'
                      : 'text-white bg-white/10 font-semibold'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Icon size={18} className={isActive && isVoice ? 'text-black' : ''} />
                <span className="text-[10px] leading-tight tracking-tight">{item.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* ========================================================================= */}
      {/* INVOICE PREVIEW MODAL (Mobile Bottom Sheet -> Desktop Dialog)             */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {viewingInvoice && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-neutral-950 border border-white/20 p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl text-white space-y-4 max-h-[90dvh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-base font-bold text-white">Invoice {viewingInvoice.number}</h3>
                  <p className="text-xs text-neutral-400">Keshav General Store · Balasore</p>
                </div>
                <button
                  onClick={() => setViewingInvoice(null)}
                  aria-label="Close invoice"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Customer:</span>
                  <span className="text-white font-medium">{viewingInvoice.customerName}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Payment Mode:</span>
                  <span className="text-white font-mono">{viewingInvoice.mode}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Timestamp:</span>
                  <span className="text-white">{viewingInvoice.time}</span>
                </div>
              </div>

              <div className="divide-y divide-white/5 py-2 border-y border-white/10 max-h-48 overflow-y-auto">
                {viewingInvoice.items?.map((item, idx) => (
                  <div key={idx} className="py-1.5 flex justify-between text-xs">
                    <span className="text-neutral-300">{item.product.name} × {item.quantity}</span>
                    <span className="font-mono text-white">₹{item.product.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-xs text-neutral-400">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="text-white font-mono">₹{viewingInvoice.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST:</span>
                  <span className="text-white font-mono">₹{viewingInvoice.gst}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                  <span>Grand Total:</span>
                  <span className="font-mono">₹{viewingInvoice.total}</span>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => window.print()}
                  className="flex-1 min-h-[44px] py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Printer size={14} /> Print Invoice
                </button>
                <button
                  onClick={() => {
                    showToast('WhatsApp digital bill dispatched!')
                    setViewingInvoice(null)
                  }}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/5 flex items-center justify-center gap-1.5"
                >
                  <Share2 size={14} /> WhatsApp
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* REPAYMENT MODAL (Mobile Bottom Sheet -> Desktop Dialog)                   */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {repaymentCustomer && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-neutral-950 border border-white/20 p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl text-white space-y-4 max-h-[90dvh] overflow-y-auto"
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <h3 className="text-base font-bold text-white">Record Udhar Repayment</h3>
                <button
                  onClick={() => setRepaymentCustomer(null)}
                  aria-label="Close repayment modal"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-neutral-400 hover:text-white hover:bg-white/5"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/5 space-y-1 text-xs">
                <div>Customer: <b className="text-white">{repaymentCustomer.name}</b></div>
                <div>Current Balance Due: <b className="text-white font-mono">{formatINR(repaymentCustomer.totalDue)}</b></div>
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1.5">Repayment Amount (₹)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={repaymentAmount}
                  onChange={(e) => setRepaymentAmount(Number(e.target.value))}
                  className="w-full h-12 rounded-xl bg-neutral-900 border border-white/10 px-3.5 text-white font-mono font-bold focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-white/10">
                <button
                  onClick={() => setRepaymentCustomer(null)}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl border border-white/10 text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRepayment}
                  className="flex-1 sm:flex-none min-h-[44px] px-5 py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 shadow-sm"
                >
                  Confirm Repayment
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* TOAST NOTIFICATION                                                        */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="fixed bottom-20 left-4 right-4 sm:right-auto sm:left-6 lg:bottom-6 z-50 flex items-center gap-2.5 rounded-xl bg-neutral-900 border border-white/20 px-4 py-3 text-xs text-white shadow-2xl"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-white animate-pulse" />
            <span className="truncate">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
