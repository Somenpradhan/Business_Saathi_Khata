import React from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { LandingPage } from './LandingPage'
import { StoreProvider } from './context/StoreContext'
import { DashboardLayout } from './components/DashboardLayout'
import { OverviewPage } from './pages/dashboard/OverviewPage'
import { BillingPosPage } from './pages/dashboard/BillingPosPage'
import { SmartUdharPage } from './pages/dashboard/SmartUdharPage'
import { InventoryPage } from './pages/dashboard/InventoryPage'
import { AiAssistantPage } from './pages/dashboard/AiAssistantPage'
import { ReportsPage } from './pages/dashboard/ReportsPage'
import { AdminDashboardPage } from './pages/dashboard/AdminDashboardPage'

export type {
  SupportedLang,
  Product,
  UdharCustomer,
  CartItem,
  VoiceIntent,
  Invoice,
} from './context/StoreContext'

export default function App() {
  const navigate = useNavigate()

  return (
    <StoreProvider>
      <Routes>
        <Route path="/" element={<LandingPage onNavigate={navigate} />} />

        {/* Individual Dashboard Routes sharing Sidebar, Topbar & Modals */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<OverviewPage />} />
          <Route path="/billing" element={<BillingPosPage />} />
          <Route path="/billing/new" element={<BillingPosPage />} />
          <Route path="/udhar" element={<SmartUdharPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/products" element={<InventoryPage />} />
          <Route path="/ai-assistant" element={<AiAssistantPage />} />
          <Route path="/assistant" element={<AiAssistantPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </StoreProvider>
  )
}
