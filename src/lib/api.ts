/**
 * Centralized REST API endpoints & client connecting Briskode Business Saathi
 * frontend to the Express + MongoDB MVC backend (`backend/`).
 *
 * Configure VITE_API_BASE_URL in `.env` (default: http://localhost:5000/api).
 * Falls back gracefully when the backend is offline so static demo mode still works.
 */

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || ''

export const isBackendConfigured = Boolean(API_BASE_URL)

export const API_ENDPOINTS = {
  health: '/health',
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    profile: '/auth/profile',
  },
  parties: {
    list: '/parties',
    create: '/parties',
    byId: (id: string) => `/parties/${id}`,
  },
  transactions: {
    list: '/transactions',
    create: '/transactions',
    byId: (id: string) => `/transactions/${id}`,
  },
  products: {
    list: '/products',
    create: '/products',
    updateStock: (id: string) => `/products/${id}/stock`,
  },
  invoices: {
    list: '/invoices',
    create: '/invoices',
  },
  dashboard: {
    summary: '/dashboard/summary',
  },
} as const

const TOKEN_STORAGE_KEY = 'saathi_auth_token'
const USER_STORAGE_KEY = 'saathi_auth_user'

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setAuthSession(token?: string, user?: Record<string, unknown>) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token)
    if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

let backendOfflineUntil = 0
let backendVerifiedOnline = false
let healthProbePromise: Promise<boolean> | null = null

async function ensureBackendReachable(): Promise<boolean> {
  if (backendVerifiedOnline) return true
  if (Date.now() < backendOfflineUntil) return false
  if (healthProbePromise) return healthProbePromise

  healthProbePromise = (async () => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 2000)
    try {
      const res = await fetch(`${API_BASE_URL}${API_ENDPOINTS.health}`, {
        signal: controller.signal,
      })
      if (res.ok) {
        backendVerifiedOnline = true
        backendOfflineUntil = 0
        return true
      }
      backendOfflineUntil = Date.now() + 60000
      return false
    } catch {
      backendOfflineUntil = Date.now() + 60000
      return false
    } finally {
      clearTimeout(timer)
      healthProbePromise = null
    }
  })()

  return healthProbePromise
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  timeoutMs = 4000
): Promise<{ ok: true; data: T } | { ok: false; status: number; message?: string }> {
  if (!API_BASE_URL) {
    return { ok: false, status: 0, message: 'VITE_API_BASE_URL not configured' }
  }

  const isAuthCall = endpoint.startsWith('/auth/')
  if (!isAuthCall) {
    const reachable = await ensureBackendReachable()
    if (!reachable) {
      return { ok: false, status: 0, message: 'Backend temporarily offline' }
    }
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  const token = getAuthToken()

  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    })

    backendOfflineUntil = 0
    const payload = await res.json().catch(() => null)
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        message: (payload && (payload.message || payload.error)) || res.statusText,
      }
    }
    return { ok: true, data: payload as T }
  } catch (err) {
    backendVerifiedOnline = false
    backendOfflineUntil = Date.now() + 60000
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Network error',
    }
  } finally {
    clearTimeout(timer)
  }
}

export interface ApiProduct {
  id: string
  _id?: string
  name: string
  category: string
  price: number
  cost: number
  stock: number
  minStock: number
  unit: string
  barcode: string
}

export interface ApiUdharCustomer {
  id: string
  _id?: string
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

export interface ApiInvoice {
  id: string
  _id?: string
  number: string
  customerName: string
  customerPhone?: string
  itemsCount: number
  items: Array<{ product: ApiProduct; quantity: number }>
  subtotal: number
  gst: number
  discount: number
  total: number
  mode: 'Cash' | 'UPI' | 'Udhar'
  time: string
  status: 'PAID' | 'DUE'
}

type BackendProductDoc = {
  _id: string
  name: string
  sku?: string
  category?: string
  unit?: string
  purchasePrice?: number
  sellingPrice: number
  stockQuantity?: number
  lowStockAlert?: number
}

type BackendPartyDoc = {
  _id: string
  name: string
  phone: string
  address?: string
  balance?: number
  updatedAt?: string
}

type BackendInvoiceDoc = {
  _id: string
  invoiceNumber: string
  customerName?: string
  party?: { name?: string; phone?: string } | string
  items?: Array<{
    product?: string
    name: string
    quantity: number
    rate: number
    taxRate?: number
    amount: number
  }>
  subTotal: number
  taxAmount?: number
  discount?: number
  grandTotal: number
  paymentMode?: 'Cash' | 'UPI' | 'Udhar'
  status?: 'paid' | 'partial' | 'unpaid'
  createdAt?: string
}

function mapProductFromBackend(doc: BackendProductDoc): ApiProduct {
  return {
    id: doc._id,
    _id: doc._id,
    name: doc.name,
    category: doc.category || 'General',
    price: doc.sellingPrice ?? 0,
    cost: doc.purchasePrice ?? 0,
    stock: doc.stockQuantity ?? 0,
    minStock: doc.lowStockAlert ?? 5,
    unit: doc.unit || 'pcs',
    barcode: doc.sku || '',
  }
}

function mapPartyFromBackend(doc: BackendPartyDoc): ApiUdharCustomer {
  const due = Math.max(0, doc.balance ?? 0)
  return {
    id: doc._id,
    _id: doc._id,
    name: doc.name,
    phone: doc.phone,
    city: doc.address || 'Local Market',
    totalDue: due,
    creditLimit: Math.max(5000, due * 1.5),
    lastPaymentDate: doc.updatedAt
      ? new Date(doc.updatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
      : 'Recent',
    lastPaymentAmount: 0,
    riskLevel: due > 5000 ? 'high' : due > 2500 ? 'moderate' : 'low',
    overdueDays: due > 0 ? 3 : 0,
  }
}

function mapInvoiceFromBackend(doc: BackendInvoiceDoc): ApiInvoice {
  const partyObj = typeof doc.party === 'object' && doc.party !== null ? doc.party : undefined
  const items = (doc.items || []).map((item) => ({
    product: {
      id: item.product || item.name,
      name: item.name,
      category: 'General',
      price: item.rate,
      cost: item.rate,
      stock: 0,
      minStock: 5,
      unit: 'pcs',
      barcode: '',
    },
    quantity: item.quantity,
  }))
  return {
    id: doc._id,
    _id: doc._id,
    number: doc.invoiceNumber,
    customerName: partyObj?.name || doc.customerName || 'Walk-in Customer',
    customerPhone: partyObj?.phone,
    itemsCount: items.reduce((s, i) => s + i.quantity, 0),
    items,
    subtotal: doc.subTotal ?? 0,
    gst: doc.taxAmount ?? 0,
    discount: doc.discount ?? 0,
    total: doc.grandTotal ?? 0,
    mode: doc.paymentMode || (doc.status === 'unpaid' ? 'Udhar' : 'UPI'),
    time: doc.createdAt ? new Date(doc.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Just now',
    status: doc.status === 'paid' ? 'PAID' : 'DUE',
  }
}

export const api = {
  health: async () => {
    const res = await request<{ status: string; service: string }>(API_ENDPOINTS.health)
    return res.ok ? res.data : null
  },

  auth: {
    register: async (payload: {
      name: string
      email: string
      phone?: string
      password: string
      businessName?: string
      gstin?: string
    }) => {
      const res = await request<Record<string, unknown> & { token?: string }>(
        API_ENDPOINTS.auth.register,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      )
      if (res.ok && res.data.token) {
        setAuthSession(res.data.token, res.data)
      }
      return res
    },

    login: async (payload: { email?: string; phone?: string; password: string }) => {
      const res = await request<Record<string, unknown> & { token?: string }>(
        API_ENDPOINTS.auth.login,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      )
      if (res.ok && res.data.token) {
        setAuthSession(res.data.token, res.data)
      }
      return res
    },

    profile: async () => {
      const res = await request<Record<string, unknown>>(API_ENDPOINTS.auth.profile)
      return res.ok ? res.data : null
    },
  },

  products: {
    list: async () => {
      const res = await request<BackendProductDoc[]>(API_ENDPOINTS.products.list)
      return res.ok ? res.data.map(mapProductFromBackend) : null
    },
    create: async (payload: {
      name: string
      sku?: string
      category?: string
      unit?: string
      purchasePrice?: number
      sellingPrice: number
      taxRate?: number
      stockQuantity?: number
      lowStockAlert?: number
    }) => {
      const res = await request<BackendProductDoc>(API_ENDPOINTS.products.create, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      return res.ok ? mapProductFromBackend(res.data) : null
    },
    restock: async (id: string, adjustment: number) => {
      const res = await request<BackendProductDoc>(API_ENDPOINTS.products.updateStock(id), {
        method: 'PATCH',
        body: JSON.stringify({ adjustment }),
      })
      return res.ok ? mapProductFromBackend(res.data) : null
    },
  },

  customers: {
    list: async () => {
      const res = await request<BackendPartyDoc[]>(`${API_ENDPOINTS.parties.list}?type=customer`)
      return res.ok ? res.data.map(mapPartyFromBackend) : null
    },
    create: async (payload: {
      name: string
      phone: string
      address?: string
      openingBalance?: number
      openingType?: 'GAVE' | 'GOT'
    }) => {
      const res = await request<BackendPartyDoc>(API_ENDPOINTS.parties.create, {
        method: 'POST',
        body: JSON.stringify({ ...payload, type: 'customer' }),
      })
      return res.ok ? mapPartyFromBackend(res.data) : null
    },
    repay: async (partyId: string, amount: number, paymentMode = 'cash') => {
      const res = await request<{ transaction: unknown; updatedBalance: number }>(
        API_ENDPOINTS.transactions.create,
        {
          method: 'POST',
          body: JSON.stringify({
            partyId,
            type: 'GOT',
            amount,
            paymentMode,
            description: 'Udhar Repayment',
          }),
        }
      )
      return res.ok ? res.data : null
    },
  },

  transactions: {
    list: async (partyId?: string) => {
      const query = partyId ? `?partyId=${encodeURIComponent(partyId)}` : ''
      const res = await request<Array<Record<string, unknown>>>(`${API_ENDPOINTS.transactions.list}${query}`)
      return res.ok ? res.data : null
    },
    add: async (payload: {
      partyId: string
      type: 'GAVE' | 'GOT'
      amount: number
      paymentMode?: 'cash' | 'upi' | 'bank_transfer' | 'card' | 'cheque' | 'credit'
      description?: string
      billNumber?: string
    }) => {
      const res = await request<{ transaction: unknown; updatedBalance: number }>(
        API_ENDPOINTS.transactions.create,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      )
      return res.ok ? res.data : null
    },
  },

  invoices: {
    list: async () => {
      const res = await request<BackendInvoiceDoc[]>(API_ENDPOINTS.invoices.list)
      return res.ok ? res.data.map(mapInvoiceFromBackend) : null
    },
    create: async (payload: Omit<ApiInvoice, 'id'> & { customerId?: string }) => {
      const taxRate = payload.subtotal > 0 ? Math.round((payload.gst / payload.subtotal) * 100) : 0
      const res = await request<BackendInvoiceDoc>(API_ENDPOINTS.invoices.create, {
        method: 'POST',
        body: JSON.stringify({
          partyId: payload.customerId,
          customerName: payload.customerName,
          paymentMode: payload.mode,
          invoiceNumber: payload.number,
          items: payload.items.map((item) => ({
            product: item.product.id,
            name: item.product.name,
            quantity: item.quantity,
            rate: item.product.price,
            taxRate,
          })),
          discount: payload.discount,
          paidAmount: payload.mode === 'Udhar' ? 0 : payload.total,
        }),
      })
      return res.ok ? mapInvoiceFromBackend(res.data) : null
    },
  },

  dashboard: {
    summary: async () => {
      const res = await request<Record<string, unknown>>(API_ENDPOINTS.dashboard.summary)
      return res.ok ? res.data : null
    },
  },
}
