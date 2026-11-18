import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Menu,
  Mic,
  Play,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react'

export type LandingPageProps = {
  onNavigate: (to: string) => void
}

type ShowcaseRange = 'Week' | 'Month'

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [range, setRange] = useState<ShowcaseRange>('Week')
  const [previewActive, setPreviewActive] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrollProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0)
    }
    const scheduleProgress = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        updateProgress()
      })
    }
    updateProgress()
    window.addEventListener('scroll', scheduleProgress, { passive: true })
    return () => {
      window.removeEventListener('scroll', scheduleProgress)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const goTo = (path: string) => {
    setMenuOpen(false)
    onNavigate(path)
  }

  const chooseRange = (nextRange: ShowcaseRange) => {
    setRange(nextRange)
    setPreviewActive(true)
  }

  const heroScroll = Math.min(scrollProgress, 52)
  const heroMotion = reducedMotion ? undefined : { transform: `translateY(${-heroScroll * 1.75}px)`, opacity: Math.max(.3, 1 - scrollProgress / 78) }
  const dashboardMotion = reducedMotion ? undefined : { transform: `translateY(${-Math.min(scrollProgress, 42) * 2.2}px)` }

  return (
    <main className="landing-page">
      <a className="landing-skip-link" href="#top">Skip to main content</a>
      <div className="landing-progress" aria-hidden="true"><span style={{ width: `${scrollProgress}%` }} /></div>
      <header className="landing-nav">
        <button className="landing-brand" onClick={() => goTo('/')} aria-label="Briskode Business Saathi home">
          <span className="landing-brand-mark"><span /></span>
          <span>briskode<span>saathi</span></span>
        </button>
        <nav className="landing-links" aria-label="Main navigation">
          <button onClick={() => scrollToSection('product')}>Product</button>
          <button onClick={() => scrollToSection('voice-ai')}>Voice AI</button>
          <button onClick={() => scrollToSection('how-it-works')}>How it works</button>
          <button onClick={() => scrollToSection('story')}>Story</button>
        </nav>
        <div className="landing-nav-actions">
          <button className="landing-signin" onClick={() => goTo('/login')}>Sign in</button>
          <button className="landing-nav-cta" onClick={() => goTo('/login')}>Start free <ArrowRight size={15} /></button>
          <button className="landing-mobile-menu" onClick={() => setMenuOpen((value) => !value)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && <nav className="landing-mobile-links" aria-label="Mobile navigation"><button onClick={() => { scrollToSection('product'); setMenuOpen(false) }}>Product</button><button onClick={() => { scrollToSection('voice-ai'); setMenuOpen(false) }}>Voice AI</button><button onClick={() => { scrollToSection('how-it-works'); setMenuOpen(false) }}>How it works</button><button onClick={() => { scrollToSection('story'); setMenuOpen(false) }}>Story</button><button onClick={() => goTo('/login')}>Sign in</button></nav>}
      </header>

      <section className="landing-hero" id="top">
        <div className="landing-grain" aria-hidden="true" />
        <div className="landing-hero-copy landing-motion-item" style={heroMotion}>
          <button className="landing-announcement" onClick={() => scrollToSection('voice-ai')}><span><Sparkles size={13} /></span> New — Saathi AI now understands English, हिन्दी, and ଓଡ଼ିଆ <ChevronRight size={14} /></button>
          <p className="landing-eyebrow">BUSINESS OPERATING SYSTEM · BUILT FOR INDIA</p>
          <h1>Every business moment.<br />One clear <em>overview.</em></h1>
          <p className="landing-hero-lead">Turn the rush of your day into a calm, confident view of sales, stock, dues, and the next best action.</p>
          <div className="landing-hero-actions">
            <button className="landing-primary-cta" onClick={() => goTo('/login')}>Start your workspace <ArrowRight size={17} /></button>
            <button className="landing-secondary-cta" onClick={() => goTo('/dashboard')}>Explore the demo <Play size={15} /></button>
          </div>
          <div className="landing-trust-row"><span><Check size={14} /> No card required</span><span><Check size={14} /> Your data, your business</span><span><Check size={14} /> Confirm every AI draft</span></div>
        </div>
        <div className="landing-hero-orbit" aria-hidden="true"><span className="landing-orbit-one" /><span className="landing-orbit-two" /><span className="landing-orbit-dot one" /><span className="landing-orbit-dot two" /></div>
      </section>

      <section className="landing-showcase-section" id="product" aria-labelledby="showcase-heading">
        <div className="landing-section-intro landing-motion-item">
          <p className="landing-eyebrow">ONE CALM COMMAND CENTER</p>
          <h2 id="showcase-heading">See your whole business<br />without losing the details.</h2>
          <p>Briskode Saathi keeps sales, spend, people, stock, and decisions in one focused working view.</p>
        </div>
        <div className="landing-dashboard-parallax" style={dashboardMotion}>
        <div className={`landing-dashboard-showcase ${previewActive ? 'is-interacted' : ''}`}>
          <div className="landing-dashboard-topbar"><div className="landing-preview-brand"><span className="landing-preview-mark" /><strong>briskode<span>saathi</span></strong></div><div className="landing-preview-search">Search your business… <kbd>⌘ K</kbd></div><span className="landing-preview-avatar">PK</span></div>
          <div className="landing-dashboard-body">
            <aside className="landing-preview-sidebar" aria-hidden="true"><span className="active" /><span /><span /><span /><span /><span /></aside>
            <div className="landing-preview-main">
              <div className="landing-preview-heading"><div><small>LIVE BUSINESS PULSE</small><h3>Good evening, Priya</h3><p>Here’s your business in one view.</p></div><button onClick={() => goTo('/ai-assistant')}><Sparkles size={13} /> Ask Saathi</button></div>
              <div className="landing-preview-kpis"><PreviewMetric label="Sales" value={range === 'Week' ? '₹86.4k' : '₹3.21L'} trend="+12.8%" tone="blue" /><PreviewMetric label="Expenses" value={range === 'Week' ? '₹18.7k' : '₹72.8k'} trend="−2.1%" tone="orange" /><PreviewMetric label="Profit" value={range === 'Week' ? '₹32.6k' : '₹1.19L'} trend="+18.2%" tone="green" /></div>
              <div className="landing-preview-grid"><article className="landing-preview-chart"><div className="landing-preview-card-head"><div><small>REVENUE RHYTHM</small><strong>Sales overview</strong></div><div className="landing-preview-range" role="group" aria-label="Preview period"><button className={range === 'Week' ? 'is-active' : ''} onClick={() => chooseRange('Week')}>Week</button><button className={range === 'Month' ? 'is-active' : ''} onClick={() => chooseRange('Month')}>Month</button></div></div><div className="landing-preview-chart-total"><strong>{range === 'Week' ? '₹86,420' : '₹3,21,800'}</strong><span><TrendingUp size={12} />12.8%</span></div><svg viewBox="0 0 520 170" preserveAspectRatio="none" aria-label="Illustrative sales chart"><defs><linearGradient id="landingChartFill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8267ff" stopOpacity=".4" /><stop offset="1" stopColor="#8267ff" stopOpacity="0" /></linearGradient></defs>{[35, 77, 119, 160].map((y) => <line key={y} x1="0" x2="520" y1={y} y2={y} />)}<path d={range === 'Week' ? 'M0 145 C40 137 66 123 96 133 S145 103 178 112 S218 68 252 78 S295 114 328 92 S380 53 415 67 S458 16 520 38 L520 170 L0 170Z' : 'M0 150 C42 131 65 141 96 114 S149 121 180 82 S222 109 252 88 S304 45 335 71 S377 32 416 56 S458 22 520 25 L520 170 L0 170Z'} fill="url(#landingChartFill)" /><path d={range === 'Week' ? 'M0 145 C40 137 66 123 96 133 S145 103 178 112 S218 68 252 78 S295 114 328 92 S380 53 415 67 S458 16 520 38' : 'M0 150 C42 131 65 141 96 114 S149 121 180 82 S222 109 252 88 S304 45 335 71 S377 32 416 56 S458 22 520 25'} fill="none" stroke="#a794ff" strokeWidth="3" /></svg></article><article className="landing-preview-brief"><div><small>SAATHI AI</small><strong>What can I help with?</strong></div><span className="landing-wave"><i /><i /><i /><i /><i /></span><p>“Who has a pending due?”</p><button onClick={() => goTo('/ai-assistant')}><Mic size={14} /> Try voice demo</button></article></div>
            </div>
          </div>
          <button className="landing-showcase-caption" onClick={() => goTo('/dashboard')}>Explore the interactive business demo <ArrowRight size={15} /></button>
        </div>
        </div>
      </section>

      <section className="landing-voice-section" id="voice-ai" aria-labelledby="voice-heading">
        <div className="landing-voice-card">
          <div className="landing-voice-orb" aria-hidden="true"><span /><Mic size={32} /><i /><i /><i /><i /><i /></div>
          <div className="landing-voice-copy"><p className="landing-eyebrow">SAATHI AI · FRONTEND DEMO</p><h2 id="voice-heading">Speak naturally.<br />Stay in control.</h2><p>Ask for sales, customer dues, low stock, or prepare an editable draft. Every financial action stays pending until you review and confirm it.</p><div className="landing-voice-points"><span><ShieldCheck size={16} /> Clear draft before action</span><span><Zap size={16} /> English, Hindi & Odia prompts</span><span><Clock3 size={16} /> Browser-only microphone demo</span></div><button className="landing-primary-cta light" onClick={() => goTo('/ai-assistant')}>Meet Saathi AI <ArrowRight size={17} /></button></div>
        </div>
      </section>

      <section className="landing-how-section" id="how-it-works" aria-labelledby="how-heading">
        <div className="landing-section-intro"><p className="landing-eyebrow">A BETTER DAILY RHYTHM</p><h2 id="how-heading">Less switching. More knowing.</h2></div>
        <div className="landing-steps">
          <article className="landing-step"><span>01</span><div className="landing-step-icon"><BarChart3 size={20} /></div><h3>See the signal</h3><p>Bring sales, purchases, spend, due follow-ups, and stock signals into one trusted view.</p><button onClick={() => goTo('/dashboard')}>Open dashboard <ArrowRight size={15} /></button></article>
          <article className="landing-step"><span>02</span><div className="landing-step-icon"><Mic size={20} /></div><h3>Ask in your language</h3><p>Speak or type your question. Saathi makes its demo response and source context visible.</p><button onClick={() => goTo('/ai-assistant')}>Open Saathi <ArrowRight size={15} /></button></article>
          <article className="landing-step"><span>03</span><div className="landing-step-icon"><CircleDollarSign size={20} /></div><h3>Confirm with clarity</h3><p>Review an editable draft before it can affect the local demonstration workspace.</p><button onClick={() => goTo('/ai-assistant')}>Try a draft <ArrowRight size={15} /></button></article>
        </div>
      </section>

      <section className="landing-story-section" id="story" aria-labelledby="story-heading">
        <div className="landing-story-label"><span>ILLUSTRATIVE PRODUCT STORY</span><span>01 / 01</span></div>
        <blockquote id="story-heading">“The goal isn’t more dashboards. It’s the moment a busy owner can finally see what matters <em>next.</em>”</blockquote>
        <div className="landing-story-foot"><div className="landing-story-avatar">BS</div><div><strong>Built for the everyday pace of small business</strong><span>Illustrative interface narrative · not a customer testimonial</span></div><button onClick={() => scrollToSection('contact')}>See what’s next <ArrowRight size={15} /></button></div>
      </section>

      <section className="landing-final-cta" id="contact">
        <p className="landing-eyebrow">READY WHEN YOU ARE</p>
        <h2>Run your business with<br /><em>more clarity.</em></h2>
        <p>Start with the live frontend demonstration, then connect the services your business needs.</p>
        <div><button className="landing-primary-cta" onClick={() => goTo('/login')}>Start your workspace <ArrowRight size={17} /></button><button className="landing-secondary-cta on-dark" onClick={() => goTo('/dashboard')}>See the dashboard</button></div>
      </section>
      <footer className="landing-footer"><button className="landing-brand" onClick={() => goTo('/')}><span className="landing-brand-mark"><span /></span><span>briskode<span>saathi</span></span></button><p>© 2026 Briskode Business Saathi · Frontend demonstration</p><button onClick={() => scrollToSection('top')}>Back to top ↑</button></footer>
    </main>
  )
}

function PreviewMetric({ label, value, trend, tone }: { label: string; value: string; trend: string; tone: 'blue' | 'orange' | 'green' }) {
  return <div className={`landing-preview-metric ${tone}`}><span>{label}</span><strong>{value}</strong><small>{trend}</small></div>
}

export default LandingPage
