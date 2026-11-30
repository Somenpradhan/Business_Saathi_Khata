/**
 * Centralized REST API endpoints & client for connecting Briskode Business Saathi
 * to an Express + MongoDB backend.
 *
 * Configure VITE_API_BASE_URL in `.env` (e.g. http://localhost:5000/api).
 * When VITE_API_BASE_URL is unset or the backend is offline, calls fail gracefully
 * so the frontend demo continues working without blocking UI interactions.
 */

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || ''

export const isBackendConfigured = Boolean(API_BASE_URL)

export const API_ENDPOINTS = {
  health: '/health',
  auth: {
    sendOtp: '/auth/send-otp',
    verifyOtp: '/auth/verify-otp',
    registerShop: '/auth/register-shop',
    me: '/shops/me',
  },
  contact: {
    inquiry: '/contact/inquiry',
  },
  products: {
    list: '/products',
    create: '/products',
    byId: (id: string) => `/products/${id}`,
    restock: (id: string) => `/products/${id}/restock`,
  },
  customers: {
    list: '/customers',
    create: '/customers',
    repay: (id: string) => `/customers/${id}/repay`,
    remind: (id: string) => `/customers/${id}/remind`,
  },
  invoices: {
    list: '/invoices',
    create: '/invoices',
    byId: (id: string) => `/invoices/${id}`,
  },
  expenses: {
    list: '/expenses',
    create: '/expenses',
  },
  voice: {
    parse: '/voice/parse',
    confirm: '/voice/confirm',
  },
  dashboard: {
    summary: '/dashboard/summary',
    pnl: '/reports/pnl',
  },
  admin: {
    shops: '/admin/shops',
  },
} as const

const TOKEN_STORAGE_KEY = 'saathi_auth_token'
const SHOP_ID_STORAGE_KEY = 'saathi_shop_id'

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setAuthSession(token?: string, shopId?: string) {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token)
    if (shopId) localStorage.setItem(SHOP_ID_STORAGE_KEY, shopId)
  } catch {
    // Ignore storage errors in restricted environments
  }
}

/** Normalizes MongoDB `_id` documents into frontend `id` shape. */
export function normalizeMongoDoc<T extends Record<string, unknown>>(doc: T): T & { id: string } {
  const rawId = doc.id ?? doc._id
  return {
    ...doc,
    id: typeof rawId === 'string' ? rawId : String(rawId ?? ''),
  }
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  timeoutMs = 3500
): Promise<T | null> {
  if (!API_BASE_URL) return null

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

    if (!res.ok) return null
    return (await res.json()) as T
  } catch {
    // Graceful fallback when backend is unreachable or offline
    return null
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

export const api = {
  health: () => request<{ ok: boolean; db: string }>(API_ENDPOINTS.health),

  auth: {
    sendOtp: (phone: string) =>
      request<{ sent: boolean }>(API_ENDPOINTS.auth.sendOtp, {
        method: 'POST',
        body: JSON.stringify({ phone }),
      }),

    loginOrRegister: async (phone: string, mode: 'signin' | 'signup', shopName?: string) => {
      const endpoint =
        mode === 'signup' ? API_ENDPOINTS.auth.registerShop : API_ENDPOINTS.auth.verifyOtp
      const res = await request<{ token?: string; shop?: { _id?: string; id?: string; name?: string } }>(
        endpoint,
        {
          method: 'POST',
          body: JSON.stringify({ phone, otp: '1234', shopName }),
        }
      )
      if (res?.token) {
        setAuthSession(res.token, res.shop?.id || res.shop?._id)
      }
      return res
    },
  },

  contact: {
    submitInquiry: (payload: { name: string; phone: string; city: string; message: string }) =>
      request<{ received: boolean; id?: string }>(API_ENDPOINTS.contact.inquiry, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  products: {
    list: async () => {
      const data = await request<ApiProduct[]>(API_ENDPOINTS.products.list)
      return data ? data.map((p) => normalizeMongoDoc(p as unknown as Record<string, unknown>) as unknown as ApiProduct) : null
    },
    create: (payload: Omit<ApiProduct, 'id'>) =>
      request<ApiProduct>(API_ENDPOINTS.products.create, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    restock: (id: string, quantity: number) =>
      request<ApiProduct>(API_ENDPOINTS.products.restock(id), {
        method: 'POST',
        body: JSON.stringify({ quantity }),
      }),
  },

  customers: {
    list: async () => {
      const data = await request<ApiUdharCustomer[]>(API_ENDPOINTS.customers.list)
      return data
        ? data.map((c) => normalizeMongoDoc(c as unknown as Record<string, unknown>) as unknown as ApiUdharCustomer)
        : null
    },
    repay: (id: string, amount: number) =>
      request<ApiUdharCustomer>(API_ENDPOINTS.customers.repay(id), {
        method: 'POST',
        body: JSON.stringify({ amount }),
      }),
    remind: (id: string) =>
      request<{ queued: boolean }>(API_ENDPOINTS.customers.remind(id), {
        method: 'POST',
      }),
  },

  invoices: {
    list: async () => {
      const data = await request<ApiInvoice[]>(API_ENDPOINTS.invoices.list)
      return data ? data.map((inv) => normalizeMongoDoc(inv as unknown as Record<string, unknown>) as unknown as ApiInvoice) : null
    },
    create: (payload: Omit<ApiInvoice, 'id'> & { customerId?: string }) =>
      request<ApiInvoice>(API_ENDPOINTS.invoices.create, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  voice: {
    parse: (text: string, language: string) =>
      request<{ intent: string; amount?: number; category?: string; customer?: string }>(
        API_ENDPOINTS.voice.parse,
        {
          method: 'POST',
          body: JSON.stringify({ text, language }),
        }
      ),
    confirm: (payload: {
      intent: string
      text: string
      language: string
      amount?: number
      category?: string
      customer?: string
      date?: string
    }) =>
      request<{ saved: boolean }>(API_ENDPOINTS.voice.confirm, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },

  dashboard: {
    summary: (range: 'Today' | 'Week' | 'Month' = 'Today') =>
      request<Record<string, unknown>>(`${API_ENDPOINTS.dashboard.summary}?range=${range}`),
  },

  admin: {
    listShops: () => request<Array<Record<string, unknown>>>(API_ENDPOINTS.admin.shops),
  },
}

