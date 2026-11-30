import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api, isBackendConfigured } from '../lib/api'

export const formatINR = (val: number) =>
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

type StoreContextValue = {
  dateRange: 'Today' | 'Week' | 'Month'
  setDateRange: React.Dispatch<React.SetStateAction<'Today' | 'Week' | 'Month'>>
  lang: SupportedLang
  setLang: React.Dispatch<React.SetStateAction<SupportedLang>>
  searchQuery: string
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>
  activeCategory: string
  setActiveCategory: React.Dispatch<React.SetStateAction<string>>
  toastMessage: string | null
  showToast: (msg: string) => void

  products: Product[]
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
  customers: UdharCustomer[]
  setCustomers: React.Dispatch<React.SetStateAction<UdharCustomer[]>>
  invoices: Invoice[]
  setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>
  lastInvoiceNumber: number

  cart: CartItem[]
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>
  paymentMode: 'Cash' | 'UPI' | 'Udhar'
  setPaymentMode: React.Dispatch<React.SetStateAction<'Cash' | 'UPI' | 'Udhar'>>
  selectedCustomerId: string
  setSelectedCustomerId: React.Dispatch<React.SetStateAction<string>>
  applyGst: boolean
  setApplyGst: React.Dispatch<React.SetStateAction<boolean>>
  discountAmount: number
  setDiscountAmount: React.Dispatch<React.SetStateAction<number>>
  viewingInvoice: Invoice | null
  setViewingInvoice: React.Dispatch<React.SetStateAction<Invoice | null>>

  cartSubtotal: number
  cartGst: number
  cartTotal: number
  addToCart: (product: Product) => void
  updateQuantity: (productId: string, delta: number) => void
  handleConfirmBill: () => void
  handleRestock: (productId: string, qty?: number) => void

  isVoiceRecording: boolean
  voiceTranscript: string
  activeVoiceIntent: VoiceIntent | null
  setActiveVoiceIntent: React.Dispatch<React.SetStateAction<VoiceIntent | null>>
  handleVoiceTrigger: (phrase: string, langLabel: string) => void
  confirmVoiceDraft: () => void

  repaymentCustomer: UdharCustomer | null
  setRepaymentCustomer: React.Dispatch<React.SetStateAction<UdharCustomer | null>>
  repaymentAmount: number
  setRepaymentAmount: React.Dispatch<React.SetStateAction<number>>
  confirmRepayment: () => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [dateRange, setDateRange] = useState<'Today' | 'Week' | 'Month'>('Today')
  const [lang, setLang] = useState<SupportedLang>('en')
  const [searchQuery, setSearchQuery] = useState('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('All')

  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [customers, setCustomers] = useState<UdharCustomer[]>(initialCustomers)
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState(421)

  const [cart, setCart] = useState<CartItem[]>([
    { product: initialProducts[0], quantity: 2 },
    { product: initialProducts[2], quantity: 1 },
  ])
  const [paymentMode, setPaymentMode] = useState<'Cash' | 'UPI' | 'Udhar'>('UPI')
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('c1')
  const [applyGst, setApplyGst] = useState<boolean>(true)
  const [discountAmount, setDiscountAmount] = useState<number>(0)
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null)

  const [isVoiceRecording, setIsVoiceRecording] = useState(false)
  const [voiceTranscript, setVoiceTranscript] = useState<string>('')
  const [activeVoiceIntent, setActiveVoiceIntent] = useState<VoiceIntent | null>(null)

  const [repaymentCustomer, setRepaymentCustomer] = useState<UdharCustomer | null>(null)
  const [repaymentAmount, setRepaymentAmount] = useState<number>(1000)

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

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  )
  const cartGst = useMemo(
    () => (applyGst ? Math.round(cartSubtotal * 0.05) : 0),
    [cartSubtotal, applyGst]
  )
  const cartTotal = useMemo(
    () => Math.max(0, cartSubtotal + cartGst - discountAmount),
    [cartSubtotal, cartGst, discountAmount]
  )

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
      const target = customers.find(
        (c) =>
          activeVoiceIntent.customer &&
          c.name.toLowerCase().includes(activeVoiceIntent.customer.toLowerCase())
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

  const confirmRepayment = () => {
    if (!repaymentCustomer) return
    const custId = repaymentCustomer.id
    setCustomers((prev) =>
      prev.map((c) => (c.id === custId ? { ...c, totalDue: Math.max(0, c.totalDue - repaymentAmount) } : c))
    )
    void api.customers.repay(custId, repaymentAmount)
    showToast(`Repayment of ₹${repaymentAmount} recorded for ${repaymentCustomer.name}`)
    setRepaymentCustomer(null)
  }

  return (
    <StoreContext.Provider
      value={{
        dateRange,
        setDateRange,
        lang,
        setLang,
        searchQuery,
        setSearchQuery,
        activeCategory,
        setActiveCategory,
        toastMessage,
        showToast,
        products,
        setProducts,
        customers,
        setCustomers,
        invoices,
        setInvoices,
        lastInvoiceNumber,
        cart,
        setCart,
        paymentMode,
        setPaymentMode,
        selectedCustomerId,
        setSelectedCustomerId,
        applyGst,
        setApplyGst,
        discountAmount,
        setDiscountAmount,
        viewingInvoice,
        setViewingInvoice,
        cartSubtotal,
        cartGst,
        cartTotal,
        addToCart,
        updateQuantity,
        handleConfirmBill,
        handleRestock,
        isVoiceRecording,
        voiceTranscript,
        activeVoiceIntent,
        setActiveVoiceIntent,
        handleVoiceTrigger,
        confirmVoiceDraft,
        repaymentCustomer,
        setRepaymentCustomer,
        repaymentAmount,
        setRepaymentAmount,
        confirmRepayment,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return ctx
}

