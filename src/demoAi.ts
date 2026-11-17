/**
 * Deterministic, client-only fixtures for the Saathi demo.
 * No data in this module is fetched from, or persisted to, a real service.
 */

export type SupportedLanguage = 'en-IN' | 'hi-IN' | 'or-IN'

export type DemoIntent =
  | 'sales'
  | 'dues'
  | 'low-stock'
  | 'expense'
  | 'udhar'
  | 'sale'
  | 'unknown'

export type DraftKind = Extract<DemoIntent, 'expense' | 'udhar' | 'sale'>

export type DraftStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED'

export type DraftPayload = {
  id: string
  kind: DraftKind
  status: DraftStatus
  amount: number
  description: string
  category: string
  dateLabel: string
  source: 'typed' | 'voice' | 'demo'
  counterparty?: string
  quantity?: number
}

export type DemoCard = {
  type: 'metric' | 'list' | 'notice'
  title: string
  value?: string
  detail: string
  items?: Array<{ label: string; value: string; tone?: 'positive' | 'warning' | 'neutral' }>
}

export type DemoParseResult = {
  intent: DemoIntent
  normalizedText: string
  confidence: 'high' | 'medium' | 'low'
  isDemo: true
  message: string
  cards: DemoCard[]
  draft?: DraftPayload
  warnings: string[]
}

export const demoBusinessFacts = {
  todaySales: 18460,
  invoiceCount: 16,
  totalDues: 18760,
  lowStockItems: [
    { label: 'Fortune Sunflower Oil 1L', value: '4 left · min. 12', tone: 'warning' as const },
    { label: 'Tata Salt 1 kg', value: '7 left · min. 15', tone: 'warning' as const },
    { label: 'Parle-G 800 g', value: '10 left · min. 18', tone: 'warning' as const },
  ],
} as const

const devanagariDigits = '०१२३४५६७८९'
const odiaDigits = '୦୧୨୩୪୫୬୭୮୯'

const normalizeNumerals = (value: string) =>
  [...value]
    .map((character) => {
      const devanagariIndex = devanagariDigits.indexOf(character)
      if (devanagariIndex >= 0) return String(devanagariIndex)
      const odiaIndex = odiaDigits.indexOf(character)
      if (odiaIndex >= 0) return String(odiaIndex)
      return character
    })
    .join('')

const includesAny = (value: string, terms: string[]) => terms.some((term) => value.includes(term))

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

const queryVerbs = ['show', 'what', 'how much', 'today', 'report', 'check', 'kitne', 'kitna', 'कितना', 'कितने', 'बताओ', 'दिखाओ', 'କେତେ', 'ଦେଖାଅ']
const writeVerbs = ['add', 'record', 'save', 'create', 'new', 'put', 'enter', 'जोड़', 'जोड', 'बनाओ', 'डाल', 'ଯୋଡ', 'ଯୋଗ', 'ସେଭ', 'ନୂଆ']

const salesTerms = ['sale', 'sales', 'revenue', 'बिक्री', 'बिक्री', 'सेल', 'ବିକ୍ରି', 'ବିକ୍ରୟ']
const duesTerms = ['due', 'dues', 'pending', 'outstanding', 'udhar', 'उधार', 'बाकी', 'बकाया', 'ଧାର', 'ବାକି']
const lowStockTerms = ['low stock', 'stock low', 'inventory', 'stock item', 'कम स्टॉक', 'स्टॉक कम', 'ଷ୍ଟକ', 'କମ ଷ୍ଟକ']
const expenseTerms = ['expense', 'bill', 'electricity', 'utility', 'खर्च', 'बिजली', 'बिल', 'ଖର୍ଚ୍ଚ', 'ବିଦ୍ୟୁତ', 'ବିଲ']

export function extractAmount(input: string): number | undefined {
  const normalized = normalizeNumerals(input)
  const marked = normalized.match(/(?:₹|rs\.?|inr|rupees?|रुपये|रुपया|ଟଙ୍କା)\s*([\d,]+(?:\.\d+)?)/i)
  const loose = normalized.match(/\b([\d,]+(?:\.\d+)?)\b/)
  const raw = marked?.[1] ?? loose?.[1]
  if (!raw) return undefined
  const value = Number(raw.replace(/,/g, ''))
  return Number.isFinite(value) && value > 0 ? value : undefined
}

export function inferDemoIntent(input: string): DemoIntent {
  const text = normalizeNumerals(input).toLocaleLowerCase()
  const asksToWrite = includesAny(text, writeVerbs)
  const asksToRead = includesAny(text, queryVerbs)

  if (includesAny(text, expenseTerms)) return 'expense'
  if (includesAny(text, duesTerms)) return asksToWrite && !asksToRead ? 'udhar' : 'dues'
  if (includesAny(text, lowStockTerms)) return 'low-stock'
  if (includesAny(text, salesTerms)) return asksToWrite && !asksToRead ? 'sale' : 'sales'
  return 'unknown'
}

export function makeDraft(intent: DemoIntent, request: string, source: DraftPayload['source'] = 'typed'): DraftPayload | undefined {
  const amount = extractAmount(request)

  if (intent === 'expense') {
    return {
      id: 'demo-expense-electricity',
      kind: 'expense',
      status: 'PENDING',
      amount: amount ?? 1500,
      description: /electricity|बिजली|विद्युत|ବିଦ୍ୟୁତ/i.test(request) ? 'Electricity bill' : 'Business expense',
      category: /electricity|बिजली|विद्युत|ବିଦ୍ୟୁତ/i.test(request) ? 'Utilities' : 'Shop operations',
      dateLabel: '17 Nov 2026',
      source,
    }
  }

  if (intent === 'udhar') {
    return {
      id: 'demo-udhar-meera',
      kind: 'udhar',
      status: 'PENDING',
      amount: amount ?? 1200,
      description: 'Customer Udhar entry',
      category: 'Customer due',
      counterparty: /rakesh|राकेश|ରାକେଶ/i.test(request) ? 'Rakesh Kumar' : 'Meera Sahu',
      dateLabel: '17 Nov 2026',
      source,
    }
  }

  if (intent === 'sale') {
    return {
      id: 'demo-sale-walk-in',
      kind: 'sale',
      status: 'PENDING',
      amount: amount ?? 850,
      description: 'Walk-in sale',
      category: 'UPI payment',
      quantity: 1,
      dateLabel: '17 Nov 2026',
      source,
    }
  }

  return undefined
}

export function validateDraft(draft: DraftPayload): string[] {
  const errors: string[] = []
  if (!Number.isFinite(draft.amount) || draft.amount <= 0) errors.push('Enter an amount greater than ₹0.')
  if (draft.amount > 1000000) errors.push('For demo safety, amounts above ₹10,00,000 need manual review.')
  if (!draft.description.trim()) errors.push('Add a short description before confirming.')
  if (!draft.category.trim()) errors.push('Choose a category before confirming.')
  if (draft.kind === 'udhar' && !draft.counterparty?.trim()) errors.push('Choose a customer for this Udhar entry.')
  return errors
}

export function getDemoCards(intent: DemoIntent): DemoCard[] {
  switch (intent) {
    case 'sales':
      return [
        { type: 'metric', title: 'Today’s sales', value: money(demoBusinessFacts.todaySales), detail: `${demoBusinessFacts.invoiceCount} recorded invoices · demo fixture` },
        { type: 'notice', title: 'Safe demo answer', detail: 'Live sales require an authorized business API connection.' },
      ]
    case 'dues':
      return [
        { type: 'metric', title: 'Customer dues', value: money(demoBusinessFacts.totalDues), detail: '12 open entries · demo fixture' },
        { type: 'list', title: 'Largest follow-ups', detail: 'Review before sending a reminder.', items: [
          { label: 'Meera Sahu', value: '₹6,800', tone: 'warning' },
          { label: 'Rakesh Kumar', value: '₹4,920', tone: 'warning' },
          { label: 'Anita Kirana', value: '₹3,240', tone: 'neutral' },
        ] },
      ]
    case 'low-stock':
      return [
        { type: 'list', title: 'Low-stock watchlist', detail: 'Demo inventory snapshot', items: [...demoBusinessFacts.lowStockItems] },
        { type: 'notice', title: 'Next safe step', detail: 'Open Inventory to create a supplier purchase draft.' },
      ]
    default:
      return []
  }
}

export function parseDemoRequest(input: string, source: DraftPayload['source'] = 'typed'): DemoParseResult {
  const normalizedText = normalizeNumerals(input).trim()
  const intent = inferDemoIntent(normalizedText)
  const draft = makeDraft(intent, normalizedText, source)
  const cards = getDemoCards(intent)

  if (draft) {
    const issues = validateDraft(draft)
    const kindName = draft.kind === 'udhar' ? 'Udhar' : draft.kind === 'sale' ? 'sale' : 'expense'
    return {
      intent,
      normalizedText,
      confidence: normalizedText ? 'high' : 'low',
      isDemo: true,
      message: issues.length ? `I prepared a ${kindName} draft, but it needs a quick review.` : `I prepared a ${kindName} draft. Nothing is saved until you confirm it.`,
      cards,
      draft,
      warnings: issues,
    }
  }

  if (intent === 'unknown') {
    return {
      intent,
      normalizedText,
      confidence: 'low',
      isDemo: true,
      message: 'I can demo sales, customer dues, low stock, expenses, Udhar, and sales drafts. Try one of the suggestions below.',
      cards: [{ type: 'notice', title: 'Demo mode', detail: 'No AI provider or business database is connected in this preview.' }],
      warnings: ['This request could not be matched to a supported demo intent.'],
    }
  }

  return {
    intent,
    normalizedText,
    confidence: 'high',
    isDemo: true,
    message: intent === 'sales' ? 'Here is the sales snapshot available in this demo.' : intent === 'dues' ? 'Here is the due summary available in this demo.' : 'Here is the inventory watchlist available in this demo.',
    cards,
    warnings: ['Demo data is illustrative and is not connected to your live business records.'],
  }
}
