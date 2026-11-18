import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { AdminScreen, LoginScreen, SetupBusinessScreen, VerifyOtpScreen } from './AccessScreens'
import { parseDemoRequest, validateDraft } from './demoAi'
import type { DemoCard, DemoParseResult, DraftPayload, SupportedLanguage } from './demoAi'
import LandingPage from './LandingPage'
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  Box,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  CreditCard,
  FileText,
  Home,
  IndianRupee,
  Landmark,
  Languages,
  Menu,
  Mic,
  MoreHorizontal,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Receipt,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  UserRound,
  Users,
  Volume2,
  Wallet,
  X,
} from 'lucide-react'

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  badge?: string
}

type Transaction = {
  id: string
  name: string
  note: string
  amount: number
  kind: 'income' | 'expense'
  icon: 'sale' | 'expense' | 'purchase'
  time: string
}

const navigation: NavItem[] = [
  { label: 'Overview', to: '/dashboard', icon: Home },
  { label: 'Products', to: '/products', icon: Box },
  { label: 'Inventory', to: '/inventory', icon: Package, badge: '3' },
  { label: 'Billing', to: '/billing/new', icon: Receipt },
  { label: 'Invoices', to: '/invoices', icon: FileText },
  { label: 'Udhar & dues', to: '/udhar', icon: Wallet, badge: '12' },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Suppliers', to: '/suppliers', icon: Truck },
  { label: 'Purchases', to: '/purchases', icon: ShoppingCart },
  { label: 'Expenses', to: '/expenses', icon: CircleDollarSign },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
]

const secondaryNavigation: NavItem[] = [
  { label: 'Staff', to: '/staff', icon: UserRound },
  { label: 'Settings', to: '/settings', icon: Settings },
  { label: 'Plan & billing', to: '/subscription', icon: CreditCard },
]

const initialTransactions: Transaction[] = [
  {
    id: 'sale-1',
    name: 'Walk-in sale',
    note: 'Invoice #INV-0421 · UPI',
    amount: 3280,
    kind: 'income',
    icon: 'sale',
    time: '8 min ago',
  },
  {
    id: 'purchase-1',
    name: 'Nandini Traders',
    note: 'Stock purchase · 18 items',
    amount: 8240,
    kind: 'expense',
    icon: 'purchase',
    time: '1 hr ago',
  },
  {
    id: 'sale-2',
    name: 'Meera Boutique',
    note: 'Invoice #INV-0419 · Cash',
    amount: 1650,
    kind: 'income',
    icon: 'sale',
    time: '2 hrs ago',
  },
  {
    id: 'expense-1',
    name: 'Shop supplies',
    note: 'Operations · Cash',
    amount: 860,
    kind: 'expense',
    icon: 'expense',
    time: '3 hrs ago',
  },
]

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

const compactMoney = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount)

const pathTitles: Record<string, { eyebrow: string; title: string; description: string; action: string }> = {
  '/products': {
    eyebrow: 'Catalog',
    title: 'Your product library',
    description: 'Keep the items your customers love accurate, priced, and ready to bill.',
    action: 'Add product',
  },
  '/inventory': {
    eyebrow: 'Operations',
    title: 'Inventory that keeps pace',
    description: 'See what is moving, what needs attention, and where stock is tied up.',
    action: 'Add stock',
  },
  '/billing/new': {
    eyebrow: 'Sales desk',
    title: 'Create a new bill',
    description: 'Build a clean invoice in a few taps. Every sale updates your books automatically.',
    action: 'New invoice',
  },
  '/invoices': {
    eyebrow: 'Sales desk',
    title: 'Invoices & receipts',
    description: 'Every sale, payment link, and follow-up in one orderly ledger.',
    action: 'Create invoice',
  },
  '/udhar': {
    eyebrow: 'Relationship ledger',
    title: 'Customer dues, clearly',
    description: 'Keep every promise visible while protecting customer relationships.',
    action: 'Record Udhar',
  },
  '/customers': {
    eyebrow: 'Relationship ledger',
    title: 'Customer directory',
    description: 'A practical view of loyal buyers, recent activity, and outstanding dues.',
    action: 'Add customer',
  },
  '/suppliers': {
    eyebrow: 'Purchasing',
    title: 'Supplier relationships',
    description: 'Know who supplies what, when payments are due, and where to follow up.',
    action: 'Add supplier',
  },
  '/purchases': {
    eyebrow: 'Purchasing',
    title: 'Purchases that reconcile',
    description: 'Turn receiving stock into clean records without losing the supplier context.',
    action: 'New purchase',
  },
  '/expenses': {
    eyebrow: 'Business health',
    title: 'Expenses with context',
    description: 'See where money goes and keep day-to-day spend inside the right guardrails.',
    action: 'Add expense',
  },
  '/reports': {
    eyebrow: 'Business health',
    title: 'Reports that answer quickly',
    description: 'A clear read on revenue, profitability, customers, and stock performance.',
    action: 'Export report',
  },
  '/staff': {
    eyebrow: 'Team',
    title: 'Your shop, your team',
    description: 'Give the right people the right access without sharing the whole business.',
    action: 'Invite staff',
  },
  '/settings': {
    eyebrow: 'Workspace',
    title: 'Business settings',
    description: 'Business profile, taxes, document preferences, and account controls.',
    action: 'Save changes',
  },
  '/subscription': {
    eyebrow: 'Workspace',
    title: 'Plan & billing',
    description: 'Simple plans for growing shops. Your data stays yours at every stage.',
    action: 'Manage plan',
  },
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [expenseTotal, setExpenseTotal] = useState(18750)
  const [salesTotal, setSalesTotal] = useState(86420)
  const [dueTotal, setDueTotal] = useState(18760)
  const [transactions, setTransactions] = useState(initialTransactions)
  const [lastSavedDraft, setLastSavedDraft] = useState<DraftPayload | null>(null)

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 4400)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const isDashboard = location.pathname === '/dashboard'
  const isAssistant = location.pathname === '/ai-assistant' || location.pathname === '/assistant'
  const isAdmin = location.pathname.startsWith('/admin')
  const page = pathTitles[location.pathname]

  const handleDraftConfirm = (draft: DraftPayload) => {
    const confirmed = { ...draft, status: 'CONFIRMED' as const }
    if (lastSavedDraft?.id === confirmed.id && lastSavedDraft.status === 'CONFIRMED') return

    const isSale = confirmed.kind === 'sale'
    const isUdhar = confirmed.kind === 'udhar'
    if (confirmed.kind === 'expense') setExpenseTotal((current) => current + confirmed.amount)
    if (isSale) setSalesTotal((current) => current + confirmed.amount)
    if (isUdhar) setDueTotal((current) => current + confirmed.amount)

    setTransactions((current) => [
      {
        id: `${confirmed.id}-${Date.now()}`,
        name: confirmed.description,
        note: `${isUdhar ? `${confirmed.counterparty ?? 'Customer'} · Udhar` : confirmed.category} · Demo ${confirmed.source} draft confirmed locally`,
        amount: confirmed.amount,
        kind: isSale || isUdhar ? 'income' : 'expense',
        icon: isSale || isUdhar ? 'sale' : 'expense',
        time: 'Just now',
      },
      ...current,
    ])
    setLastSavedDraft(confirmed)
    setToast(`${money(confirmed.amount)} ${confirmed.kind === 'udhar' ? 'Udhar draft' : confirmed.kind} recorded locally in demo mode.`)
  }

  if (location.pathname === '/login') return <LoginScreen onNavigate={navigate} />
  if (location.pathname === '/verify-otp') return <VerifyOtpScreen onNavigate={navigate} />
  if (location.pathname === '/setup-business') return <SetupBusinessScreen onNavigate={navigate} />
  if (location.pathname === '/') return <LandingPage onNavigate={navigate} />

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={sidebarOpen}
        pathname={location.pathname}
        onClose={() => setSidebarOpen(false)}
        onNavigate={navigate}
        onToggle={() => setSidebarCollapsed((value) => !value)}
      />
      {sidebarOpen && <button aria-label="Close navigation" className="mobile-scrim" onClick={() => setSidebarOpen(false)} />}
      <div className={sidebarCollapsed ? 'workspace sidebar-is-collapsed' : 'workspace'}>
        <TopBar
          onMenu={() => setSidebarOpen(true)}
          onToggleSidebar={() => setSidebarCollapsed((value) => !value)}
          sidebarCollapsed={sidebarCollapsed}
          onAskSaathi={() => setAssistantOpen(true)}
        />
        <main id="main-content" className="main-content">
          {isDashboard ? (
            <Dashboard
              expenseTotal={expenseTotal}
              salesTotal={salesTotal}
              dueTotal={dueTotal}
              transactions={transactions}
              onAskSaathi={() => setAssistantOpen(true)}
              onNavigate={navigate}
              lastSavedDraft={lastSavedDraft}
            />
          ) : isAssistant ? (
            <AssistantWorkspace lastSavedDraft={lastSavedDraft} onAskSaathi={() => setAssistantOpen(true)} />
          ) : isAdmin ? (
            <AdminScreen onNavigate={navigate} />
          ) : (
            <ModulePage page={page ?? pathTitles['/reports']} onAskSaathi={() => setAssistantOpen(true)} onNavigate={navigate} />
          )}
        </main>
      </div>
      {assistantOpen && (
        <AssistantDialog
          onClose={() => setAssistantOpen(false)}
          onConfirm={handleDraftConfirm}
          confirmedDraft={lastSavedDraft}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <span className="toast-icon"><CheckCircle2 size={18} /></span>
          <span>{toast}</span>
          <button aria-label="Dismiss notification" onClick={() => setToast('')}><X size={16} /></button>
        </div>
      )}
    </div>
  )
}

type SidebarProps = {
  collapsed: boolean
  mobileOpen: boolean
  pathname: string
  onClose: () => void
  onNavigate: (to: string) => void
  onToggle: () => void
}

function Sidebar({ collapsed, mobileOpen, pathname, onClose, onNavigate, onToggle }: SidebarProps) {
  const items = [...navigation, { label: 'Saathi AI', to: '/ai-assistant', icon: Bot }]
  const navClick = (to: string) => {
    onNavigate(to)
    onClose()
  }
  const isActive = (to: string) => (to === '/dashboard' ? pathname === '/' || pathname === '/dashboard' : pathname.startsWith(to))

  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
      <div className="sidebar-top">
        <button className="brand-lockup" onClick={() => navClick('/dashboard')} aria-label="Briskode Business Saathi dashboard">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          {!collapsed && <span className="brand-name">briskode<span>saathi</span></span>}
        </button>
        <button className="icon-button sidebar-collapse" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggle}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <button className="icon-button mobile-close" aria-label="Close navigation" onClick={onClose}><X size={18} /></button>
      </div>

      <div className="shop-chip" title="Keshav General Store">
        <span className="shop-avatar"><Store size={16} /></span>
        {!collapsed && <span className="shop-name"><strong>Keshav General Store</strong><small>Balasore, Odisha</small></span>}
        {!collapsed && <ChevronDown size={15} className="shop-chevron" />}
      </div>

      <nav className="primary-nav" aria-label="Main navigation">
        <p className="nav-label">{collapsed ? '·' : 'WORKSPACE'}</p>
        {items.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.to}
              className={`nav-item ${isActive(item.to) ? 'is-active' : ''} ${item.to === '/ai-assistant' ? 'ai-nav-item' : ''}`}
              onClick={() => navClick(item.to)}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={18} strokeWidth={1.9} />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && item.badge && <em>{item.badge}</em>}
              {collapsed && item.badge && <i className="nav-dot" />}
            </button>
          )
        })}
      </nav>

      <nav className="secondary-nav" aria-label="Account navigation">
        <p className="nav-label">{collapsed ? '·' : 'ACCOUNT'}</p>
        {secondaryNavigation.map((item) => {
          const Icon = item.icon
          return (
            <button key={item.to} className={`nav-item ${isActive(item.to) ? 'is-active' : ''}`} onClick={() => navClick(item.to)} title={collapsed ? item.label : undefined}>
              <Icon size={18} strokeWidth={1.9} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="secure-note">
          <ShieldCheck size={17} />
          {!collapsed && <span><strong>Your data is protected</strong><small>Tenant-secure workspace</small></span>}
        </div>
        {!collapsed && <button className="help-link"><span>Need a hand?</span><CircleHelpMark /></button>}
      </div>
    </aside>
  )
}

function CircleHelpMark() {
  return <span className="help-mark">?</span>
}

type TopBarProps = {
  sidebarCollapsed: boolean
  onMenu: () => void
  onToggleSidebar: () => void
  onAskSaathi: () => void
}

function TopBar({ sidebarCollapsed, onMenu, onToggleSidebar, onAskSaathi }: TopBarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={21} /></button>
        <button className="icon-button desktop-toggle" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggleSidebar}>
          {sidebarCollapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
        <label className="global-search">
          <Search size={17} />
          <input aria-label="Search workspace" placeholder="Search invoices, people, products…" />
          <kbd>⌘ K</kbd>
        </label>
      </div>
      <div className="topbar-actions">
        <button className="language-button" title="Language">
          <Languages size={17} /><span>EN</span><ChevronDown size={14} />
        </button>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><b /></button>
        <div className="topbar-divider" />
        <button className="profile-switcher" aria-label="Open profile menu">
          <span className="profile-avatar">PK</span>
          <span className="profile-copy"><strong>Priya K.</strong><small>Owner</small></span>
          <ChevronDown size={15} />
        </button>
        <button className="topbar-ai-mobile" onClick={onAskSaathi}><Sparkles size={17} /> Ask Saathi</button>
      </div>
    </header>
  )
}

type DashboardProps = {
  expenseTotal: number
  salesTotal: number
  dueTotal: number
  transactions: Transaction[]
  onAskSaathi: () => void
  onNavigate: (to: string) => void
  lastSavedDraft: DraftPayload | null
}

function Dashboard({ expenseTotal, salesTotal, dueTotal, transactions, onAskSaathi, onNavigate, lastSavedDraft }: DashboardProps) {
  const [range, setRange] = useState<'Week' | 'Month'>('Week')
  return (
    <div className="dashboard-page page-enter">
      <section className="page-heading dashboard-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> Live business pulse</div>
          <h1>Good evening, Priya <span aria-hidden="true">✦</span></h1>
          <p>Tuesday, 17 November · Here’s the calm, clear picture of your shop.</p>
        </div>
        <div className="heading-actions">
          <button className="date-button"><CalendarDays size={17} /> 11–17 Nov <ChevronDown size={15} /></button>
          <button className="button button-secondary" onClick={() => onNavigate('/billing/new')}><Plus size={17} /> New bill</button>
          <button className="button button-primary saathi-button" onClick={onAskSaathi}><Sparkles size={17} /> Ask Saathi</button>
        </div>
      </section>

      <section className="kpi-grid" aria-label="Business overview">
        <KpiCard label="Total sales" value={money(salesTotal)} trend="12.8%" trendUp icon={ArrowUpRight} accent="blue" detail="demo fixture + confirmed drafts" />
        <KpiCard label="Purchases" value="₹34,250" trend="6.4%" trendUp={false} icon={ShoppingCart} accent="violet" detail="vs. last week" />
        <KpiCard label="Expenses" value={money(expenseTotal)} trend={lastSavedDraft?.kind === 'expense' ? 'updated' : '2.1%'} trendUp={false} icon={Receipt} accent="coral" detail={lastSavedDraft?.kind === 'expense' ? 'confirmed demo draft included' : 'vs. last week'} />
        <KpiCard label="Net profit" value="₹32,680" trend="18.2%" trendUp icon={Landmark} accent="green" detail="healthy margin" />
      </section>

      <section className="dashboard-main-grid">
        <SalesPanel range={range} setRange={setRange} />
        <TodayPanel transactions={transactions.slice(0, 3)} />
      </section>

      <section className="assistant-spotlight" aria-label="Saathi AI assistant">
        <div className="assistant-visual" aria-hidden="true">
          <span className="orbit orbit-one" /><span className="orbit orbit-two" /><span className="orbit orbit-three" />
          <div className="saathi-orb"><Bot size={31} /></div>
          <span className="voice-bar b1" /><span className="voice-bar b2" /><span className="voice-bar b3" /><span className="voice-bar b4" /><span className="voice-bar b5" />
        </div>
        <div className="assistant-spotlight-copy">
          <div className="eyebrow eyebrow-on-blue"><Sparkles size={13} /> Saathi AI · Demo mode</div>
          <h2>Ask your business.<br />It will answer in your language.</h2>
          <p>Speak or type a question. Saathi prepares a safe, editable draft before anything reaches your books.</p>
          <div className="assistant-prompts">
            <span>“Today’s sales?”</span><span>“Add ₹1,500 electricity expense”</span><span>“किसका उधार बाकी है?”</span>
          </div>
        </div>
        <div className="assistant-spotlight-action">
          <button className="listen-button" onClick={onAskSaathi}><Mic size={20} /><span>Talk to Saathi</span></button>
          <button className="text-link light-link" onClick={() => onNavigate('/ai-assistant')}>Open workspace <ArrowRight size={15} /></button>
        </div>
      </section>

      <section className="actionable-grid">
        <LowStockPanel onNavigate={onNavigate} />
        <DuesPanel onNavigate={onNavigate} dueTotal={dueTotal} />
        <CashflowPanel />
      </section>

      <section className="ledger-grid">
        <RecentTransactions transactions={transactions} onNavigate={onNavigate} />
        <CategoryPanel />
      </section>
    </div>
  )
}

function KpiCard({ label, value, trend, trendUp, icon: Icon, accent, detail }: { label: string; value: string; trend: string; trendUp: boolean; icon: LucideIcon; accent: string; detail: string }) {
  return (
    <article className={`kpi-card kpi-${accent}`}>
      <div className="kpi-top"><span>{label}</span><span className="kpi-icon"><Icon size={18} /></span></div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-meta"><span className={trendUp ? 'trend trend-up' : 'trend trend-down'}>{trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{trend}</span><small>{detail}</small></div>
    </article>
  )
}

function SalesPanel({ range, setRange }: { range: 'Week' | 'Month'; setRange: (range: 'Week' | 'Month') => void }) {
  const chartPoints = range === 'Week'
    ? '0,154 67,132 134,146 201,97 268,110 335,48 402,72 469,20 536,43 603,12 670,34'
    : '0,163 67,122 134,139 201,104 268,130 335,76 402,94 469,36 536,60 603,18 670,40'
  return (
    <article className="panel sales-panel">
      <div className="panel-header">
        <div><p className="panel-kicker">Revenue rhythm</p><h2>Sales overview</h2></div>
        <div className="segment-control" role="group" aria-label="Sales period">
          <button className={range === 'Week' ? 'is-selected' : ''} onClick={() => setRange('Week')}>Week</button>
          <button className={range === 'Month' ? 'is-selected' : ''} onClick={() => setRange('Month')}>Month</button>
        </div>
      </div>
      <div className="chart-summary"><strong>₹86,420</strong><span className="trend trend-up"><ArrowUpRight size={14} />12.8%</span><small>vs. previous period</small></div>
      <div className="chart-wrap" aria-label="Weekly sales trend chart">
        <svg viewBox="0 0 670 210" preserveAspectRatio="none" role="img" aria-label="Sales increased over the week">
          <defs><linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2563eb" stopOpacity=".19" /><stop offset="1" stopColor="#2563eb" stopOpacity="0" /></linearGradient></defs>
          {[42, 90, 138, 186].map((y) => <line key={y} x1="0" y1={y} x2="670" y2={y} className="chart-grid-line" />)}
          <polygon points={`${chartPoints} 670,210 0,210`} fill="url(#salesFill)" />
          <polyline points={chartPoints} fill="none" stroke="#2563eb" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
          <circle cx="536" cy={range === 'Week' ? 43 : 60} r="5" fill="#fff" stroke="#2563eb" strokeWidth="3" />
        </svg>
        <div className="chart-tooltip"><span>Sat, 15 Nov</span><strong>₹16,840</strong></div>
        <div className="chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
      </div>
      <div className="chart-caption"><span><i className="legend-dot sales-dot" /> Sales</span><span><i className="legend-dot target-dot" /> Target: ₹80,000</span><button>View report <ArrowRight size={14} /></button></div>
    </article>
  )
}

function TodayPanel({ transactions }: { transactions: Transaction[] }) {
  return (
    <article className="panel today-panel">
      <div className="panel-header"><div><p className="panel-kicker">Today at a glance</p><h2>Money moving now</h2></div><button className="icon-button subtle-icon" aria-label="More summary options"><MoreHorizontal size={19} /></button></div>
      <div className="today-balance"><span>Net in today</span><strong>₹8,460</strong><em>+ ₹1,920 since noon</em></div>
      <div className="mini-ledger">
        {transactions.map((transaction) => <MiniTransaction key={transaction.id} transaction={transaction} />)}
      </div>
      <button className="panel-footer-link">Open day book <ArrowRight size={15} /></button>
    </article>
  )
}

function MiniTransaction({ transaction }: { transaction: Transaction }) {
  const icons = { sale: <IndianRupee size={15} />, purchase: <ShoppingCart size={15} />, expense: <Receipt size={15} /> }
  return (
    <div className="mini-transaction">
      <span className={`transaction-icon ${transaction.icon}`}>{icons[transaction.icon]}</span>
      <div><strong>{transaction.name}</strong><small>{transaction.time}</small></div>
      <b className={transaction.kind === 'income' ? 'income' : 'expense'}>{transaction.kind === 'income' ? '+' : '−'}{money(transaction.amount)}</b>
    </div>
  )
}

function LowStockPanel({ onNavigate }: { onNavigate: (to: string) => void }) {
  const rows = [
    { item: 'Fortune Sunflower Oil 1L', stock: 4, minimum: 12, color: 'critical' },
    { item: 'Tata Salt 1 kg', stock: 7, minimum: 15, color: 'warning' },
    { item: 'Parle-G 800 g', stock: 10, minimum: 18, color: 'warning' },
  ]
  return (
    <article className="panel queue-panel low-stock-panel">
      <div className="panel-header"><div><p className="panel-kicker">Needs attention</p><h2>Low stock</h2></div><span className="count-pill danger-pill">3 items</span></div>
      <div className="queue-list">
        {rows.map((row) => <div className="stock-row" key={row.item}><span className={`stock-dot ${row.color}`} /><div><strong>{row.item}</strong><small>{row.stock} left · min. {row.minimum}</small></div><button onClick={() => onNavigate('/inventory')}>Restock</button></div>)}
      </div>
      <button className="panel-footer-link" onClick={() => onNavigate('/inventory')}>Manage inventory <ArrowRight size={15} /></button>
    </article>
  )
}

function DuesPanel({ onNavigate, dueTotal }: { onNavigate: (to: string) => void; dueTotal: number }) {
  return (
    <article className="panel queue-panel dues-panel">
      <div className="panel-header"><div><p className="panel-kicker">Relationship ledger</p><h2>Due this week</h2></div><span className="count-pill amber-pill">{money(dueTotal)}</span></div>
      <div className="person-due"><span className="initial-avatar avatar-pink">MS</span><div><strong>Meera Sahu</strong><small>Due since 09 Nov</small></div><b>₹6,800</b></div>
      <div className="person-due"><span className="initial-avatar avatar-blue">RK</span><div><strong>Rakesh Kumar</strong><small>Due since 12 Nov</small></div><b>₹4,920</b></div>
      <div className="person-due"><span className="initial-avatar avatar-gold">AK</span><div><strong>Anita Kirana</strong><small>Due today</small></div><b>₹3,240</b></div>
      <button className="panel-footer-link" onClick={() => onNavigate('/udhar')}>See all dues <ArrowRight size={15} /></button>
    </article>
  )
}

function CashflowPanel() {
  return (
    <article className="panel cashflow-panel">
      <div className="panel-header"><div><p className="panel-kicker">Cash position</p><h2>Where you stand</h2></div><button className="icon-button subtle-icon" aria-label="Cashflow information"><MoreHorizontal size={19} /></button></div>
      <div className="cashflow-ring" aria-label="74 percent of weekly revenue collected"><div><strong>74%</strong><span>collected</span></div></div>
      <div className="cashflow-stats"><div><span>In bank</span><b>₹1.24L</b></div><div><span>On hand</span><b>₹18,450</b></div></div>
      <div className="cashflow-note"><CheckCircle2 size={16} /> You’re ahead of your weekly cash target.</div>
    </article>
  )
}

function RecentTransactions({ transactions, onNavigate }: { transactions: Transaction[]; onNavigate: (to: string) => void }) {
  return (
    <article className="panel transactions-panel">
      <div className="panel-header"><div><p className="panel-kicker">The ledger</p><h2>Recent activity</h2></div><button className="text-link" onClick={() => onNavigate('/invoices')}>View all <ArrowRight size={15} /></button></div>
      <div className="transaction-table" role="table" aria-label="Recent transactions">
        <div className="transaction-head" role="row"><span>Details</span><span>Type</span><span>Amount</span><span>Status</span></div>
        {transactions.slice(0, 5).map((transaction) => (
          <div className="transaction-row" role="row" key={transaction.id}>
            <div className="transaction-main"><span className={`transaction-icon ${transaction.icon}`}>{transaction.icon === 'sale' ? <IndianRupee size={16} /> : transaction.icon === 'purchase' ? <ShoppingCart size={16} /> : <Receipt size={16} />}</span><span><strong>{transaction.name}</strong><small>{transaction.note}</small></span></div>
            <span className="transaction-type">{transaction.kind === 'income' ? 'Sale' : transaction.icon === 'purchase' ? 'Purchase' : 'Expense'}</span>
            <b className={transaction.kind === 'income' ? 'income' : 'expense'}>{transaction.kind === 'income' ? '+' : '−'}{money(transaction.amount)}</b>
            <span className="status-chip success-chip"><Check size={12} /> Recorded</span>
          </div>
        ))}
      </div>
    </article>
  )
}

function CategoryPanel() {
  const categories = [{ label: 'Inventory', value: 48, color: 'blue' }, { label: 'Shop operations', value: 24, color: 'coral' }, { label: 'Staff', value: 18, color: 'amber' }, { label: 'Other', value: 10, color: 'slate' }]
  return (
    <article className="panel category-panel">
      <div className="panel-header"><div><p className="panel-kicker">Expense mix</p><h2>Where money went</h2></div><button className="icon-button subtle-icon" aria-label="Expense category options"><MoreHorizontal size={19} /></button></div>
      <div className="category-donut" aria-label="Expense distribution"><div><strong>₹18.8k</strong><span>this week</span></div></div>
      <div className="category-list">{categories.map((category) => <div key={category.label}><span><i className={`legend-dot ${category.color}-dot`} />{category.label}</span><b>{category.value}%</b></div>)}</div>
      <button className="panel-footer-link">Explore expenses <ArrowRight size={15} /></button>
    </article>
  )
}

type AssistantDialogProps = {
  onClose: () => void
  onConfirm: (draft: DraftPayload) => void
  confirmedDraft: DraftPayload | null
}

type VoiceState = 'idle' | 'recording' | 'processing' | 'error'

const languageLabels: Record<SupportedLanguage, string> = {
  'en-IN': 'English',
  'hi-IN': 'हिन्दी',
  'or-IN': 'ଓଡ଼ିଆ',
}

const formatVoiceTimer = (seconds: number) => `00:${String(seconds).padStart(2, '0')}`

function AssistantDialog({ onClose, onConfirm, confirmedDraft }: AssistantDialogProps) {
  const [transcript, setTranscript] = useState('Add ₹1,500 electricity expense for today.')
  const [language, setLanguage] = useState<SupportedLanguage>('en-IN')
  const [voiceState, setVoiceState] = useState<VoiceState>('idle')
  const [voiceElapsed, setVoiceElapsed] = useState(0)
  const [voiceError, setVoiceError] = useState('')
  const [result, setResult] = useState<DemoParseResult>(() => parseDemoRequest('Add ₹1,500 electricity expense for today.', 'demo'))
  const [draft, setDraft] = useState<DraftPayload | undefined>(() => parseDemoRequest('Add ₹1,500 electricity expense for today.', 'demo').draft)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const [draftCancelled, setDraftCancelled] = useState(false)
  const dialogRef = useRef<HTMLElement | null>(null)
  const composerRef = useRef<HTMLInputElement | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const releaseCapture = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    streamRef.current?.getTracks().forEach((track) => track.stop())
    recorderRef.current = null
    streamRef.current = null
  }

  const runRequest = (request: string, source: DraftPayload['source'] = 'typed') => {
    const parsed = parseDemoRequest(request, source)
    const uniqueDraft = parsed.draft ? { ...parsed.draft, id: `${parsed.draft.id}-${Date.now()}` } : undefined
    const nextResult = { ...parsed, draft: uniqueDraft }
    setTranscript(nextResult.normalizedText)
    setResult(nextResult)
    setDraft(uniqueDraft)
    setDraftCancelled(false)
    setValidationErrors(uniqueDraft ? validateDraft(uniqueDraft) : [])
  }

  const stopRecording = () => {
    if (voiceState !== 'recording') return
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
    else releaseCapture()
  }

  const startRecording = async () => {
    if (voiceState === 'recording') {
      stopRecording()
      return
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('This browser does not support microphone capture. You can still type a request.')
      setVoiceState('error')
      return
    }
    try {
      setVoiceError('')
      setVoiceElapsed(0)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      streamRef.current = stream
      recorderRef.current = recorder
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        streamRef.current = null
        recorderRef.current = null
        setVoiceState('processing')
        window.setTimeout(() => {
          const demoTranscript = transcript.trim() || 'Add ₹1,500 electricity expense for today.'
          runRequest(demoTranscript, 'voice')
          setVoiceState('idle')
        }, 650)
      }
      recorder.start()
      setVoiceState('recording')
    } catch {
      setVoiceError('Microphone permission was not granted. No audio was saved or uploaded; type your request instead.')
      setVoiceState('error')
      releaseCapture()
    }
  }

  const updateDraft = (changes: Partial<DraftPayload>) => {
    setDraft((current) => current ? { ...current, ...changes, status: 'PENDING' } : current)
    setDraftCancelled(false)
    setValidationErrors([])
  }

  const confirmDraft = () => {
    if (!draft) return
    const errors = validateDraft(draft)
    if (errors.length) {
      setValidationErrors(errors)
      return
    }
    onConfirm({ ...draft, status: 'PENDING' })
  }

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    window.setTimeout(() => composerRef.current?.focus(), 0)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      releaseCapture()
      previousFocus?.focus()
    }
  }, [onClose])

  useEffect(() => {
    if (voiceState !== 'recording') return
    const timer = window.setInterval(() => setVoiceElapsed((value) => Math.min(value + 1, 60)), 1000)
    return () => window.clearInterval(timer)
  }, [voiceState])

  useEffect(() => {
    if (voiceElapsed >= 60 && voiceState === 'recording') stopRecording()
  }, [voiceElapsed, voiceState])

  useEffect(() => {
    if (confirmedDraft && draft?.id === confirmedDraft.id) {
      setDraft(confirmedDraft)
      setValidationErrors([])
    }
  }, [confirmedDraft, draft?.id])

  const confirmed = Boolean(draft && draft.status === 'CONFIRMED')
  const assistantReply = voiceState === 'processing'
    ? 'Preparing a local demo response…'
    : result.message

  return (
    <div className="assistant-dialog-backdrop" role="presentation">
      <section ref={dialogRef} className="assistant-dialog assistant-dialog-expanded" role="dialog" aria-modal="true" aria-labelledby="saathi-title">
        <div className="assistant-dialog-head">
          <div className="dialog-title"><span className="dialog-orb"><Bot size={19} /></span><div><p>Saathi AI <span className="demo-label">DEMO</span></p><h2 id="saathi-title">Your business co-pilot</h2></div></div>
          <button className="icon-button" aria-label="Close Saathi AI" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="assistant-dialog-body">
          <div className="assistant-trust-row"><span><ShieldCheck size={14} /> Browser-only demo · drafts need approval</span><button onClick={() => setLanguage((current) => current === 'en-IN' ? 'or-IN' : current === 'or-IN' ? 'hi-IN' : 'en-IN')}><Languages size={14} /> {languageLabels[language]}<ChevronDown size={13} /></button></div>
          <div className="voice-privacy-note"><Mic size={14} /><span>Microphone capture never leaves this browser in demo mode. Transcription is simulated; no audio is uploaded or retained.</span></div>
          <div className="conversation">
            <div className="saathi-message"><span className="message-orb"><Sparkles size={13} /></span><div><p>Hi Priya — ask about sales, dues, stock, or prepare an expense, Udhar, or sale draft.</p><small>Only supported demo intents are handled here.</small></div></div>
            {voiceState === 'recording' && <div className="recording-bubble"><span className="record-pulse" /><div><strong>Listening…</strong><small>{formatVoiceTimer(voiceElapsed)} · Speak naturally in {languageLabels[language]}</small></div><button className="record-stop" onClick={stopRecording}>Stop</button></div>}
            {voiceState === 'processing' && <div className="recording-bubble processing-bubble"><Clock3 size={16} /><div><strong>Preparing demo response…</strong><small>No audio has been uploaded.</small></div></div>}
            {voiceState === 'error' && <div className="voice-error"><AlertTriangle size={15} /><span>{voiceError}</span><button onClick={() => setVoiceState('idle')}>Dismiss</button></div>}
            {transcript && <div className="user-message"><p>{transcript}</p><small>Just now · {result.isDemo ? 'demo request' : 'request'}</small></div>}
            <div className="saathi-message"><span className="message-orb"><Sparkles size={13} /></span><div><p>{assistantReply}</p><small>Confidence: {result.confidence} · client-only fixture</small></div></div>
          </div>

          {result.cards.length > 0 && <DemoCards cards={result.cards} />}

          {draft && !draftCancelled && (
            <div className={`draft-card ${confirmed ? 'is-confirmed' : ''}`}>
              <div className="draft-card-head"><div><span className="draft-label">{confirmed ? 'RECORDED LOCALLY' : 'PENDING DEMO DRAFT'}</span><h3>{draft.kind === 'udhar' ? 'Udhar entry' : draft.kind === 'sale' ? 'Sale draft' : 'Expense draft'}</h3></div>{confirmed ? <span className="confirmed-stamp"><CheckCircle2 size={16} /> Confirmed</span> : <span className="draft-status"><Pencil size={14} /> Editable</span>}</div>
              <div className="draft-fields">
                <label>Description<input value={draft.description} onChange={(event) => updateDraft({ description: event.target.value })} disabled={confirmed} /></label>
                <label>Amount<input value={String(draft.amount)} inputMode="decimal" onChange={(event) => updateDraft({ amount: Number(event.target.value.replace(/[^0-9.]/g, '')) || 0 })} disabled={confirmed} /></label>
                <label>Category<input value={draft.category} onChange={(event) => updateDraft({ category: event.target.value })} disabled={confirmed} /></label>
                {draft.kind === 'udhar' ? <label>Customer<input value={draft.counterparty ?? ''} onChange={(event) => updateDraft({ counterparty: event.target.value })} disabled={confirmed} /></label> : draft.kind === 'sale' ? <label>Quantity<input value={String(draft.quantity ?? 1)} inputMode="numeric" onChange={(event) => updateDraft({ quantity: Number(event.target.value.replace(/\D/g, '')) || 1 })} disabled={confirmed} /></label> : <label>Date<input value={draft.dateLabel} readOnly /></label>}
              </div>
              {validationErrors.length > 0 && <ul className="draft-errors">{validationErrors.map((error) => <li key={error}><AlertTriangle size={13} />{error}</li>)}</ul>}
              <div className="draft-note"><ShieldCheck size={15} /> {confirmed ? 'This front-end demo updated its local state only.' : 'Nothing changes until you explicitly confirm this draft.'}</div>
              {!confirmed && <div className="draft-actions"><button className="button button-secondary" onClick={() => { setDraftCancelled(true); setDraft((current) => current ? { ...current, status: 'CANCELLED' } : current) }}><X size={16} /> Cancel</button><button className="button button-primary" onClick={confirmDraft}><Check size={16} /> Confirm {money(draft.amount)}</button></div>}
            </div>
          )}
          {draftCancelled && <div className="draft-cancelled"><CheckCircle2 size={16} /> Draft cancelled. Nothing was saved. <button onClick={() => runRequest(transcript || 'Add ₹1,500 electricity expense', 'typed')}>Restore draft</button></div>}

          <div className="suggestion-chips"><button onClick={() => runRequest('What are today’s sales?', 'demo')}>Today’s sales</button><button onClick={() => runRequest('Who has pending Udhar?', 'demo')}>Pending dues</button><button onClick={() => runRequest('Show low stock items', 'demo')}>Low stock</button><button onClick={() => runRequest('Add ₹1,500 electricity expense', 'demo')}>Expense draft</button><button onClick={() => runRequest('Add ₹1,200 Udhar for Meera', 'demo')}>Udhar draft</button></div>
        </div>
        <div className="assistant-composer">
          <button className={`mic-button ${voiceState === 'recording' ? 'is-recording' : ''}`} aria-label={voiceState === 'recording' ? 'Stop recording' : 'Start microphone capture'} onClick={startRecording}><Mic size={18} /></button>
          <input ref={composerRef} value={transcript} onChange={(event) => setTranscript(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') runRequest(transcript) }} placeholder="Ask Saathi anything…" />
          <button className="send-button" aria-label="Send request" onClick={() => runRequest(transcript)}><Send size={17} /></button>
        </div>
      </section>
    </div>
  )
}

function DemoCards({ cards }: { cards: DemoCard[] }) {
  return <div className="ai-result-cards">{cards.map((card) => <article className={`ai-result-card ${card.type}`} key={`${card.title}-${card.detail}`}><div><span>{card.title}</span>{card.value && <strong>{card.value}</strong>}<small>{card.detail}</small></div>{card.items && <ul>{card.items.map((item) => <li key={item.label}><span>{item.label}</span><b className={item.tone ?? 'neutral'}>{item.value}</b></li>)}</ul>}</article>)}</div>
}

function AssistantWorkspace({ lastSavedDraft, onAskSaathi }: { lastSavedDraft: DraftPayload | null; onAskSaathi: () => void }) {
  const previewDraft = lastSavedDraft ?? parseDemoRequest('Add ₹1,500 electricity expense for today.', 'demo').draft
  return (
    <div className="assistant-workspace page-enter">
      <section className="page-heading">
        <div>
          <div className="eyebrow"><Sparkles size={13} /> Saathi AI · Demo workspace</div>
          <h1>One calm place to <em>ask</em> your business.</h1>
          <p>Speak naturally in English, Hindi, or Odia. Saathi turns the right requests into safe, reviewable drafts.</p>
        </div>
        <button className="button button-primary" onClick={onAskSaathi}><Mic size={17} /> Start a conversation</button>
      </section>
      <div className="ai-workspace-grid">
        <section className="panel ai-history-panel">
          <div className="panel-header"><div><p className="panel-kicker">Conversation</p><h2>Today with Saathi</h2></div><span className="online-label"><i /> Demo mode</span></div>
          <div className="ai-conversation-large">
            <div className="saathi-message"><span className="message-orb"><Sparkles size={13} /></span><div><p>Good evening, Priya. Your sales are <strong>12.8% ahead</strong> of last week.</p><small>6:12 PM</small></div></div>
            <div className="user-message"><p>“Today’s sales kitne hue?”</p><small>6:14 PM</small></div>
            <div className="saathi-message"><span className="message-orb"><Sparkles size={13} /></span><div><p>Today you’ve recorded <strong>₹18,460</strong> across 16 invoices. Would you like the payment split?</p><small>6:14 PM</small></div></div>
            <div className="user-message"><p>“Add ₹1,500 electricity expense.”</p><small>6:18 PM</small></div>
            <div className="saathi-message"><span className="message-orb"><Sparkles size={13} /></span><div><p>{lastSavedDraft ? `Done — I recorded the ${lastSavedDraft.kind} draft locally for this demo.` : 'I can prepare a draft, but your explicit approval is always required before this demo changes its local state.'}</p><small>6:18 PM</small></div></div>
          </div>
          <div className="assistant-composer embedded-composer"><button className="mic-button" aria-label="Start recording"><Mic size={18} /></button><input placeholder="Ask Saathi anything…" /><button className="send-button" aria-label="Send"><Send size={17} /></button></div>
        </section>
        <section className="ai-right-column">
          <article className={`panel draft-preview-panel ${lastSavedDraft ? 'is-confirmed' : ''}`}>
            <div className="panel-header"><div><p className="panel-kicker">{lastSavedDraft ? 'Recorded locally' : 'Awaiting approval'}</p><h2>{lastSavedDraft ? `${lastSavedDraft.kind} recorded` : 'Expense draft'}</h2></div><span className={lastSavedDraft ? 'status-chip success-chip' : 'status-chip pending-chip'}>{lastSavedDraft ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}{lastSavedDraft ? 'Confirmed' : 'Demo'}</span></div>
            <div className="preview-amount">{previewDraft ? money(previewDraft.amount) : '—'}<span>{previewDraft?.category ?? 'Utilities'}</span></div>
            <div className="preview-rows"><div><span>Description</span><b>{previewDraft?.description ?? 'No draft'}</b></div><div><span>Date</span><b>{previewDraft?.dateLabel ?? '—'}</b></div><div><span>Source</span><b>{lastSavedDraft ? `${lastSavedDraft.source} draft` : 'Demo fixture'}</b></div></div>
            {!lastSavedDraft && <button className="button button-primary full-width" onClick={onAskSaathi}><Pencil size={16} /> Review in Saathi</button>}
          </article>
          <article className="panel command-panel"><p className="panel-kicker">Try asking</p><button onClick={onAskSaathi}>“How much Udhar is pending?” <ArrowRight size={15} /></button><button onClick={onAskSaathi}>“Show me low stock items” <ArrowRight size={15} /></button><button onClick={onAskSaathi}>“What did I sell today?” <ArrowRight size={15} /></button></article>
          <div className="ai-security-note"><ShieldCheck size={18} /><p><strong>Saathi does not invent financial data.</strong> It only reads what this workspace is allowed to show, and financial changes always need confirmation.</p></div>
        </section>
      </div>
    </div>
  )
}

function ModulePage({ page, onAskSaathi, onNavigate }: { page: { eyebrow: string; title: string; description: string; action: string }; onAskSaathi: () => void; onNavigate: (to: string) => void }) {
  const records = useMemo(() => [
    { title: 'Keshav Select', detail: 'Updated 8 min ago', value: '₹12,480', status: 'Healthy' },
    { title: 'Today’s activity', detail: '7 new entries', value: '₹8,640', status: 'On track' },
    { title: 'Needs review', detail: 'One item requires attention', value: '1 item', status: 'Review' },
  ], [])
  return (
    <div className="module-page page-enter">
      <section className="page-heading module-heading"><div><div className="eyebrow"><span className="live-dot" /> {page.eyebrow}</div><h1>{page.title}</h1><p>{page.description}</p></div><div className="heading-actions"><button className="button button-secondary" onClick={onAskSaathi}><Sparkles size={17} /> Ask Saathi</button><button className="button button-primary"><Plus size={17} /> {page.action}</button></div></section>
      <section className="module-stats"><MetricTile label="This week" value="₹32,680" note="A clear, healthy rhythm" icon={ArrowUpRight} /><MetricTile label="Pending" value="12" note="A few follow-ups remain" icon={Clock3} /><MetricTile label="Resolved" value="94%" note="Keeping your books tidy" icon={CheckCircle2} /></section>
      <section className="panel module-workspace"><div className="module-toolbar"><div className="toolbar-search"><Search size={16} /><input placeholder={`Search ${page.title.toLowerCase()}…`} /></div><div><button className="filter-button">This month <ChevronDown size={14} /></button><button className="icon-button subtle-icon" aria-label="More filters"><MoreHorizontal size={19} /></button></div></div><div className="module-list">{records.map((record, index) => <div className="module-record" key={record.title}><span className={`record-mark record-mark-${index}`}><ClipboardList size={17} /></span><div><strong>{record.title}</strong><small>{record.detail}</small></div><b>{record.value}</b><span className={`status-chip ${index === 2 ? 'pending-chip' : 'success-chip'}`}>{index === 2 ? <AlertTriangle size={13} /> : <Check size={13} />}{record.status}</span><button className="row-arrow" aria-label={`View ${record.title}`} onClick={() => onNavigate('/dashboard')}><ChevronRight size={18} /></button></div>)}</div><div className="module-empty-tip"><Sparkles size={17} /><p><strong>Try Saathi AI:</strong> Ask for a report, low stock check, customer due, or a safe expense draft.</p><button onClick={onAskSaathi}>Open Saathi</button></div></section>
    </div>
  )
}

function MetricTile({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: LucideIcon }) {
  return <article className="metric-tile"><span className="metric-icon"><Icon size={19} /></span><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></article>
}

export default App
