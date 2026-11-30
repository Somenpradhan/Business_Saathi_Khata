import mongoose from 'mongoose'

const shopSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Keshav General Store' },
    phone: { type: String, required: true, unique: true, index: true },
    city: { type: String, default: 'Balasore, Odisha' },
    plan: { type: String, enum: ['free', 'pro'], default: 'free' },
  },
  { timestamps: true }
)

const productSchema = new mongoose.Schema(
  {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', index: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    cost: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    minStock: { type: Number, default: 10 },
    unit: { type: String, default: '1 unit' },
    barcode: { type: String, default: '' },
  },
  { timestamps: true }
)

const customerSchema = new mongoose.Schema(
  {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, default: '' },
    totalDue: { type: Number, default: 0 },
    creditLimit: { type: Number, default: 5000 },
    lastPaymentDate: { type: String, default: '' },
    lastPaymentAmount: { type: Number, default: 0 },
    riskLevel: { type: String, enum: ['low', 'moderate', 'high'], default: 'low' },
    overdueDays: { type: Number, default: 0 },
  },
  { timestamps: true }
)

const invoiceSchema = new mongoose.Schema(
  {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', index: true },
    number: { type: String, required: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, default: '' },
    itemsCount: { type: Number, required: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.Mixed },
        quantity: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    gst: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    mode: { type: String, enum: ['Cash', 'UPI', 'Udhar'], default: 'UPI' },
    time: { type: String, default: 'Just now' },
    status: { type: String, enum: ['PAID', 'DUE'], default: 'PAID' },
  },
  { timestamps: true }
)

const expenseSchema = new mongoose.Schema(
  {
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shop', index: true },
    category: { type: String, required: true },
    amount: { type: Number, required: true },
    description: { type: String, default: '' },
    language: { type: String, default: 'en' },
    source: { type: String, enum: ['manual', 'voice'], default: 'manual' },
  },
  { timestamps: true }
)

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
)

export const Shop = mongoose.model('Shop', shopSchema)
export const Product = mongoose.model('Product', productSchema)
export const Customer = mongoose.model('Customer', customerSchema)
export const Invoice = mongoose.model('Invoice', invoiceSchema)
export const Expense = mongoose.model('Expense', expenseSchema)
export const Inquiry = mongoose.model('Inquiry', inquirySchema)

