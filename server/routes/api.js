import express from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { Shop, Product, Customer, Invoice, Expense, Inquiry } from '../models/schemas.js'

const router = express.Router()
const JWT_SECRET = process.env.JWT_SECRET || 'dev_saathi_secret'

// Health check (shows MongoDB connection state)
router.get('/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
  res.json({
    ok: mongoose.connection.readyState === 1,
    db: states[mongoose.connection.readyState] || 'unknown',
  })
})

// ── AUTH & SHOP ONBOARDING ──
router.post('/auth/send-otp', async (req, res) => {
  const { phone } = req.body
  if (!phone) return res.status(400).json({ error: 'Phone number is required' })
  res.json({ sent: true, phone })
})

router.post('/auth/verify-otp', async (req, res) => {
  try {
    const { phone, shopName } = req.body
    if (!phone) return res.status(400).json({ error: 'Phone number is required' })
    let shop = await Shop.findOne({ phone })
    if (!shop) {
      shop = await Shop.create({ phone, name: shopName || 'My Kirana Store' })
    }
    const token = jwt.sign({ shopId: shop._id, phone: shop.phone }, JWT_SECRET, { expiresIn: '7d' })
    res.json({ token, shop })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/auth/register-shop', async (req, res) => {
  try {
    const { phone, shopName, city } = req.body
    if (!phone) return res.status(400).json({ error: 'Phone number is required' })
    const shop = await Shop.findOneAndUpdate(
      { phone },
      { phone, name: shopName || 'New Saathi Store', city: city || '' },
      { upsert: true, new: true }
    )
    const token = jwt.sign({ shopId: shop._id, phone: shop.phone }, JWT_SECRET, { expiresIn: '7d' })
    res.status(201).json({ token, shop })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ── CONTACT INQUIRY ──
router.post('/contact/inquiry', async (req, res) => {
  try {
    const doc = await Inquiry.create(req.body)
    res.status(201).json({ received: true, id: doc._id })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// ── PRODUCTS / INVENTORY ──
router.get('/products', async (_req, res) => {
  try {
    const items = await Product.find().sort({ createdAt: -1 })
    res.json(items)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/products', async (req, res) => {
  try {
    const created = await Product.create(req.body)
    res.status(201).json(created)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.patch('/products/:id', async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!updated) return res.status(404).json({ error: 'Product not found' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.post('/products/:id/restock', async (req, res) => {
  try {
    const qty = Number(req.body.quantity) || 10
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { stock: qty } },
      { new: true }
    )
    if (!updated) return res.status(404).json({ error: 'Product not found' })
    res.json(updated)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// ── SMART UDHAR CUSTOMERS ──
router.get('/customers', async (_req, res) => {
  try {
    const list = await Customer.find().sort({ totalDue: -1 })
    res.json(list)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/customers', async (req, res) => {
  try {
    const created = await Customer.create(req.body)
    res.status(201).json(created)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.post('/customers/:id/repay', async (req, res) => {
  try {
    const amount = Number(req.body.amount) || 0
    const customer = await Customer.findById(req.params.id)
    if (!customer) return res.status(404).json({ error: 'Customer not found' })
    customer.totalDue = Math.max(0, customer.totalDue - amount)
    customer.lastPaymentAmount = amount
    customer.lastPaymentDate = new Date().toLocaleDateString('en-IN')
    await customer.save()
    res.json(customer)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.post('/customers/:id/remind', async (req, res) => {
  res.json({ queued: true, customerId: req.params.id })
})

// ── POS INVOICES ──
router.get('/invoices', async (_req, res) => {
  try {
    const list = await Invoice.find().sort({ createdAt: -1 }).limit(100)
    res.json(list)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/invoices', async (req, res) => {
  try {
    const { items = [], mode, customerId, total } = req.body
    const created = await Invoice.create(req.body)

    // Deduct stock in MongoDB for each valid product ObjectId
    for (const item of items) {
      const prodId = item?.product?.id || item?.product?._id
      if (prodId && mongoose.Types.ObjectId.isValid(prodId)) {
        await Product.findByIdAndUpdate(prodId, { $inc: { stock: -Math.abs(item.quantity || 1) } })
      }
    }

    // Increment Udhar customer due if invoice mode is Udhar
    if (mode === 'Udhar' && customerId && mongoose.Types.ObjectId.isValid(customerId)) {
      await Customer.findByIdAndUpdate(customerId, { $inc: { totalDue: Number(total) || 0 } })
    }

    res.status(201).json(created)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// ── VOICE AI & EXPENSES ──
router.get('/expenses', async (_req, res) => {
  try {
    const list = await Expense.find().sort({ createdAt: -1 })
    res.json(list)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/expenses', async (req, res) => {
  try {
    const doc = await Expense.create(req.body)
    res.status(201).json(doc)
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

router.post('/voice/parse', async (req, res) => {
  const { text = '', language = 'en' } = req.body
  res.json({ intent: 'CREATE_EXPENSE', text, language, requiresConfirmation: true })
})

router.post('/voice/confirm', async (req, res) => {
  try {
    const { intent, amount = 0, category = 'General', customer, text, language } = req.body
    if (intent === 'CREATE_EXPENSE') {
      await Expense.create({ category, amount, description: text, language, source: 'voice' })
    } else if (intent === 'RECORD_UDHAR' && customer) {
      await Customer.findOneAndUpdate(
        { name: new RegExp(customer, 'i') },
        { $inc: { totalDue: Number(amount) || 0 } },
        { upsert: true }
      )
    }
    res.json({ saved: true })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

// ── DASHBOARD & ADMIN SUMMARY ──
router.get('/dashboard/summary', async (_req, res) => {
  try {
    const [productCount, invoiceCount, customers] = await Promise.all([
      Product.countDocuments(),
      Invoice.countDocuments(),
      Customer.find(),
    ])
    const totalUdharDue = customers.reduce((sum, c) => sum + (c.totalDue || 0), 0)
    res.json({ productCount, invoiceCount, totalUdharDue })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/admin/shops', async (_req, res) => {
  try {
    const shops = await Shop.find().sort({ createdAt: -1 })
    res.json(shops)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router

