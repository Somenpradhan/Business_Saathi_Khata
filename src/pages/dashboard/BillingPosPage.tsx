import React from 'react'
import { Check, Minus, Plus, Receipt, Search, Share2 } from 'lucide-react'
import { formatINR, useStore } from '../../context/StoreContext'

export function BillingPosPage() {
  const {
    products,
    customers,
    lastInvoiceNumber,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    cart,
    setCart,
    paymentMode,
    setPaymentMode,
    selectedCustomerId,
    setSelectedCustomerId,
    applyGst,
    cartSubtotal,
    cartGst,
    cartTotal,
    addToCart,
    updateQuantity,
    handleConfirmBill,
    showToast,
  } = useStore()

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <main className="p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 max-w-7xl w-full">
      {/* Product Catalog (7 cols) */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">POS Billing Counter</h2>
            <p className="text-xs text-neutral-400">
              Search products, scan barcode, or tap to add directly to active bill ticket.
            </p>
          </div>
          <span className="self-start sm:self-auto font-mono text-xs px-2.5 py-1 rounded-full bg-white/10 text-neutral-300">
            Bill #INV-0{lastInvoiceNumber + 1}
          </span>
        </div>

        <div className="space-y-2.5">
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

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
            {['All', 'Staples', 'Dairy', 'Oils & Ghee', 'Beverages', 'Spices', 'Household'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-2 sm:py-1 rounded-full whitespace-nowrap text-xs transition-colors ${
                  activeCategory === cat
                    ? 'bg-white text-black font-semibold'
                    : 'border border-white/10 text-neutral-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:max-h-[580px] lg:overflow-y-auto lg:pr-1">
          {products
            .filter((p) => {
              const matchesSearch =
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.barcode.includes(searchQuery)
              const matchesCat = activeCategory === 'All' || p.category === activeCategory
              return matchesSearch && matchesCat
            })
            .map((prod) => (
              <div
                key={prod.id}
                onClick={() => addToCart(prod)}
                className="rounded-2xl border border-white/10 bg-neutral-950 p-4 hover:border-white/30 hover:bg-neutral-900/50 active:scale-[0.99] transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-sm sm:text-xs font-semibold text-white group-hover:text-neutral-200 leading-snug">
                      {prod.name}
                    </span>
                    <span className="text-sm sm:text-xs font-bold font-mono text-white shrink-0">₹{prod.price}</span>
                  </div>
                  <div className="text-[11px] sm:text-[10px] text-neutral-500 mt-1">
                    {prod.category} · {prod.unit}
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-[11px] pt-2 border-t border-white/5">
                  <span className={prod.stock <= prod.minStock ? 'text-rose-400 font-medium' : 'text-neutral-400'}>
                    Stock: {prod.stock}
                  </span>
                  <span className="text-white font-semibold flex items-center gap-1 text-xs sm:text-[11px] group-hover:underline">
                    <Plus size={13} /> Add to Bill
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Active Invoice Checkout Card (5 cols) */}
      <div
        id="pos-checkout-ticket"
        className="lg:col-span-5 rounded-2xl border border-white/10 bg-neutral-950 p-4 sm:p-6 flex flex-col justify-between space-y-5 sm:space-y-6"
      >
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

          <div className="space-y-2 mt-4 max-h-56 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="text-center py-12 text-xs text-neutral-500">
                Cart is empty. Click items from the catalog to add to bill.
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-900 border border-white/5 text-xs"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="font-medium text-white truncate">{item.product.name}</div>
                    <div className="text-[10px] text-neutral-400 font-mono">
                      ₹{item.product.price} × {item.quantity} = ₹{item.product.price * item.quantity}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => updateQuantity(item.product.id, -1)}
                      aria-label="Decrease quantity"
                      className="h-9 w-9 sm:h-7 sm:w-7 rounded-lg sm:rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-6 text-center font-bold text-white font-mono">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, 1)}
                      aria-label="Increase quantity"
                      className="h-9 w-9 sm:h-7 sm:w-7 rounded-lg sm:rounded-md bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-white/10">
          <div>
            <label className="text-[11px] font-medium text-neutral-400 block mb-1.5">Payment Method</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Cash', 'UPI', 'Udhar'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setPaymentMode(m)}
                  className={`min-h-[42px] py-2 rounded-xl text-xs font-semibold transition-all ${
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
              <label className="text-[11px] font-medium text-amber-300 block mb-1">
                Assign to Customer Credit Account
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full h-11 sm:h-9 rounded-xl bg-neutral-900 border border-white/20 text-xs text-white px-3 focus:outline-none"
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              onClick={handleConfirmBill}
              className="min-h-[46px] py-3 rounded-xl bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Check size={14} /> Print & Save Bill
            </button>
            <button
              onClick={() => {
                handleConfirmBill()
                showToast('WhatsApp digital bill dispatched to customer!')
              }}
              className="min-h-[46px] py-3 rounded-xl border border-white/20 text-white font-semibold text-xs hover:bg-white/5 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 size={14} /> Send WhatsApp
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Floating Jump-to-Checkout Pill */}
      {totalItems > 0 && (
        <div className="lg:hidden fixed bottom-[calc(4.4rem+env(safe-area-inset-bottom))] inset-x-4 z-30 flex justify-center pointer-events-none">
          <button
            type="button"
            onClick={() => document.getElementById('pos-checkout-ticket')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="pointer-events-auto w-full max-w-sm rounded-2xl bg-white text-black px-4 py-3 text-xs font-bold shadow-2xl flex items-center justify-between active:scale-95 transition-transform"
          >
            <span>{totalItems} item{totalItems > 1 ? 's' : ''} in bill · {formatINR(cartTotal)}</span>
            <span className="underline">View Ticket ↓</span>
          </button>
        </div>
      )}
    </main>
  )
}

