import React from 'react'
import { Package, Plus } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export function InventoryPage() {
  const { products, handleRestock, showToast } = useStore()

  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-5 lg:space-y-6 max-w-7xl w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Package size={20} /> Inventory & Stockroom Manager
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Real-time stock decrement upon billing, minimum restock thresholds, and distributor purchase ledger.
          </p>
        </div>
        <button
          onClick={() => showToast('Opened product addition modal')}
          className="min-h-[42px] sm:min-h-0 sm:h-8 px-4 rounded-xl sm:rounded-full bg-white text-black text-xs font-semibold hover:bg-neutral-200 flex items-center justify-center gap-1.5"
        >
          <Plus size={13} /> Add New SKU
        </button>
      </div>

      {/* Mobile Inventory Card List */}
      <div className="md:hidden space-y-3">
        {products.map((prod) => {
          const isLow = prod.stock <= prod.minStock
          return (
            <div key={prod.id} className="rounded-2xl border border-white/10 bg-neutral-950 p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white">{prod.name}</div>
                  <div className="text-[11px] text-neutral-500 font-mono mt-0.5">
                    {prod.category} · {prod.barcode}
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[10px] px-2.5 py-0.5 rounded-full font-mono font-medium ${
                    isLow ? 'bg-rose-500/15 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {isLow ? 'Low Stock' : 'Optimal'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl bg-neutral-900 border border-white/5 p-3 text-xs">
                <div>
                  <div className="text-[10px] text-neutral-500">Price</div>
                  <div className="font-mono font-semibold text-white">₹{prod.price}</div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-500">In Stock</div>
                  <div className="font-mono font-bold text-white">
                    {prod.stock} <span className="text-[10px] font-normal text-neutral-400">{prod.unit}</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-neutral-500">Min Alert</div>
                  <div className="font-mono text-neutral-300">{prod.minStock}</div>
                </div>
              </div>

              <button
                onClick={() => handleRestock(prod.id, 10)}
                className="w-full min-h-[42px] rounded-xl border border-white/15 bg-white/5 hover:bg-white hover:text-black text-xs font-semibold text-white transition-colors"
              >
                +10 Units Restock
              </button>
            </div>
          )
        })}
      </div>

      {/* Desktop Inventory Table */}
      <div className="hidden md:block rounded-2xl border border-white/10 bg-neutral-950 overflow-x-auto">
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
  )
}

