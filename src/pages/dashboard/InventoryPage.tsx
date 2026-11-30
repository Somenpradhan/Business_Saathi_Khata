import React from 'react'
import { Package, Plus } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export function InventoryPage() {
  const { products, handleRestock, showToast } = useStore()

  return (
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
  )
}

