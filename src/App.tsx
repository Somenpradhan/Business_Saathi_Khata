import React, { useState, useEffect, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart3,
  Receipt,
  Wallet,
  Package,
  Mic,
  Layers,
  ShieldCheck,
  Store,
  Plus,
  Minus,
  Check,
  Share2,
  ExternalLink,
  ArrowUpRight,
  Sparkles,
  Bot,
  Activity,
  X,
  Printer,
  Download,
  AlertTriangle,
  Menu,
  Languages,
  ArrowRight,
  TrendingUp,
  Search,
  Bell,
  Calendar,
  Settings,
  HelpCircle,
  MessageSquare,
  ChevronRight,
} from 'lucide-react'
import { LandingPage } from './LandingPage'
import { api, isBackendConfigured } from './lib/api'

// Currency formatter for Indian Rupees
const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val)

export type SupportedLang = 'en' | 'hi' | 'or'

export type Product = {
  id: string
  name: string
  category: string
  price: number
  cost: number
  stock: number
  minStock: number
  unit: string
  barcode: string
}

export type UdharCustomer = {
  id: string
  name: string
  phone: string
  city: string
  totalDue: number
  creditLimit: number
  lastPaymentDate: string
  lastPaymentAmount: number
  riskLevel: 'low' | 'moderate' | 'high'
  overdueDays: number
}

export type CartItem = {
  product: Product
  quantity: number
}

export type VoiceIntent = {
  intent: 'CREATE_EXPENSE' | 'RECORD_UDHAR' | 'RECORD_SALE' | 'QUERY_REPORT'
  text: string
  language: string
  amount?: number
  category?: string
  customer?: string
  date?: string
  requiresConfirmation: boolean
}

export type Invoice = {
  id: string
  number: string
  customerName: string
  customerPhone?: string
  itemsCount: number
  items: CartItem[]
  subtotal: number
  gst: number
  discount: number
  total: number
  mode: 'Cash' | 'UPI' | 'Udhar'
  time: string
  status: 'PAID' | 'DUE'
}

// Initial realistic product catalog for Indian retail Kirana store (Keshav General Store, Balasore)
const initialProducts: Product[] = [
  { id: 'p1', name: 'Amul Taaza Toned Milk', category: 'Dairy', price: 27, cost: 24, stock: 48, minStock: 20, unit: '500 ml', barcode: '8901262010053' },
  { id: 'p2', name: 'Fortune Refined Sunflower Oil', category: 'Oils & Ghee', price: 145, cost: 128, stock: 4, minStock: 15, unit: '1 L', barcode: '8906007280014' },
  { id: 'p3', name: 'Aashirvaad Shudh Chakki Atta', category: 'Staples', price: 265, cost: 235, stock: 18, minStock: 10, unit: '5 kg', barcode: '8901725181223' },
  { id: 'p4', name: 'Tata Salt Vaccum Evaporated', category: 'Staples', price: 28, cost: 23, stock: 7, minStock: 25, unit: '1 kg', barcode: '8904043901005' },
  { id: 'p5', name: 'Surf Excel Easy Wash Detergent', category: 'Household', price: 135, cost: 115, stock: 32, minStock: 12, unit: '1 kg', barcode: '8901030383854' },
  { id: 'p6', name: 'Tata Tea Premium Desh Ki Chai', category: 'Beverages', price: 160, cost: 138, stock: 24, minStock: 15, unit: '500 g', barcode: '8901052002017' },
  { id: 'p7', name: 'Parle-G Gold Glucose Biscuits', category: 'Snacks', price: 30, cost: 24, stock: 9, minStock: 20, unit: '800 g', barcode: '8901719101037' },
  { id: 'p8', name: 'Everest Turmeric / Haldi Powder', category: 'Spices', price: 42, cost: 35, stock: 38, minStock: 15, unit: '200 g', barcode: '8901786100102' },
  { id: 'p9', name: 'Dettol Original Antiseptic Soap', category: 'Personal Care', price: 45, cost: 38, stock: 42, minStock: 15, unit: '125 g', barcode: '8901396001201' },
  { id: 'p10', name: 'India Gate Feast Rozzana Basmati Rice', category: 'Staples', price: 410, cost: 360, stock: 12, minStock: 8, unit: '5 kg', barcode: '8901725181999' },
]

const initialCustomers: UdharCustomer[] = [
  { id: 'c1', name: 'Meera Sahu', phone: '94371 82910', city: 'Motiganj, Balasore', totalDue: 6800, creditLimit: 10000, lastPaymentDate: '14 Nov 2026', lastPaymentAmount: 1200, riskLevel: 'low', overdueDays: 4 },
  { id: 'c2', name: 'Rakesh Kumar Mohanty', phone: '98610 44521', city: 'Remuna Road, Balasore', totalDue: 4920, creditLimit: 6000, lastPaymentDate: '08 Nov 2026', lastPaymentAmount: 800, riskLevel: 'moderate', overdueDays: 10 },
  { id: 'c3', name: 'Anita Kirana Bhander', phone: '70081 92034', city: 'Bhubaneswar, Odisha', totalDue: 3240, creditLimit: 5000, lastPaymentDate: '17 Nov 2026', lastPaymentAmount: 1500, riskLevel: 'low', overdueDays: 1 },
  { id: 'c4', name: 'Subrat Patnaik', phone: '94382 71099', city: 'Soro Market, Balasore', totalDue: 3800, creditLimit: 4000, lastPaymentDate: '02 Nov 2026', lastPaymentAmount: 500, riskLevel: 'high', overdueDays: 16 },
]

const initialInvoices: Invoice[] = [
  {
    id: 'inv-421',
    number: 'INV-0421',
    customerName: 'Walk-in Customer',
    itemsCount: 3,
    items: [
      { product: initialProducts[0], quantity: 2 },
      { product: initialProducts[1], quantity: 1 },
    ],
    subtotal: 199,
    gst: 10,
    discount: 0,
    total: 209,
    mode: 'UPI',
    time: '8 mins ago',
    status: 'PAID',
  },
  {
    id: 'inv-420',
    number: 'INV-0420',
    customerName: 'Meera Sahu',
    customerPhone: '94371 82910',
    itemsCount: 5,
    items: [
      { product: initialProducts[2], quantity: 1 },
      { product: initialProducts[4], quantity: 1 },
      { product: initialProducts[5], quantity: 1 },
    ],
    subtotal: 560,
    gst: 28,
    discount: 0,
    total: 588,
    mode: 'Udhar',
    time: '34 mins ago',
    status: 'DUE',
  },
  {
    id: 'inv-419',
    number: 'INV-0419',
    customerName: 'Ramesh General Store',
    itemsCount: 2,
    items: [
      { product: initialProducts[6], quantity: 4 },
      { product: initialProducts[7], quantity: 2 },
    ],
    subtotal: 204,
    gst: 10,
    discount: 0,
    total: 214,
    mode: 'Cash',
    time: '2 hours ago',
    status: 'PAID',
  },
  {
    id: 'inv-418',
    number: 'INV-0418',
    customerName: 'Anita Kirana Bhander',
    customerPhone: '70081 92034',
    itemsCount: 8,
    items: [
      { product: initialProducts[9], quantity: 2 },
      { product: initialProducts[1], quantity: 3 },
    ],
    subtotal: 1255,
    gst: 63,
    discount: 50,
    total: 1268,
    mode: 'UPI',
    time: '4 hours ago',
    status: 'PAID',
  },
]

export default function App() {
  const location = useLocation()
  const navigate = useNavigate()

  // Navigation State
  const [activeTab, setActiveTab] = useState<'dashboard' | 'billing' | 'udhar' | 'inventory' | 'voice' | 'reports' | 'admin'>('dashboard')
  const [dateRange, setDateRange] = useState<'Today' | 'Week' | 'Month'>('Today')
  const [lang, setLang] = useState<SupportedLang>('en')
  const [searchQuery, setSearchQuery] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState<string>('All')

  // Business Data States
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [customers, setCustomers] = useState<UdharCustomer[]>(initialCustomers)
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState(421)

  // Billing POS States
  const [cart, setCart] = useState<CartItem[]>([
    { product: initialProducts[0], quantity: 2 },
    { product: initialProducts[1], quantity: 1 },
    { product: initialProducts[2], quantity: 1 },
  ])
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Udhar'>('UPI')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('c1')
  const [applyGst, setApplyGst] = useState<boolean>(true)
  const [discountAmount, setDiscountAmount] = useState<number>(0)
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null)

  // Voice AI States
  const [isVoiceRecording, setIsVoiceRecording] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState<string>('')
  const [activeVoiceIntent, setActiveVoiceIntent] = useState<VoiceIntent | null>(null)

  // Repayment Modal
  const [repaymentCustomer, setRepaymentCustomer] = useState<UdharCustomer | null>(null)
  const [repaymentAmount, setRepaymentAmount] = useState<number>(1000)

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  // Hydrate business data from MongoDB backend when VITE_API_BASE_URL is configured
  useEffect(() => {
    if (!isBackendConfigured) return
    let active = true
    ;(async () => {
      const [remoteProducts, remoteCustomers, remoteInvoices] = await Promise.all([
        api.products.list(),
        api.customers.list(),
        api.invoices.list(),
      ])
      if (!active) return
      if (remoteProducts && remoteProducts.length > 0) setProducts(remoteProducts)
      if (remoteCustomers && remoteCustomers.length > 0) setCustomers(remoteCustomers)
      if (remoteInvoices && remoteInvoices.length > 0) setInvoices(remoteInvoices)
    })()
    return () => {
      active = false
    }
  }, [])

  // Synchronize route paths
  useEffect(() => {
    if (location.pathname === '/billing/new' || location.pathname === '/billing') setActiveTab('billing')
    else if (location.pathname === '/udhar') setActiveTab('udhar')
    else if (location.pathname === '/inventory' || location.pathname === '/products') setActiveTab('inventory')
    else if (location.pathname === '/ai-assistant' || location.pathname === '/assistant') setActiveTab('voice')
    else if (location.pathname === '/reports') setActiveTab('reports')
    else if (location.pathname.startsWith('/admin')) setActiveTab('admin')
    else if (location.pathname === '/dashboard') setActiveTab('dashboard')
  }, [location.pathname])

  const switchTab = (tab: typeof activeTab) => {
    setActiveTab(tab)
    setMobileMenuOpen(false)
    if (tab === 'dashboard') navigate('/dashboard')
    else if (tab === 'billing') navigate('/billing/new')
    else if (tab === 'udhar') navigate('/udhar')
    else if (tab === 'inventory') navigate('/inventory')
    else if (tab === 'voice') navigate('/ai-assistant')
    else if (tab === 'reports') navigate('/reports')
    else if (tab === 'admin') navigate('/admin/dashboard')
  }

  // POS Calculations
  const cartSubtotal = useMemo(() => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0), [cart])
  const cartGst = useMemo(() => (applyGst ? Math.round(cartSubtotal * 0.05) : 0), [cartSubtotal, applyGst])
  const cartTotal = useMemo(() => Math.max(0, cartSubtotal + cartGst - discountAmount), [cartSubtotal, cartGst, discountAmount])

  // Cart operations
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id)
      if (existing) {
        return prev.map((i) => (i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
      }
      return [...prev, { product, quantity: 1 }]
    })
    showToast(`Added ${product.name} to bill`)
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta
            return nextQty > 0 ? { ...item, quantity: nextQty } : null
          }
          return item
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const handleConfirmBill = () => {
    if (cart.length === 0) {
      showToast('Bill cart is empty. Add products to generate invoice.')
      return
    }

    setProducts((prev) =>
      prev.map((prod) => {
        const item = cart.find((c) => c.product.id === prod.id)
        return item ? { ...prod, stock: Math.max(0, prod.stock - item.quantity) } : prod
      })
    )

    let customerName = 'Walk-in Retail Buyer'
    let customerPhone = ''
    if (paymentMode === 'Udhar') {
      const targetCustomer = customers.find((c) => c.id === selectedCustomerId)
      if (targetCustomer) {
        customerName = targetCustomer.name
        customerPhone = targetCustomer.phone
        setCustomers((prev) =>
          prev.map((c) => (c.id === selectedCustomerId ? { ...c, totalDue: c.totalDue + cartTotal } : c))
        )
      }
    }

    const nextNumber = lastInvoiceNumber + 1
    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      number: `INV-0${nextNumber}`,
      customerName,
      customerPhone,
      itemsCount: cart.reduce((s, i) => s + i.quantity, 0),
      items: [...cart],
      subtotal: cartSubtotal,
      gst: cartGst,
      discount: discountAmount,
      total: cartTotal,
      mode: paymentMode,
      time: 'Just now',
      status: paymentMode === 'Udhar' ? 'DUE' : 'PAID',
    }

    setInvoices([newInvoice, ...invoices])
    setLastInvoiceNumber(nextNumber)
    setCart([])
    setViewingInvoice(newInvoice)
    void api.invoices.create({
      ...newInvoice,
      customerId: paymentMode === 'Udhar' ? selectedCustomerId : undefined,
    })
    showToast(`Invoice #INV-0${nextNumber} generated! Stock deducted and recorded.`)
  }

  const handleRestock = (productId: string, qty = 10) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, stock: p.stock + qty } : p))
    )
    void api.products.restock(productId, qty)
    const p = products.find((x) => x.id === productId)
    showToast(`Restocked ${p?.name ?? 'product'}: +${qty} units added.`)
  }

  // Voice AI simulation
  const handleVoiceTrigger = (phrase: string, langLabel: string) => {
    setIsVoiceRecording(true)
    setVoiceTranscript(phrase)

    setTimeout(() => {
      setIsVoiceRecording(false)

      let intent: VoiceIntent
      if (phrase.includes('electricity') || phrase.includes('kharcha') || phrase.includes('bill')) {
        intent = {
          intent: 'CREATE_EXPENSE',
          text: phrase,
          language: langLabel,
          amount: 1500,
          category: 'Shop Electricity Bill',
          date: '18 Nov 2026',
          requiresConfirmation: true,
        }
      } else if (phrase.includes('udhar') || phrase.includes('Ramesh') || phrase.includes('khata')) {
        intent = {
          intent: 'RECORD_UDHAR',
          text: phrase,
          language: langLabel,
          amount: 500,
          customer: 'Ramesh Patra',
          date: '18 Nov 2026',
          requiresConfirmation: true,
        }
      } else {
        intent = {
          intent: 'QUERY_REPORT',
          text: phrase,
          language: langLabel,
          amount: 86420,
          requiresConfirmation: false,
        }
      }

      setActiveVoiceIntent(intent)
      showToast(`Saathi AI: Parsed [${intent.intent}] in ${langLabel}`)
    }, 1200)
  }

  const confirmVoiceDraft = () => {
    if (!activeVoiceIntent) return
    if (activeVoiceIntent.intent === 'CREATE_EXPENSE') {
      showToast(`✓ Expense confirmed: ₹${activeVoiceIntent.amount} saved for ${activeVoiceIntent.category}`)
    } else if (activeVoiceIntent.intent === 'RECORD_UDHAR') {
      const target = customers.find((c) =>
        activeVoiceIntent.customer && c.name.toLowerCase().includes(activeVoiceIntent.customer.toLowerCase())
      )
      if (target && activeVoiceIntent.amount) {
        void api.transactions.add({
          partyId: target.id,
          type: 'GAVE',
          amount: activeVoiceIntent.amount,
          description: activeVoiceIntent.text,
        })
      }
      showToast(`✓ Udhar ledger updated: ₹${activeVoiceIntent.amount} added to ${activeVoiceIntent.customer}`)
    }
    setActiveVoiceIntent(null)
    setVoiceTranscript('')
  }

  // If on landing page root `/`, render the LandingPage
  if (location.pathname === '/') {
    return <LandingPage onNavigate={navigate} />
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans antialiased selection:bg-white selection:text-black flex">
      {/* ========================================================================= */}
      {/* 1. LEFT SIDEBAR: PURE BLACK LUXURY ARCHITECTURE                           */}
      {/* ========================================================================= */}
      <aside className="w-64 flex-shrink-0 bg-black border-r border-white/10 flex flex-col justify-between z-30 min-h-screen">
        <div>
          {/* Brand Lockup (Pure Black & Crisp White) */}
          <div className="h-16 flex items-center px-6 gap-3 border-b border-white/10">
            <button
              onClick={() => navigate('/')}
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
          </div>

          {/* Left Side Options for All Elements */}
          <div className="px-3 py-4 space-y-1">
            <div className="text-[10px] font-semibold text-neutral-500 uppercase tracking-widest px-3.5 mb-2 font-mono">
              Workspace
            </div>

            {[
              { id: 'dashboard', label: 'Overview', icon: BarChart3 },
              { id: 'billing', label: 'Billing POS', icon: Receipt, badge: 'Fast' },
              { id: 'udhar', label: 'Smart Udhar', icon: Wallet, badge: '4 Due' },
              { id: 'inventory', label: 'Inventory', icon: Package, badge: '3 Low' },
              { id: 'voice', label: 'Saathi Voice AI', icon: Mic, badge: 'Odia/Hi' },
              { id: 'reports', label: 'Reports & P&L', icon: Layers },
              { id: 'admin', label: 'Super Admin', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => switchTab(item.id as typeof activeTab)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-white text-black font-semibold shadow-sm'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon size={16} className={isActive ? 'text-black' : 'text-neutral-400'} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-medium ${
                        isActive
                          ? 'bg-black/15 text-black'
                          : 'bg-white/10 text-neutral-300'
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
                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Languages size={15} />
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
            <div className="text-[9px] text-neutral-500 font-mono">PostgreSQL Tenant-Secure</div>
          </div>

          <div className="flex items-center justify-between px-1 text-xs text-neutral-400">
            <button
              onClick={() => showToast('Opening merchant support')}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <HelpCircle size={14} />
              <span>Help & Docs</span>
            </button>
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1 hover:text-white transition-colors"
              title="View Public Landing Page"
            >
              <span>Public Site</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MAIN CONTENT (Pure Black, Hairline Borders, Inter + Instrument Serif)   */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-black">
        {/* Topbar: Clean, Spacious, Matching Pure Black Palette */}
        <header className="h-16 bg-black/90 backdrop-blur-md border-b border-white/10 px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <h1 className="text-base font-bold text-white tracking-tight capitalize">
              {activeTab === 'billing' ? 'Billing POS Desk' : activeTab === 'voice' ? 'Saathi Voice AI Assistant' : activeTab}
            </h1>
            <span className="text-xs text-neutral-500 font-serif italic">Keshav General Store</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Search */}
            <div className="relative hidden md:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                type="text"
                placeholder="Search products, invoices, udhar... ⌘K"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8 w-64 rounded-lg bg-neutral-900 border border-white/10 pl-8 pr-3 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
              />
            </div>

            {/* Date Picker */}
            <div className="flex rounded-lg border border-white/10 bg-neutral-900 p-0.5 text-xs text-neutral-300">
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

            {/* Quick New Bill Action */}
            <button
              onClick={() => switchTab('billing')}
              className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors shadow-sm"
            >
              <Plus size={14} /> New Bill
            </button>

            {/* Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 text-white font-bold text-xs">
                PK
              </div>
              <span className="hidden lg:inline text-xs font-medium text-neutral-300">Priya K.</span>
            </div>
          </div>
        </header>

        {/* ======================================================================= */}
        {/* VIEW 1: OVERVIEW DASHBOARD (Pure Black Luxury Matching Home Page)        */}
        {/* ======================================================================= */}
        {activeTab === 'dashboard' && (
          <main className="p-8 space-y-8 max-w-7xl w-full">
            {/* Header: Liquid Glass Pill + Instrument Serif Italic Title */}
            <div className="space-y-2 pb-2 border-b border-white/10">
              <div className="liquid-glass inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium text-neutral-300">
                <span className="bg-white text-black px-2 py-0.5 rounded-md text-[10px] font-bold">Live Pulse</span>
                <span>Say Hello to Saathi Retail OS v3.2</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-white leading-tight">
                Your Retail Operations. <span className="font-serif italic font-normal text-neutral-300">One clear overview.</span>
              </h2>
              <p className="text-xs md:text-sm text-neutral-400 max-w-2xl">
                Automated sales reconciliation, customer udhar credit ledgers, inventory threshold monitoring, and multilingual voice accounting.
              </p>
            </div>

            {/* 4 Pure Black Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-3 hover:border-white/20 transition-all">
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

              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-3 hover:border-white/20 transition-all">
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

              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-3 hover:border-white/20 transition-all">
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
                  <button onClick={() => switchTab('udhar')} className="text-amber-400 hover:underline">
                    View customer ledgers →
                  </button>
                  <span className="font-mono">Avg 6 days</span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-3 hover:border-white/20 transition-all">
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
                  <button onClick={() => switchTab('inventory')} className="text-rose-400 hover:underline">
                    Restock alerts →
                  </button>
                  <span className="text-neutral-300 font-mono">100% in sync</span>
                </div>
              </div>
            </div>

            {/* Row 2: Sales Rhythm Chart + Saathi Multilingual Voice AI */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 7 Cols: Sales Trend Graph */}
              <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-neutral-950 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-semibold text-white">Daily Counter Sales Rhythm</h3>
                      <p className="text-xs text-neutral-400">Hourly store revenue volume · Keshav General Store</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-neutral-400 font-mono">
                      <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-white" /> Today's Flow</span>
                      <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-neutral-600" /> Target</span>
                    </div>
                  </div>

                  {/* Clean SVG Area Chart in Monochrome Luxury */}
                  <div className="relative h-56 w-full mt-4">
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

                  <div className="flex justify-between text-[11px] text-neutral-500 pt-3 border-t border-white/5 font-mono">
                    <span>8 AM (₹4.2k)</span>
                    <span>11 AM (₹14.8k)</span>
                    <span>2 PM (₹9.6k)</span>
                    <span>5 PM (₹22.4k)</span>
                    <span>8 PM (₹31.2k)</span>
                    <span>10 PM (₹4.2k)</span>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-white/5 flex items-center justify-between text-xs text-neutral-400">
                  <span>Peak trading window: <b>6:30 PM - 8:30 PM</b></span>
                  <span className="text-white font-medium">Evening sales accounted for 42% of volume</span>
                </div>
              </div>

              {/* Right 5 Cols: Multilingual Voice Assistant Spotlight */}
              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-neutral-950 p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Mic size={16} className="text-white" />
                      <h3 className="text-sm font-semibold text-white">Saathi Voice AI</h3>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-neutral-300 font-mono">
                      Odia · Hindi · EN
                    </span>
                  </div>

                  <p className="text-xs text-neutral-400 mt-3 leading-relaxed">
                    Spoken store accounting with strict confirmation before saving to financial books.
                  </p>

                  {/* Sample Query Clickers */}
                  <div className="space-y-2 mt-4">
                    <button
                      onClick={() => handleVoiceTrigger('Aji electricity bill pain 1500 tanka kharcha hela', 'Odia')}
                      className="w-full text-left p-2.5 rounded-xl border border-white/10 bg-neutral-900 hover:border-white/30 text-xs text-neutral-300 hover:text-white transition-all flex items-center justify-between group"
                    >
                      <span className="truncate">"Aji electricity bill pain 1500 tanka kharcha hela" (ଓଡ଼ିଆ)</span>
                      <ArrowRight size={13} className="text-neutral-500 group-hover:text-white" />
                    </button>
                    <button
                      onClick={() => handleVoiceTrigger('Ramesh ne 500 rupaye ka udhar liya', 'Hindi')}
                      className="w-full text-left p-2.5 rounded-xl border border-white/10 bg-neutral-900 hover:border-white/30 text-xs text-neutral-300 hover:text-white transition-all flex items-center justify-between group"
                    >
                      <span className="truncate">"Ramesh ne 500 rupaye ka udhar liya" (हिन्दी)</span>
                      <ArrowRight size={13} className="text-neutral-500 group-hover:text-white" />
                    </button>
                  </div>

                  {/* Active Voice Intent Draft Confirmation */}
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
                  onClick={() => switchTab('voice')}
                  className="w-full py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-white hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                >
                  <Mic size={14} />
                  <span>Open Full Voice AI Terminal</span>
                </button>
              </div>
            </div>

            {/* Row 3: Smart Udhar Khata Spotlight & Critical Stock Thresholds */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 6 Cols: Smart Udhar Khata */}
              <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-base font-semibold text-white flex items-center gap-2">
                      <Wallet size={16} /> Smart Udhar Khata Ledger
                    </h3>
                    <p className="text-xs text-neutral-400">Total Outstanding: <b className="text-white font-mono">{formatINR(18760)}</b></p>
                  </div>
                  <button
                    onClick={() => switchTab('udhar')}
                    className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                  >
                    <span>View all ledgers</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                <div className="divide-y divide-white/5">
                  {customers.slice(0, 3).map((cust) => (
                    <div key={cust.id} className="py-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold text-white">{cust.name}</div>
                        <div className="text-[10px] text-neutral-500 font-mono">
                          {cust.phone} · Overdue {cust.overdueDays} days
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <div className="text-xs font-bold font-mono text-white">{formatINR(cust.totalDue)}</div>
                          <div className="text-[10px] text-neutral-500 font-mono">Limit: {formatINR(cust.creditLimit)}</div>
                        </div>
                        <button
                          onClick={() => {
                            setRepaymentCustomer(cust)
                            setRepaymentAmount(1000)
                          }}
                          className="h-7 px-2.5 rounded-lg border border-white/10 hover:bg-white hover:text-black text-[11px] font-medium text-neutral-300 transition-colors"
                        >
                          Repay
                        </button>
                        <button
                          onClick={() => showToast(`WhatsApp payment reminder dispatched to ${cust.name}`)}
                          className="h-7 px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[11px] font-medium transition-colors"
                          title="Send polite WhatsApp payment reminder"
                        >
                          WhatsApp
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 6 Cols: Low Stock Alerts */}
              <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-base font-semibold text-white flex items-center gap-2">
                      <AlertTriangle size={16} className="text-rose-400" />
                      <span>Low Stock Threshold Alerts</span>
                    </h3>
                    <p className="text-xs text-neutral-400">Products requiring distributor replenishment</p>
                  </div>
                  <button
                    onClick={() => switchTab('inventory')}
                    className="text-xs text-neutral-400 hover:text-white flex items-center gap-1"
                  >
                    <span>Full stockroom</span>
                    <ArrowRight size={12} />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {products.filter((p) => p.stock <= p.minStock).map((prod) => (
                    <div key={prod.id} className="p-3 rounded-xl border border-white/5 bg-neutral-900 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-medium text-white">{prod.name}</div>
                        <div className="text-[11px] text-rose-400 font-mono">
                          Remaining: {prod.stock} {prod.unit} · Min Threshold: {prod.minStock}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRestock(prod.id, 10)}
                        className="h-8 px-3 rounded-lg bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
                      >
                        +10 Units
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 4: Recent Counter Invoices Table */}
            <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-base font-semibold text-white">Recent POS Store Invoices</h3>
                  <p className="text-xs text-neutral-400">Real-time counter transactions synchronized across devices</p>
                </div>
                <button
                  onClick={() => switchTab('billing')}
                  className="h-8 px-3.5 rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
                >
                  <Plus size={13} /> New Invoice
                </button>
              </div>

              <div className="overflow-x-auto">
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
        )}

        {/* ======================================================================= */}
        {/* VIEW 2: COUNTER BILLING POS DESK                                        */}
        {/* ======================================================================= */}
        {activeTab === 'billing' && (
          <main className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-7xl w-full">
            {/* Product Catalog (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-white">POS Billing Counter</h2>
                  <p className="text-xs text-neutral-400">Search products, scan barcode, or click to add directly to active bill ticket.</p>
                </div>
                <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/10 text-neutral-300">
                  Bill #INV-0{lastInvoiceNumber + 1}
                </span>
              </div>

              {/* Search & Category Filter */}
              <div className="space-y-2">
                <div className="relative">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Search by product name, barcode, or category..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full h-11 rounded-xl bg-neutral-950 border border-white/10 pl-10 pr-4 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-white/30"
                  />
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
                  {['All', 'Staples', 'Dairy', 'Oils & Ghee', 'Beverages', 'Spices', 'Household'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3 py-1 rounded-full whitespace-nowrap text-xs transition-colors ${
                        activeCategory === cat ? 'bg-white text-black font-semibold' : 'border border-white/10 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-1">
                {products
                  .filter((p) => {
                    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.barcode.includes(searchQuery)
                    const matchesCat = activeCategory === 'All' || p.category === activeCategory
                    return matchesSearch && matchesCat
                  })
                  .map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => addToCart(prod)}
                      className="rounded-2xl border border-white/10 bg-neutral-950 p-4 hover:border-white/30 hover:bg-neutral-900/50 transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-semibold text-white group-hover:text-neutral-200 leading-snug">{prod.name}</span>
                          <span className="text-xs font-bold font-mono text-white">₹{prod.price}</span>
                        </div>
                        <div className="text-[10px] text-neutral-500 mt-1">{prod.category} · {prod.unit}</div>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-2 border-t border-white/5">
                        <span className={prod.stock <= prod.minStock ? 'text-rose-400 font-medium' : 'text-neutral-400'}>
                          Stock: {prod.stock}
                        </span>
                        <span className="text-white font-semibold flex items-center gap-1 text-[11px] group-hover:underline">
                          <Plus size={12} /> Add to Bill
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Active Invoice Checkout Card (5 cols) */}
            <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-neutral-950 p-6 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Receipt size={16} className="text-white" />
                    <h3 className="text-sm font-semibold text-white">Bill Ticket #INV-0{lastInvoiceNumber + 1}</h3>
                  </div>
                  <button onClick={() => setCart([])} className="text-xs text-neutral-400 hover:text-rose-400">
                    Clear Cart
                  </button>
                </div>

                {/* Items in Cart */}
                <div className="space-y-2 mt-4 max-h-56 overflow-y-auto pr-1">
                  {cart.length === 0 ? (
                    <div className="text-center py-12 text-xs text-neutral-500">
                      Cart is empty. Click items from the catalog to add to bill.
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div key={item.product.id} className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-900 border border-white/5 text-xs">
                        <div className="min-w-0 flex-1 pr-2">
                          <div className="font-medium text-white truncate">{item.product.name}</div>
                          <div className="text-[10px] text-neutral-400 font-mono">
                            ₹{item.product.price} × {item.quantity} = ₹{item.product.price * item.quantity}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQuantity(item.product.id, -1)}
                            className="h-6 w-6 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                          >
                            <Minus size={11} />
                          </button>
                          <span className="w-5 text-center font-bold text-white font-mono">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, 1)}
                            className="h-6 w-6 rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Checkout Math & Payment Selector */}
              <div className="space-y-4 pt-4 border-t border-white/10">
                <div>
                  <label className="text-[11px] font-medium text-neutral-400 block mb-1.5">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Cash', 'UPI', 'Udhar'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setPaymentMode(m)}
                        className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                          paymentMode === m
                            ? 'bg-white text-black shadow-sm'
                            : 'border border-white/10 text-neutral-300 hover:bg-white/5'
                        }`}
                      >
                        {m === 'Udhar' ? 'Smart Udhar' : m}
                      </button>
                    ))}
                  </div>
                </div>

                {paymentMode === 'Udhar' && (
                  <div>
                    <label className="text-[11px] font-medium text-amber-300 block mb-1">Assign to Customer Credit Account</label>
                    <select
                      value={selectedCustomerId}
                      onChange={(e) => setSelectedCustomerId(e.target.value)}
                      className="w-full h-9 rounded-xl bg-neutral-900 border border-white/20 text-xs text-white px-3 focus:outline-none"
                    >
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} · {c.city} (Current Due: ₹{c.totalDue})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-neutral-400 pt-2 border-t border-white/5">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-white font-mono">{formatINR(cartSubtotal)}</span>
                  </div>
                  {applyGst && (
                    <div className="flex justify-between">
                      <span>GST (5%)</span>
                      <span className="text-white font-mono">+{formatINR(cartGst)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold text-white pt-2 border-t border-white/10">
                    <span>Total Amount</span>
                    <span className="font-mono">{formatINR(cartTotal)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    onClick={handleConfirmBill}
                    className="py-3 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Check size={14} /> Print & Save Bill
                  </button>
                  <button
                    onClick={() => {
                      handleConfirmBill()
                      showToast('WhatsApp digital bill dispatched to customer!')
                    }}
                    className="py-3 rounded-xl border border-white/20 text-white font-semibold text-xs hover:bg-white/5 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Share2 size={14} /> Send WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* ======================================================================= */}
        {/* VIEW 3: SMART UDHAR KHATA LEDGER                                        */}
        {/* ======================================================================= */}
        {activeTab === 'udhar' && (
          <main className="p-8 space-y-6 max-w-7xl w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Wallet size={20} /> Smart Udhar Khata Ledger
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Track customer credit, record partial repayments, and dispatch polite WhatsApp reminders in Odia, Hindi, or English.
                </p>
              </div>
              <div className="text-right">
                <div className="text-xs text-neutral-400">Total Customer Dues Outstanding</div>
                <div className="text-3xl font-bold text-white font-mono">
                  {formatINR(customers.reduce((sum, c) => sum + c.totalDue, 0))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {customers.map((cust) => (
                <div key={cust.id} className="rounded-2xl border border-white/10 bg-neutral-950 p-6 flex flex-col justify-between space-y-4 hover:border-white/20 transition-all">
                  <div>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-semibold text-white">{cust.name}</div>
                        <div className="text-xs text-neutral-400">{cust.city}</div>
                        <div className="text-[11px] text-neutral-500 font-mono mt-0.5">{cust.phone}</div>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${
                        cust.riskLevel === 'high' ? 'bg-rose-500/15 text-rose-300' : 'bg-white/10 text-neutral-300'
                      }`}>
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
                      className="w-full py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 transition-colors"
                    >
                      Record Repayment
                    </button>
                    <button
                      onClick={() => showToast(`WhatsApp payment reminder dispatched to ${cust.name}`)}
                      className="w-full py-2 rounded-xl border border-white/10 text-neutral-300 hover:text-white text-xs font-medium hover:bg-white/5 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare size={13} /> Send WhatsApp Reminder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </main>
        )}

        {/* ======================================================================= */}
        {/* VIEW 4: INVENTORY & THRESHOLD RESTOCK                                    */}
        {/* ======================================================================= */}
        {activeTab === 'inventory' && (
          <main className="p-8 space-y-6 max-w-7xl w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Package size={20} /> Inventory & Stockroom Manager
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Real-time stock decrement upon billing, minimum restock thresholds, and distributor purchase ledger.
                </p>
              </div>
              <button
                onClick={() => showToast('Opened product addition modal')}
                className="h-8 px-4 rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 flex items-center gap-1.5"
              >
                <Plus size={13} /> Add New SKU
              </button>
            </div>

            <div className="rounded-2xl border border-white/10 bg-neutral-950 overflow-hidden">
              <table className="w-full text-left text-xs text-neutral-300">
                <thead className="bg-neutral-900/50 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider border-b border-white/10">
                  <tr>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Selling Price</th>
                    <th className="py-3 px-4">Current Stock</th>
                    <th className="py-3 px-4">Min. Threshold</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Distributor Reorder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {products.map((prod) => {
                    const isLow = prod.stock <= prod.minStock
                    return (
                      <tr key={prod.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4 font-medium text-white">
                          {prod.name}
                          <div className="text-[10px] text-neutral-500 font-mono">{prod.barcode}</div>
                        </td>
                        <td className="py-3 px-4 text-neutral-400">{prod.category}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-white">₹{prod.price}</td>
                        <td className="py-3 px-4 font-mono font-bold text-white">
                          {prod.stock} <span className="text-[10px] font-normal text-neutral-500">{prod.unit}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-neutral-400">{prod.minStock}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-medium ${
                              isLow ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {isLow ? 'Low Stock' : 'Optimal'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleRestock(prod.id, 10)}
                            className="px-3 py-1 rounded-lg border border-white/10 hover:bg-white hover:text-black text-xs font-medium transition-colors"
                          >
                            +10 Units
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </main>
        )}

        {/* ======================================================================= */}
        {/* VIEW 5: MULTILINGUAL SAATHI VOICE AI CONSOLE                            */}
        {/* ======================================================================= */}
        {activeTab === 'voice' && (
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
        )}

        {/* ======================================================================= */}
        {/* VIEW 6: REPORTS & P&L ESTIMATES                                         */}
        {/* ======================================================================= */}
        {activeTab === 'reports' && (
          <main className="p-8 space-y-6 max-w-7xl w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/10">
              <div>
                <h2 className="text-xl font-bold text-white">Business Health & P&L Estimates</h2>
                <p className="text-xs text-neutral-400 mt-0.5">Automated accounting synthesis from sales receipts, vendor invoices, and expenses.</p>
              </div>
              <button
                onClick={() => showToast('Exported P&L financial statement (Excel format)')}
                className="h-8 px-4 rounded-full border border-white/10 text-xs font-semibold text-white hover:bg-white/5 flex items-center gap-1.5"
              >
                <Download size={13} /> Export P&L Report
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
        )}

        {/* ======================================================================= */}
        {/* VIEW 7: BRISKODE PLATFORM SUPER ADMIN                                   */}
        {/* ======================================================================= */}
        {activeTab === 'admin' && (
          <main className="p-8 space-y-6 max-w-7xl w-full">
            <div className="pb-3 border-b border-white/10">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <ShieldCheck size={20} /> Briskode Platform Super Admin Panel
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Multi-tenant SaaS oversight: monitoring 542 registered shop tenants, ₹99/month subscriptions, and PostgreSQL database isolation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-2">
                <div className="text-xs text-neutral-400">Registered Shop Tenants</div>
                <div className="text-3xl font-bold text-white font-mono">542 Shops</div>
                <div className="text-[11px] text-neutral-500">Across Odisha, West Bengal & Jharkhand</div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-2">
                <div className="text-xs text-neutral-400">Active Subscriptions</div>
                <div className="text-3xl font-bold text-white font-mono">489 Active</div>
                <div className="text-[11px] text-neutral-500">₹99/month Premium tier (90.2% retention)</div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-neutral-950 p-6 space-y-2">
                <div className="text-xs text-neutral-400">PostgreSQL Multi-Tenant Isolation</div>
                <div className="text-3xl font-bold text-emerald-400 font-mono">100% Secure</div>
                <div className="text-[11px] text-neutral-500">Zero cross-tenant data leakage detected</div>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* ========================================================================= */}
      {/* INVOICE PREVIEW MODAL                                                     */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {viewingInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl bg-neutral-950 border border-white/20 p-6 shadow-2xl text-white space-y-4"
            >
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-base font-bold text-white">Invoice {viewingInvoice.number}</h3>
                  <p className="text-xs text-neutral-400">Keshav General Store · Balasore</p>
                </div>
                <button onClick={() => setViewingInvoice(null)} className="text-neutral-400 hover:text-white">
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

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => {
                    window.print()
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Printer size={13} /> Print Invoice
                </button>
                <button
                  onClick={() => {
                    showToast('WhatsApp digital bill dispatched!')
                    setViewingInvoice(null)
                  }}
                  className="px-4 py-2.5 rounded-xl border border-white/20 text-white text-xs font-semibold hover:bg-white/5 flex items-center justify-center gap-1.5"
                >
                  <Share2 size={13} /> WhatsApp
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* REPAYMENT MODAL                                                           */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {repaymentCustomer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md rounded-2xl bg-neutral-950 border border-white/20 p-6 shadow-2xl text-white space-y-4"
            >
              <div className="flex justify-between items-center pb-2 border-b border-white/10">
                <h3 className="text-base font-bold text-white">Record Udhar Repayment</h3>
                <button onClick={() => setRepaymentCustomer(null)} className="text-neutral-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-neutral-900 border border-white/5 space-y-1 text-xs">
                <div>Customer: <b className="text-white">{repaymentCustomer.name}</b></div>
                <div>Current Balance Due: <b className="text-white font-mono">{formatINR(repaymentCustomer.totalDue)}</b></div>
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Repayment Amount (₹)</label>
                <input
                  type="number"
                  value={repaymentAmount}
                  onChange={(e) => setRepaymentAmount(Number(e.target.value))}
                  className="w-full h-11 rounded-xl bg-neutral-900 border border-white/10 px-3.5 text-white font-mono font-bold focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-white/10">
                <button
                  onClick={() => setRepaymentCustomer(null)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    const custId = repaymentCustomer.id
                    setCustomers((prev) =>
                      prev.map((c) => (c.id === custId ? { ...c, totalDue: Math.max(0, c.totalDue - repaymentAmount) } : c))
                    )
                    void api.customers.repay(custId, repaymentAmount)
                    showToast(`Repayment of ₹${repaymentAmount} recorded for ${repaymentCustomer.name}`)
                    setRepaymentCustomer(null)
                  }}
                  className="px-5 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-neutral-200 shadow-sm"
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
            className="fixed bottom-6 left-6 z-50 flex items-center gap-2.5 rounded-xl bg-neutral-900 border border-white/20 px-4 py-2.5 text-xs text-white shadow-2xl"
          >
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
