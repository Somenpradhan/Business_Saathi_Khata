import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserRound,
} from 'lucide-react'

type Navigate = (to: string) => void

export type LoginScreenProps = {
  onNavigate: Navigate
}

export type VerifyOtpScreenProps = {
  onNavigate: Navigate
}

export type SetupBusinessScreenProps = {
  onNavigate: Navigate
}

export type AdminScreenProps = {
  onNavigate: Navigate
}

function AccessBrand({ eyebrow }: { eyebrow: string }) {
  return (
    <div className="access-brand">
      <span className="access-brand-mark" aria-hidden="true"><Sparkles size={18} /></span>
      <div>
        <p>{eyebrow}</p>
        <strong>Briskode Business Saathi</strong>
      </div>
    </div>
  )
}

function DemoDisclosure() {
  return (
    <div className="access-demo-disclosure" role="note">
      <ShieldCheck size={16} />
      <span><strong>Demo experience</strong> — no credentials, OTPs, or business records are sent or stored.</span>
    </div>
  )
}

export function LoginScreen({ onNavigate }: LoginScreenProps) {
  const [mobile, setMobile] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onNavigate('/verify-otp')
  }

  return (
    <main className="access-screen">
      <section className="access-intro" aria-label="About Briskode Business Saathi">
        <AccessBrand eyebrow="Your calm business workspace" />
        <div className="access-intro-copy">
          <span className="access-kicker"><Sparkles size={14} /> Made for Indian businesses</span>
          <h1>Every sale, due, and decision—<em>clearer.</em></h1>
          <p>Keep your shop’s day moving with billing, inventory, customer dues, and a careful AI co-pilot in one place.</p>
        </div>
        <div className="access-trust-points">
          <span><CheckCircle2 size={16} /> Tenant-scoped records</span>
          <span><CheckCircle2 size={16} /> Confirm every financial draft</span>
          <span><CheckCircle2 size={16} /> English · हिन्दी · ଓଡ଼ିଆ</span>
        </div>
      </section>
      <section className="access-card-wrap">
        <form className="panel access-card" onSubmit={submit}>
          <div className="access-card-heading">
            <p className="panel-kicker">Welcome back</p>
            <h2>Sign in to your workspace</h2>
            <p>We’ll send a one-time code to verify your number.</p>
          </div>
          <label className="access-field">
            <span>Mobile number</span>
            <div className="access-input-shell"><Smartphone size={17} /><span>+91</span><input value={mobile} onChange={(event) => setMobile(event.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" autoComplete="tel" placeholder="98765 43210" aria-describedby="mobile-hint" required /></div>
          </label>
          <small id="mobile-hint" className="access-helper">Use any 10-digit number in this front-end demo.</small>
          <button className="button button-primary access-submit" type="submit">Continue with OTP <ArrowRight size={17} /></button>
          <DemoDisclosure />
          <p className="access-footer-copy">By continuing, you agree to use this demonstration workspace responsibly.</p>
        </form>
      </section>
    </main>
  )
}

export function VerifyOtpScreen({ onNavigate }: VerifyOtpScreenProps) {
  const [otp, setOtp] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onNavigate('/setup-business')
  }

  return (
    <main className="access-screen access-screen-compact">
      <section className="access-card-wrap">
        <form className="panel access-card access-single-card" onSubmit={submit}>
          <button className="access-back" type="button" onClick={() => onNavigate('/login')}><ArrowLeft size={16} /> Back</button>
          <span className="access-feature-icon"><KeyRound size={22} /></span>
          <div className="access-card-heading"><p className="panel-kicker">Verify securely</p><h2>Enter your one-time code</h2><p>In production, this comes from your verified mobile number. For the demo, enter any four digits.</p></div>
          <label className="access-field">
            <span>Four-digit OTP</span>
            <input className="otp-input" value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoComplete="one-time-code" placeholder="• • • •" aria-label="Four digit one-time password" required minLength={4} />
          </label>
          <button className="button button-primary access-submit" type="submit">Verify and continue <ArrowRight size={17} /></button>
          <button className="access-text-button" type="button">Resend code in 00:29</button>
          <DemoDisclosure />
        </form>
      </section>
    </main>
  )
}

export function SetupBusinessScreen({ onNavigate }: SetupBusinessScreenProps) {
  const [businessName, setBusinessName] = useState('Keshav General Store')
  const [city, setCity] = useState('Balasore, Odisha')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onNavigate('/dashboard')
  }

  return (
    <main className="access-screen access-screen-compact">
      <section className="access-card-wrap access-wide-wrap">
        <form className="panel access-card access-setup-card" onSubmit={submit}>
          <div className="access-card-heading"><p className="panel-kicker">Step 1 of 1 · Demo onboarding</p><h2>Set up your business context</h2><p>This information is shown only in this browser session for the prototype.</p></div>
          <div className="access-grid-fields">
            <label className="access-field"><span>Business name</span><div className="access-input-shell"><Building2 size={17} /><input value={businessName} onChange={(event) => setBusinessName(event.target.value)} required /></div></label>
            <label className="access-field"><span>City / location</span><div className="access-input-shell"><Mail size={17} /><input value={city} onChange={(event) => setCity(event.target.value)} required /></div></label>
            <label className="access-field"><span>Business type</span><select defaultValue="General retail"><option>General retail</option><option>Grocery & kirana</option><option>Pharmacy</option><option>Service business</option></select></label>
            <label className="access-field"><span>GSTIN <small>(optional)</small></span><div className="access-input-shell"><LockKeyhole size={17} /><input placeholder="22AAAAA0000A1Z5" /></div></label>
          </div>
          <div className="access-setup-note"><ShieldCheck size={16} /><p><strong>Before production:</strong> verify this data server-side and bind it to a tenant, role, and audit trail.</p></div>
          <button className="button button-primary access-submit" type="submit">Open my workspace <ArrowRight size={17} /></button>
        </form>
      </section>
    </main>
  )
}

export function AdminScreen({ onNavigate }: AdminScreenProps) {
  const auditEvents = [
    { title: 'Expense draft confirmed', detail: 'Keshav General Store · ₹1,500', time: 'Just now', status: 'Recorded' },
    { title: 'Low-stock alert created', detail: 'Fortune Sunflower Oil 1L', time: '14 min ago', status: 'Open' },
    { title: 'Workspace sign-in', detail: 'Priya K. · Owner role', time: 'Today, 6:02 PM', status: 'Verified' },
  ]

  return (
    <main className="admin-screen page-enter">
      <section className="page-heading admin-heading">
        <div><div className="eyebrow"><ShieldCheck size={13} /> Protected demo surface</div><h1>Platform administration</h1><p>Operational visibility for demo tenants. A production version requires server-verified platform-admin access.</p></div>
        <button className="button button-secondary" onClick={() => onNavigate('/dashboard')}><ArrowLeft size={16} /> Back to business</button>
      </section>
      <section className="admin-stat-grid" aria-label="Platform administration metrics">
        <article className="panel admin-stat"><UserRound size={20} /><span>Active demo tenants</span><strong>1</strong><small>Isolated front-end fixture</small></article>
        <article className="panel admin-stat"><ShieldCheck size={20} /><span>Protected actions</span><strong>4</strong><small>All require confirmation</small></article>
        <article className="panel admin-stat"><CheckCircle2 size={20} /><span>Audit events today</span><strong>12</strong><small>Demo-only event stream</small></article>
      </section>
      <section className="panel admin-audit-panel">
        <div className="panel-header"><div><p className="panel-kicker">Audit ledger</p><h2>Recent administrative events</h2></div><span className="status-chip pending-chip">Demo data</span></div>
        <div className="admin-audit-list">
          {auditEvents.map((event) => <div className="admin-audit-row" key={event.title}><span className="admin-event-mark"><ShieldCheck size={16} /></span><div><strong>{event.title}</strong><small>{event.detail}</small></div><time>{event.time}</time><span className="status-chip success-chip"><CheckCircle2 size={12} /> {event.status}</span></div>)}
        </div>
        <div className="admin-boundary-note"><LockKeyhole size={17} /><p><strong>Security boundary:</strong> this screen is a visual prototype; it does not grant permissions or reveal real tenant data.</p></div>
      </section>
    </main>
  )
}
