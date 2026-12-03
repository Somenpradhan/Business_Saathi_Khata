import React from 'react'
import { ShieldCheck } from 'lucide-react'

export function AdminDashboardPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8 space-y-5 lg:space-y-6 max-w-7xl w-full">
      <div className="pb-3 border-b border-white/10">
        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
          <ShieldCheck size={20} /> Briskode Platform Super Admin Panel
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5">
          Multi-tenant SaaS oversight: monitoring 542 registered shop tenants, ₹99/month subscriptions, and MongoDB database isolation.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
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
          <div className="text-xs text-neutral-400">Multi-Tenant Isolation</div>
          <div className="text-3xl font-bold text-emerald-400 font-mono">100% Secure</div>
          <div className="text-[11px] text-neutral-500">Zero cross-tenant data leakage detected</div>
        </div>
      </div>
    </main>
  )
}

