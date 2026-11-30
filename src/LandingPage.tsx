import React, { useState, useRef, useEffect } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
  type MotionValue,
} from 'framer-motion'
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Sparkles,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Check,
  TrendingUp,
  ShieldCheck,
  Zap,
  Layers,
  BarChart2,
  Lock,
  ArrowUpRight,
  Mail,
  Building2,
  Send,
  HelpCircle,
  Receipt,
  Wallet,
  Package,
  Mic,
  Store,
  ShoppingCart,
  Phone,
  Activity,
  LayoutDashboard,
  Users,
  Search,
  Bell,
  Calendar,
  Smartphone,
  Star,
  IndianRupee,
} from 'lucide-react'
import { api } from './lib/api'

export type LandingPageProps = {
  onNavigate?: (to: string) => void
}

// Word component for scroll-driven word reveal in Section 2
function ScrollWord({
  word,
  index,
  total,
  scrollYProgress,
}: {
  word: string
  index: number
  total: number
  scrollYProgress: MotionValue<number>
}) {
  const start = index / total
  const end = (index + 1) / total
  const opacity = useTransform(scrollYProgress, [start, end], [0.2, 1])
  const color = useTransform(scrollYProgress, [start, end], [
    'hsl(0 0% 35%)',
    'hsl(0 0% 100%)',
  ])

  return (
    <motion.span
      style={{ opacity, color }}
      className="mr-[0.3em] inline-block font-medium select-none"
    >
      {word}
    </motion.span>
  )
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  // Navigation & Modals state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [signInOpen, setSignInOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)
  const [changelogOpen, setChangelogOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [authName, setAuthName] = useState('')
  const [authBusinessName, setAuthBusinessName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPhone, setAuthPhone] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(false)
  const [authSuccess, setAuthSuccess] = useState(false)
  const [contactForm, setContactForm] = useState({ name: '', phone: '', city: '', message: '' })
  const [contactSent, setContactSent] = useState(false)

  // Video state
  const [isMuted, setIsMuted] = useState(true)
  const [isPlaying, setIsPlaying] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Ensure video autoplay starts reliably across all browsers without getting blocked
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    video.defaultMuted = true
    video.muted = true
    video.playsInline = true

    const playPromise = video.play()
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true)
        })
        .catch(() => {
          // Fallback: If browser enforces user-gesture restriction, start on first scroll or click
          const handleFirstGesture = () => {
            if (videoRef.current) {
              videoRef.current.muted = true
              videoRef.current.play().catch(() => {})
            }
            window.removeEventListener('scroll', handleFirstGesture)
            window.removeEventListener('click', handleFirstGesture)
            window.removeEventListener('touchstart', handleFirstGesture)
          }
          window.addEventListener('scroll', handleFirstGesture, { passive: true })
          window.addEventListener('click', handleFirstGesture)
          window.addEventListener('touchstart', handleFirstGesture, { passive: true })
        })
    }
  }, [])

  // FAQ accordion state
  const [activeFaq, setActiveFaq] = useState<number | null>(null)

  // Section references for scroll effects
  const heroSectionRef = useRef<HTMLDivElement>(null)
  const testimonialContainerRef = useRef<HTMLDivElement>(null)

  // Parallax scroll effects for Hero
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  })

  // Hero text: y: [0, -200], opacity: [1, 0] fades over first 50%
  const heroTextY = useTransform(heroScrollProgress, [0, 1], [0, -200])
  const heroTextOpacity = useTransform(heroScrollProgress, [0, 0.5], [1, 0])

  // Dashboard image: y: [0, -250]
  const dashboardY = useTransform(heroScrollProgress, [0, 1], [0, -250])

  // Scroll-driven word reveal for Testimonial
  const { scrollYProgress: testimonialScrollProgress } = useScroll({
    target: testimonialContainerRef,
    offset: ['start end', 'end center'],
  })

  const testimonialText =
    'Briskode Business Saathi revolutionized how we handle financial insights using smart analytics. We are now driving better outcomes quicker than we ever imagined! Briskode Business Saathi revolutionized how we handle financial insights using smart analytics.'
  const testimonialWords = testimonialText.split(' ')

  const toggleVideoPlayback = () => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    } else {
      videoRef.current.play()
      setIsPlaying(true)
    }
  }

  const toggleVideoSound = () => {
    if (!videoRef.current) return
    videoRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }

  // Cinematic Flash Open / Warp State
  const [isWarpEntering, setIsWarpEntering] = useState(false)

  const triggerWarpEnter = (path = '/dashboard') => {
    setIsWarpEntering(true)
    setTimeout(() => {
      handleNavigate(path)
    }, 650)
  }

  const handleNavigate = (path: string) => {
    if (onNavigate) {
      onNavigate(path)
    } else {
      window.location.href = path
    }
  }

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false)
    setServicesOpen(false)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-x-hidden selection:bg-foreground selection:text-background">
      {/* ============================================================ */}
      {/* SECTION 1: HERO (Full viewport height, overflow-hidden)     */}
      {/* ============================================================ */}
      <section
        ref={heroSectionRef}
        id="hero"
        className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-0"
      >
        {/* Navbar — horizontal, padded px-8 md:px-28 py-4 */}
        <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-background/80 border-b border-border/40">
          <nav className="flex items-center justify-between px-8 md:px-28 py-4 w-full">
            {/* Left: Logo image + "Briskode Saathi" text + nav links */}
            <div className="flex items-center gap-12 md:gap-20">
              <a
                href="#hero"
                className="flex items-center gap-3 group focus:outline-none"
                onClick={(e) => {
                  e.preventDefault()
                  scrollTo('hero')
                }}
              >
                <div className="relative w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-card border border-border/60 transition-transform duration-300 group-hover:scale-105">
                  <img
                    src="/logo.png"
                    alt="Briskode Business Saathi logo"
                    className="w-5 h-5 object-contain"
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-bold tracking-tight text-foreground flex items-center gap-1.5">
                    briskode<span className="text-muted-foreground font-medium">saathi</span>
                  </span>
                </div>
              </a>

              {/* Nav links (hidden on mobile, gap-1 between links, gap-12 md:gap-20 between logo and links) */}
              <div className="hidden md:flex items-center gap-1">
                <button
                  onClick={() => scrollTo('hero')}
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                >
                  Home
                </button>

                {/* Services with ChevronDown icon */}
                <div
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <button
                    onClick={() => {
                      setServicesOpen(!servicesOpen)
                      scrollTo('services')
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors focus:outline-none"
                    aria-expanded={servicesOpen}
                  >
                    Services
                    <ChevronDown
                      size={14}
                      className={`transition-transform duration-200 ${
                        servicesOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18 }}
                        className="absolute top-full left-0 mt-2 w-84 rounded-xl bg-card/95 backdrop-blur-xl border border-border/80 p-2 shadow-2xl z-50"
                      >
                        <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2">
                          Business Saathi Modules
                        </div>
                        <button
                          onClick={() => {
                            setServicesOpen(false)
                            scrollTo('services')
                          }}
                          className="w-full text-left flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                        >
                          <div className="p-2 rounded-md bg-white/5 border border-border group-hover:border-foreground/30 text-foreground transition-colors">
                            <Receipt size={16} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground flex items-center gap-1.5">
                              Billing & GST Invoices
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/10 text-foreground font-mono">POS</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-snug mt-0.5">
                              Fast counter billing, GST/Non-GST invoices & WhatsApp share.
                            </p>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setServicesOpen(false)
                            scrollTo('services')
                          }}
                          className="w-full text-left flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                        >
                          <div className="p-2 rounded-md bg-white/5 border border-border group-hover:border-foreground/30 text-foreground transition-colors">
                            <Wallet size={16} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground">
                              Smart Udhar Khata
                            </div>
                            <p className="text-xs text-muted-foreground leading-snug mt-0.5">
                              Customer credit ledgers, automatic balance & dues tracking.
                            </p>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setServicesOpen(false)
                            scrollTo('services')
                          }}
                          className="w-full text-left flex items-start gap-3 p-2.5 rounded-lg hover:bg-white/5 transition-colors group"
                        >
                          <div className="p-2 rounded-md bg-white/5 border border-border group-hover:border-foreground/30 text-foreground transition-colors">
                            <Mic size={16} />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-foreground flex items-center gap-1.5">
                              Saathi AI Voice Assistant
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-mono">Odia/Hindi/EN</span>
                            </div>
                            <p className="text-xs text-muted-foreground leading-snug mt-0.5">
                              Hands-free spoken billing & expense queries with draft confirmation.
                            </p>
                          </div>
                        </button>

                        <div className="border-t border-border/40 my-1 pt-1">
                          <button
                            onClick={() => {
                              setServicesOpen(false)
                              handleNavigate('/dashboard')
                            }}
                            className="w-full text-xs font-medium text-muted-foreground hover:text-foreground flex items-center justify-between px-3 py-2 rounded-md hover:bg-white/5 transition-colors"
                          >
                            <span>Open Owner Web Dashboard</span>
                            <ArrowUpRight size={13} />
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  onClick={() => scrollTo('reviews')}
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                >
                  Reviews
                </button>
                <button
                  onClick={() => setContactOpen(true)}
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
                >
                  Contact us
                </button>
              </div>
            </div>

            {/* Right: "Sign In" button — solid white background, black text, rounded-lg text-sm font-semibold */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setAuthMode('signin')
                  setSignInOpen(true)
                }}
                className="bg-foreground text-background rounded-lg text-sm font-semibold px-4 py-2 hover:opacity-90 transition-opacity focus:outline-none"
              >
                Sign In
              </button>

              {/* Mobile Menu Toggle Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </nav>

          {/* Mobile Navigation Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-b border-border bg-card/95 px-8 py-5 space-y-3"
              >
                <button
                  onClick={() => scrollTo('hero')}
                  className="block w-full text-left py-2 text-sm font-medium text-foreground"
                >
                  Home
                </button>
                <button
                  onClick={() => scrollTo('services')}
                  className="block w-full text-left py-2 text-sm font-medium text-foreground"
                >
                  Services & Modules
                </button>
                <button
                  onClick={() => scrollTo('reviews')}
                  className="block w-full text-left py-2 text-sm font-medium text-foreground"
                >
                  Reviews
                </button>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false)
                    setContactOpen(true)
                  }}
                  className="block w-full text-left py-2 text-sm font-medium text-foreground"
                >
                  Contact us
                </button>
                <div className="pt-2 border-t border-border flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false)
                      handleNavigate('/dashboard')
                    }}
                    className="w-full py-2.5 rounded-lg border border-border text-center text-sm font-medium text-foreground"
                  >
                    Launch Owner Dashboard
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Hero Content — centered column, mt-16 md:mt-20 px-4 */}
        <motion.div
          style={{ opacity: heroTextOpacity }}
          className="relative z-20 flex flex-col items-center text-center mt-16 md:mt-20 px-4 max-w-4xl mx-auto"
        >
          {/* Tag pill: A "liquid glass" styled pill (.liquid-glass) with inner "New" badge + text */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0 }}
            onClick={() => setChangelogOpen(true)}
            className="liquid-glass inline-flex items-center gap-2 px-3 py-2 rounded-lg mb-6 cursor-pointer hover:bg-white/[0.03] transition-all group focus:outline-none"
            aria-label="Say Hello to Saathi AI Voice v3.2 release notes"
          >
            <span className="bg-foreground text-background rounded-md text-sm font-medium px-2 py-0.5">
              New
            </span>
            <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground/90 transition-colors">
              Say Hello to Corewave v3.2 · Saathi Voice AI
            </span>
            <ArrowRight size={13} className="text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
          </motion.button>

          {/* Title: text-5xl md:text-7xl, tracking-[-2px], font-medium, leading-tight md:leading-[1.15] mb-3. Text: "Your Insights." / "One Clear Overview." — the word "Overview" is in Instrument Serif italic */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl tracking-[-2px] font-medium leading-tight md:leading-[1.15] mb-3 text-foreground"
          >
            Your Insights.{' '}
            <br className="hidden sm:inline" />
            One Clear <span className="font-serif italic font-normal">Overview.</span>
          </motion.h1>

          {/* Subtitle: text-lg font-normal leading-6 opacity-90 mb-8, color uses CSS variable --hero-subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ color: 'hsl(var(--hero-subtitle))' }}
            className="text-lg font-normal leading-6 opacity-90 mb-8 max-w-2xl"
          >
            Neuralyn helps teams track metrics, goals,<br />and progress with precision.
          </motion.p>

          {/* CTA Button: "Get Started for Free" — opens Sign In modal */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setAuthMode('signin')
                setSignInOpen(true)
              }}
              className="bg-foreground text-background rounded-full px-8 py-3.5 text-base font-medium shadow-2xl hover:bg-neutral-100 transition-colors focus:outline-none flex items-center gap-2 group"
            >
              <span>Get Started for Free</span>
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>
        </motion.div>

        {/* Dashboard + Video Area — full viewport width using w-screen with marginLeft: calc(-50vw + 50%) trick */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative w-screen aspect-video max-h-[820px] mt-8 md:mt-12 overflow-hidden flex items-center justify-center"
          style={{ marginLeft: 'calc(-50vw + 50%)' }}
        >
          {/* Background video: absolutely positioned inset-0 w-full h-full object-cover */}
          <video
            ref={videoRef}
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260307_083826_e938b29f-a43a-41ec-a153-3d4730578ab8.mp4"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Video Controls (Floating discreet overlay) */}
          <div className="absolute top-6 right-6 z-40 flex items-center gap-2">
            <button
              onClick={toggleVideoSound}
              className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-xs font-medium text-white/80 hover:text-white hover:bg-black/80 transition-all flex items-center gap-1.5"
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{isMuted ? 'Sound off' : 'Sound on'}</span>
            </button>
            <button
              onClick={toggleVideoPlayback}
              className="p-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white/80 hover:text-white hover:bg-black/80 transition-all"
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            </button>
          </div>

          {/* Transparent Frosted Glass Dashboard Window (Matching Finlytic Reference) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 px-3 md:px-6">
            <motion.div
              onClick={() => triggerWarpEnter('/dashboard')}
              whileHover={{ scale: 1.012, y: -4 }}
              whileTap={{ scale: 0.988 }}
              className="max-w-5xl w-full rounded-2xl md:rounded-3xl overflow-hidden pointer-events-auto border border-white/15 bg-black/35 backdrop-blur-md shadow-[0_30px_90px_rgba(0,0,0,0.7)] hover:border-white/30 transition-all duration-300 cursor-pointer group relative"
            >
              {/* Top Glass Header Bar */}
              <div className="h-14 px-5 md:px-6 bg-black/25 border-b border-white/10 flex items-center justify-between backdrop-blur-sm">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-lg bg-white text-black font-black text-xs flex items-center justify-center shadow-sm">
                      S
                    </div>
                    <span className="font-semibold text-sm tracking-tight text-white">
                      briskode<span className="text-neutral-400 font-normal">saathi</span>
                    </span>
                  </div>
                  <h3 className="hidden sm:inline-block text-base font-semibold text-white tracking-tight pl-6 border-l border-white/10">
                    Dashboard Overview
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/30 border border-white/10 text-xs text-neutral-400">
                    <Search size={13} className="text-neutral-500" />
                    <span>Search anything...</span>
                  </div>
                  <button className="p-2 rounded-xl bg-black/30 border border-white/10 text-neutral-400 hover:text-white transition-colors">
                    <Bell size={14} />
                  </button>
                  <div className="h-8 w-8 rounded-full bg-white/15 border border-white/20 flex items-center justify-center text-xs font-bold text-white">
                    PK
                  </div>
                </div>
              </div>

              {/* Window Body: Translucent Left Sidebar + Real Activity Logs Table */}
              <div className="flex flex-col md:flex-row min-h-[440px] md:min-h-[460px] bg-black/15 text-left">
                {/* Left Translucent Sidebar */}
                <aside className="w-full md:w-56 bg-black/25 border-b md:border-b-0 md:border-r border-white/10 p-4 flex flex-col justify-between shrink-0">
                  <div className="space-y-4">
                    {/* Section: General */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider px-2 font-mono">
                        General
                      </div>
                      <div className="space-y-0.5">
                        <div className="px-3 py-2 rounded-xl bg-white/15 text-white font-medium text-xs flex items-center gap-2.5 shadow-sm">
                          <LayoutDashboard size={14} className="text-white" />
                          <span>Overview</span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <BarChart2 size={14} />
                          <span>Reports</span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <Wallet size={14} />
                          <span>Smart Udhar</span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <Receipt size={14} />
                          <span>Billing POS</span>
                        </div>
                      </div>
                    </div>

                    {/* Section: Metrics */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider px-2 font-mono">
                        Metrics
                      </div>
                      <div className="space-y-0.5">
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <Activity size={14} />
                          <span>Insights</span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <Mic size={14} />
                          <span>Saathi Voice AI</span>
                        </div>
                      </div>
                    </div>

                    {/* Section: Store Ops */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider px-2 font-mono">
                        Store Ops
                      </div>
                      <div className="space-y-0.5">
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <Package size={14} />
                          <span>Inventory (156)</span>
                        </div>
                        <div className="px-3 py-1.5 rounded-xl text-neutral-400 text-xs flex items-center gap-2.5 hover:text-white hover:bg-white/5 transition-colors">
                          <Bell size={14} />
                          <span>Stock Alerts (3)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 px-2 text-xs text-neutral-400 space-y-1.5 hidden md:block">
                    <div className="flex items-center gap-2 text-neutral-300 font-medium">
                      <Store size={13} />
                      <span className="truncate">Keshav General Store</span>
                    </div>
                    <div className="text-[10px] text-neutral-500 font-mono">Priya K. · Balasore</div>
                  </div>
                </aside>

                {/* Main Content: Recent Activity Logs Table */}
                <div className="flex-1 p-5 md:p-6 space-y-4 overflow-hidden">
                  {/* Table Header Row */}
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="space-y-0.5">
                      <h4 className="text-sm md:text-base font-semibold text-white tracking-tight">
                        Recent Activity Logs
                      </h4>
                      <p className="text-[11px] text-neutral-400">
                        Real-time multi-tenant retail transactions and ledger events
                      </p>
                    </div>
                    <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/30 border border-white/10 text-xs text-neutral-400">
                      <Search size={12} className="text-neutral-500" />
                      <span>Search...</span>
                    </div>
                  </div>

                  {/* Transparent Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-[10px] uppercase font-mono tracking-wider text-neutral-400 border-b border-white/10">
                          <th className="pb-2.5 font-medium">Timestamp</th>
                          <th className="pb-2.5 font-medium">Status</th>
                          <th className="pb-2.5 font-medium">Source / Party</th>
                          <th className="pb-2.5 font-medium">Event Type</th>
                          <th className="pb-2.5 font-medium text-right">Amount</th>
                          <th className="pb-2.5 font-medium text-right">State</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {[
                          {
                            time: '2026-11-18 10:24',
                            status: 'Paid',
                            statusColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
                            source: 'Ramesh Babu (Walk-in)',
                            type: 'POS Cash Ticket',
                            amount: '₹347.00',
                            state: 'Validated',
                          },
                          {
                            time: '2026-11-18 09:50',
                            status: 'In Queue',
                            statusColor: 'bg-amber-500/15 text-amber-300 border-amber-500/20',
                            source: 'Anita Kirana Bhander',
                            type: 'Smart Udhar Credit',
                            amount: '₹1,200.00',
                            state: 'Updated',
                          },
                          {
                            time: '2026-11-18 09:30',
                            status: 'Processed',
                            statusColor: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/20',
                            source: 'Meera Sahu',
                            type: 'Voice AI Intent (Odia)',
                            amount: '₹200.00',
                            state: 'Confirmed',
                          },
                          {
                            time: '2026-11-18 09:10',
                            status: 'Paid',
                            statusColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
                            source: 'Subrat Patnaik',
                            type: 'UPI Instant Settlement',
                            amount: '₹580.00',
                            state: 'Settled',
                          },
                          {
                            time: '2026-11-18 08:45',
                            status: 'In Queue',
                            statusColor: 'bg-amber-500/15 text-amber-300 border-amber-500/20',
                            source: 'Fortune Sunflower Oil',
                            type: 'Low Stock Auto-Restock',
                            amount: '4 Units Left',
                            state: 'Alert Sent',
                          },
                          {
                            time: '2026-11-18 08:15',
                            status: 'Paid',
                            statusColor: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/20',
                            source: 'Rakesh Kumar Mohanty',
                            type: 'Udhar Partial Repay',
                            amount: '₹800.00',
                            state: 'Validated',
                          },
                        ].map((row, i) => (
                          <tr
                            key={i}
                            className="hover:bg-white/[0.04] transition-colors group/row text-neutral-300"
                          >
                            <td className="py-2.5 font-mono text-[11px] text-neutral-400">{row.time}</td>
                            <td className="py-2.5">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium border ${row.statusColor}`}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="py-2.5 text-white font-medium">{row.source}</td>
                            <td className="py-2.5 text-neutral-400">{row.type}</td>
                            <td className="py-2.5 text-right font-mono font-medium text-white">{row.amount}</td>
                            <td className="py-2.5 text-right text-[11px] text-neutral-400">{row.state}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Centered Flash Open Live Workspace Callout (Translucent Glass Overlay) */}
              <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-3 z-30 pointer-events-none">
                <div className="px-6 py-3 rounded-full bg-white text-black font-bold text-xs tracking-wide flex items-center gap-2 shadow-[0_0_50px_rgba(255,255,255,0.7)] group-hover:scale-105 transition-transform duration-200">
                  <Sparkles size={14} className="text-black" />
                  <span>FLASH OPEN LIVE WORKSPACE</span>
                  <ArrowRight size={14} />
                </div>
                <span className="text-xs text-white/90 font-mono tracking-wide bg-black/40 px-3 py-1 rounded-full border border-white/10 backdrop-blur-md">
                  Click to launch Keshav General Store POS & Saathi Voice Assistant
                </span>
              </div>
            </motion.div>
          </div>

          {/* Bottom gradient fade: Absolutely positioned at bottom of section, h-40, gradient from background to transparent, z-30, pointer-events-none */}
          <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-background via-background/80 to-transparent z-30 pointer-events-none" />
        </motion.div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 2: TESTIMONIAL (min-h-screen, centered)             */}
      {/* ============================================================ */}
      <section
        ref={testimonialContainerRef}
        id="reviews"
        className="min-h-screen flex items-center justify-center py-24 md:py-32 px-8 md:px-28 relative z-20 border-t border-border/30 bg-background"
      >
        <div className="max-w-3xl mx-auto flex flex-col items-start gap-10">
          {/* Quote symbol image (w-14 h-10 object-contain) */}
          <motion.img
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5 }}
            src="/quote-symbol.png"
            alt="Quotation mark"
            className="w-14 h-10 object-contain"
          />

          {/* Testimonial text (text-4xl md:text-5xl font-medium leading-[1.2], wrapped in flex flex-wrap) */}
          <div className="text-4xl md:text-5xl font-medium leading-[1.2] flex flex-wrap tracking-[-1px]">
            {testimonialWords.map((word, index) => (
              <ScrollWord
                key={index}
                word={word}
                index={index}
                total={testimonialWords.length}
                scrollYProgress={testimonialScrollProgress}
              />
            ))}
            {/* Closing " quotation mark in text-muted-foreground ml-2 */}
            <span className="text-muted-foreground ml-2 font-serif select-none">"</span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 3: VISUAL HOW IT WORKS & FEATURE SHOWCASE            */}
      {/* ============================================================ */}
      <section className="py-24 px-8 md:px-28 border-t border-border/30 bg-background relative overflow-hidden">
        {/* Subtle dark glass radial highlight */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-white/[0.015] rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              <Zap size={12} className="text-foreground" />
              Easy Visual Guide
            </div>
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-foreground mb-3">
              Start in <span className="font-serif italic font-normal">3 Simple Steps</span>
            </h2>
            <p className="text-muted-foreground text-base max-w-md mx-auto">
              No training needed. Just follow the pictures.
            </p>
          </motion.div>

          {/* 3 Visual Step Cards with Pure-Black Bespoke 3D Illustrations */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-28">
            {[
              {
                step: '01',
                image: '/visual-step-1.jpg',
                icon: Smartphone,
                accent: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
                title: 'Open on Phone',
                subtitle: 'Enter shop name & mobile number',
              },
              {
                step: '02',
                image: '/visual-step-2.jpg',
                icon: Receipt,
                accent: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
                title: 'Scan & Send Bill',
                subtitle: 'Make bill & send on WhatsApp',
              },
              {
                step: '03',
                image: '/visual-step-3.jpg',
                icon: TrendingUp,
                accent: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
                title: 'See Daily Profit',
                subtitle: 'Track sales, Udhar & stock live',
              },
            ].map((item, i) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.12 }}
                  className="rounded-2xl border border-white/10 bg-black overflow-hidden group hover:border-white/25 transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full bg-black overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />
                    <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-xs font-semibold text-white/90">
                      STEP {item.step}
                    </span>
                  </div>
                  <div className="p-6 pt-3 flex items-center gap-4">
                    <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${item.accent}`}>
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground leading-snug">{item.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.subtitle}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* ── VISUAL FEATURES GRID (ID="SERVICES") ── */}
          <div id="services" className="scroll-mt-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-14"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                <Store size={12} className="text-foreground" />
                Everything For Your Shop
              </div>
              <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-foreground mb-3">
                See How Your Shop <span className="font-serif italic font-normal">Runs</span>
              </h2>
              <p className="text-muted-foreground text-base max-w-md mx-auto">
                Tap any card to open that tool right away.
              </p>
            </motion.div>

            {/* 2x2 Visual Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
              {[
                {
                  image: '/visual-pos.jpg',
                  icon: Receipt,
                  badge: 'POS BILLING',
                  title: 'Fast Counter Billing',
                  summary: 'Scan items, print thermal bills & share on WhatsApp in seconds.',
                  chips: ['3-Sec Bill', 'WhatsApp Share', 'Thermal Print'],
                  actionLabel: 'Create New Bill',
                  route: '/billing/new',
                  accentText: 'text-emerald-400',
                  accentBadge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
                },
                {
                  image: '/visual-udhar.jpg',
                  icon: Wallet,
                  badge: 'SMART UDHAR',
                  title: 'Digital Khata Ledger',
                  summary: 'Replace paper notebooks. Track customer dues with auto WhatsApp reminders.',
                  chips: ['Auto Reminders', 'Credit Limit', 'Full History'],
                  actionLabel: 'Open Udhar Khata',
                  route: '/udhar',
                  accentText: 'text-amber-400',
                  accentBadge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
                },
                {
                  image: '/visual-inventory.jpg',
                  icon: Package,
                  badge: 'STOCK CONTROL',
                  title: 'Live Stock & Alerts',
                  summary: 'Stock updates automatically on every bill. Get alerts before items run out.',
                  chips: ['Low-Stock Bell', 'Barcode Scan', 'Auto Deduct'],
                  actionLabel: 'Check Stock',
                  route: '/inventory',
                  accentText: 'text-sky-400',
                  accentBadge: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
                },
                {
                  image: '/visual-voice.jpg',
                  icon: Mic,
                  badge: 'VOICE AI',
                  title: 'Speak in Your Language',
                  summary: 'Speak in Odia, Hindi, or English. Saathi makes the bill or expense card for you.',
                  chips: ['Odia & Hindi', 'Tap to Confirm', 'Zero Typing'],
                  actionLabel: 'Try Voice Assistant',
                  route: '/ai-assistant',
                  accentText: 'text-purple-400',
                  accentBadge: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
                },
              ].map((card, i) => {
                const Icon = card.icon
                return (
                  <motion.div
                    key={card.badge}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    onClick={() => handleNavigate(card.route)}
                    className="rounded-2xl border border-white/10 bg-black overflow-hidden group hover:border-white/30 transition-all duration-300 cursor-pointer flex flex-col"
                  >
                    {/* 16:9 Pure Black 3D Visual */}
                    <div className="relative aspect-video w-full bg-black overflow-hidden">
                      <img
                        src={card.image}
                        alt={card.title}
                        className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/15 to-transparent pointer-events-none" />
                      <div className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border backdrop-blur-md text-[11px] font-semibold tracking-wider ${card.accentBadge}`}>
                        <Icon size={12} />
                        <span>{card.badge}</span>
                      </div>
                    </div>

                    {/* Minimal Shopkeeper-Friendly Card Content */}
                    <div className="p-6 pt-3 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold text-foreground">{card.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{card.summary}</p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                          {card.chips.map((chip) => (
                            <span
                              key={chip}
                              className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>

                        <div className={`inline-flex items-center gap-2 text-sm font-semibold ${card.accentText} group-hover:translate-x-1 transition-transform`}>
                          <span>{card.actionLabel}</span>
                          <ArrowRight size={14} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* ── VISUAL STATS BAR ── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-white/10 bg-card/80 p-6 md:p-8"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x divide-white/10">
              {[
                { icon: Store, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20', value: '500+', label: 'Active Shops' },
                { icon: Receipt, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20', value: '50K+', label: 'Bills Created' },
                { icon: IndianRupee, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20', value: '₹2Cr+', label: 'Sales Tracked' },
                { icon: Star, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20', value: '4.9/5', label: 'Shopkeeper Rating' },
              ].map((stat, i) => {
                const Icon = stat.icon
                return (
                  <div key={i} className="flex flex-col items-center text-center px-4">
                    <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center mb-3 ${stat.color}`}>
                      <Icon size={20} />
                    </div>
                    <span className="text-2xl md:text-3xl font-bold text-foreground">{stat.value}</span>
                    <span className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-medium">{stat.label}</span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 4: VISUAL QUICK ANSWERS (FAQ)                       */}
      {/* ============================================================ */}
      <section className="py-24 px-8 md:px-28 border-t border-border/30 bg-background">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-3">
              Common Questions
            </h2>
            <p className="text-muted-foreground text-sm">
              Quick answers in simple words.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                icon: Smartphone,
                iconColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
                q: 'Can I use this on both mobile and shop computer?',
                a: 'Yes! Bill customers on your shop computer and check daily sales, stock, and Udhar live from your mobile phone at home.',
              },
              {
                icon: Mic,
                iconColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
                q: 'Does Voice AI understand Odia and Hindi?',
                a: 'Yes. Speak naturally in Odia, Hindi, or English. Saathi shows a clean preview card on screen and saves only after you tap Confirm.',
              },
              {
                icon: Lock,
                iconColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
                q: 'Is my shop data private and safe?',
                a: 'Yes. Every shop account is completely separate and encrypted. No other shop can ever see your bills, stock, or customer list.',
              },
              {
                icon: IndianRupee,
                iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
                q: 'How much does it cost to start?',
                a: 'Free to start with daily billing and inventory. Paid plans with unlimited staff & automated WhatsApp reminders start at ₹99/month.',
              },
            ].map((faq, index) => {
              const isOpen = activeFaq === index
              const Icon = faq.icon
              return (
                <div
                  key={index}
                  className="rounded-xl border border-white/10 bg-card overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full py-4 px-5 text-left flex items-center justify-between gap-4 focus:outline-none"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${faq.iconColor}`}>
                        <Icon size={16} />
                      </div>
                      <span className="text-base font-medium text-foreground">{faq.q}</span>
                    </div>
                    <ChevronDown
                      size={18}
                      className={`text-muted-foreground shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-foreground' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="px-5 pb-5 pl-[4.25rem] text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-3"
                      >
                        {faq.a}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 5: FINAL CTA & MINIMALIST FOOTER                    */}
      {/* ============================================================ */}
      <section className="py-24 px-8 md:px-28 border-t border-border/30 bg-card/60 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-6 relative z-10">
          <h2 className="text-4xl md:text-6xl font-medium tracking-tight text-foreground leading-tight">
            Calm, confident business management.
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            Join growing shops across India managing sales, stock, dues, and GST with Briskode Business Saathi.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                setAuthMode('signin')
                setSignInOpen(true)
              }}
              className="bg-foreground text-background rounded-full px-8 py-3.5 text-base font-semibold hover:bg-neutral-200 transition-colors shadow-2xl focus:outline-none"
            >
              Start Free Workspace
            </button>
            <button
              onClick={() => setContactOpen(true)}
              className="px-6 py-3.5 rounded-full border border-border text-foreground hover:bg-white/5 text-base font-medium transition-colors"
            >
              Contact Sales & Onboarding
            </button>
          </div>
          <div className="text-xs text-muted-foreground pt-4">
            No credit card needed · Free 14-day full tier trial · Seamless data backup
          </div>
        </div>
      </section>

      {/* Minimalist Footer */}
      <footer className="border-t border-border/40 bg-background px-8 md:px-28 py-10 text-xs text-muted-foreground">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Briskode Saathi" className="w-5 h-5 object-contain" />
            <span className="text-foreground font-bold tracking-tight text-sm">briskodesaathi</span>
            <span className="text-border">|</span>
            <span>Business Operating System · Built for India</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#hero" onClick={(e) => { e.preventDefault(); scrollTo('hero') }} className="hover:text-foreground transition-colors">
              Home
            </a>
            <a href="#services" onClick={(e) => { e.preventDefault(); scrollTo('services') }} className="hover:text-foreground transition-colors">
              Services
            </a>
            <a href="#reviews" onClick={(e) => { e.preventDefault(); scrollTo('reviews') }} className="hover:text-foreground transition-colors">
              Reviews
            </a>
            <button onClick={() => setContactOpen(true)} className="hover:text-foreground transition-colors">
              Contact
            </button>
            <button onClick={() => handleNavigate('/dashboard')} className="hover:text-foreground transition-colors">
              Owner Dashboard
            </button>
            <button onClick={() => handleNavigate('/admin/dashboard')} className="hover:text-foreground transition-colors">
              Super Admin
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span>PostgreSQL Multi-Tenant Secure</span>
          </div>
        </div>
        <div className="max-w-6xl mx-auto text-center md:text-left mt-8 pt-6 border-t border-border/30 text-[11px] text-muted-foreground/60">
          © {new Date().getFullYear()} Briskode Business Saathi. All rights reserved.
        </div>
      </footer>

      {/* ============================================================ */}
      {/* MODAL 1: SIGN IN / OTP REGISTRATION MODAL                   */}
      {/* ============================================================ */}
      <AnimatePresence>
        {signInOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md rounded-2xl bg-card border border-border p-6 md:p-8 shadow-2xl text-foreground"
            >
              <button
                onClick={() => setSignInOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2.5 mb-6">
                <img src="/logo.png" alt="Briskode Saathi" className="w-6 h-6 object-contain" />
                <span className="text-lg font-bold tracking-tight">briskodesaathi</span>
              </div>

              <div className="flex rounded-lg bg-white/5 p-1 mb-6 border border-border">
                <button
                  onClick={() => {
                    setAuthMode('signin')
                    setAuthError(null)
                  }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    authMode === 'signin'
                      ? 'bg-foreground text-background shadow'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Shop Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup')
                    setAuthError(null)
                  }}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    authMode === 'signup'
                      ? 'bg-foreground text-background shadow'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Register Shop
                </button>
              </div>

              {authSuccess ? (
                <div className="text-center py-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                    <Check size={24} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">Welcome to Business Saathi</h3>
                  <p className="text-xs text-muted-foreground">
                    Opening your {authBusinessName || 'Business Saathi'} workspace...
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    setAuthError(null)
                    setAuthLoading(true)
                    const result =
                      authMode === 'signup'
                        ? await api.auth.register({
                            name: authName || 'Shop Owner',
                            email: authEmail,
                            phone: authPhone,
                            password: authPassword,
                            businessName: authBusinessName || 'My Kirana Store',
                          })
                        : await api.auth.login({
                            email: authEmail,
                            password: authPassword,
                          })
                    setAuthLoading(false)

                    // Show validation/auth errors returned by live backend; fall back smoothly if backend is offline
                    if (!result.ok && result.status >= 400) {
                      setAuthError(result.message || 'Authentication failed')
                      return
                    }

                    setAuthSuccess(true)
                    setTimeout(() => {
                      setSignInOpen(false)
                      handleNavigate('/dashboard')
                    }, 900)
                  }}
                  className="space-y-3.5"
                >
                  {authMode === 'signup' && (
                    <>
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-medium text-muted-foreground mb-1">
                            Owner Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Keshav Patra"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            className="w-full rounded-lg bg-white/[0.03] border border-border px-3 py-2 text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:border-foreground"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-muted-foreground mb-1">
                            Shop Name
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Keshav Store"
                            value={authBusinessName}
                            onChange={(e) => setAuthBusinessName(e.target.value)}
                            className="w-full rounded-lg bg-white/[0.03] border border-border px-3 py-2 text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:border-foreground"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                          Mobile Number
                        </label>
                        <div className="flex items-center rounded-lg bg-white/[0.03] border border-border px-3 py-2">
                          <span className="text-xs font-semibold text-muted-foreground pr-2 border-r border-border mr-2">+91</span>
                          <input
                            type="tel"
                            required
                            placeholder="98765 43210"
                            value={authPhone}
                            onChange={(e) => setAuthPhone(e.target.value)}
                            className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="owner@myshop.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full rounded-lg bg-white/[0.03] border border-border px-3 py-2 text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:border-foreground"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full rounded-lg bg-white/[0.03] border border-border px-3 py-2 text-foreground placeholder:text-muted-foreground/60 text-sm focus:outline-none focus:border-foreground"
                    />
                  </div>

                  {authError && (
                    <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 rounded-lg bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity mt-2 disabled:opacity-60"
                  >
                    {authLoading
                      ? 'Connecting...'
                      : authMode === 'signin'
                        ? 'Sign In to Workspace'
                        : 'Create Free Shop Account'}
                  </button>

                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="bg-card px-2 text-muted-foreground">or fast track</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSignInOpen(false)
                      handleNavigate('/dashboard')
                    }}
                    className="w-full py-2.5 rounded-lg border border-border hover:bg-white/5 text-foreground font-medium text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <span>Launch Keshav General Store Demo</span>
                    <ArrowRight size={14} />
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* MODAL 2: CONTACT US / ONBOARDING INQUIRY                   */}
      {/* ============================================================ */}
      <AnimatePresence>
        {contactOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg rounded-2xl bg-card border border-border p-6 md:p-8 shadow-2xl text-foreground"
            >
              <button
                onClick={() => setContactOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <Store size={18} className="text-foreground" />
                <h3 className="text-xl font-bold tracking-tight text-foreground">Contact Briskode Team</h3>
              </div>
              <p className="text-xs text-muted-foreground mb-6">
                Request shop onboarding assistance, GST hardware setup, or custom enterprise retail licensing.
              </p>

              {contactSent ? (
                <div className="text-center py-8 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
                    <Check size={24} />
                  </div>
                  <h4 className="text-base font-semibold text-foreground">Inquiry Received</h4>
                  <p className="text-xs text-muted-foreground">
                    A Briskode Saathi retail specialist will contact you on WhatsApp / phone shortly.
                  </p>
                  <button
                    onClick={() => {
                      setContactSent(false)
                      setContactOpen(false)
                    }}
                    className="mt-4 px-4 py-2 rounded-lg bg-foreground text-background text-xs font-semibold"
                  >
                    Close Window
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setContactSent(true)
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Shop Owner Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Keshav Patra"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="98765 43210"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        City / District
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Balasore, Odisha"
                        value={contactForm.city}
                        onChange={(e) => setContactForm({ ...contactForm, city: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Business Details
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="e.g. Grocery store with 3 cashiers, looking for barcode scanner and printer setup..."
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white/[0.03] border border-border text-foreground text-sm focus:outline-none focus:border-foreground resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                  >
                    <Send size={14} />
                    <span>Submit Onboarding Request</span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================ */}
      {/* MODAL 3: SAATHI AI VOICE v3.2 RELEASE NOTES                 */}
      {/* ============================================================ */}
      <AnimatePresence>
        {changelogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg rounded-2xl bg-card border border-border p-6 md:p-8 shadow-2xl text-foreground"
            >
              <button
                onClick={() => setChangelogOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/5"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-2 mb-2">
                <span className="bg-foreground text-background rounded-md text-xs font-medium px-2 py-0.5">
                  Saathi Voice AI v3.2
                </span>
                <span className="text-xs text-muted-foreground">Release Notes</span>
              </div>
              <h3 className="text-xl font-bold tracking-tight text-foreground mb-4">
                Hands-Free Retail Operations
              </h3>

              <div className="space-y-4 text-xs text-muted-foreground">
                <div className="p-3 rounded-lg bg-white/[0.02] border border-border space-y-1">
                  <div className="font-semibold text-foreground">🎙️ Multilingual Odia & Hindi ASR Engine</div>
                  <p>Specially calibrated for local Indian retail accents, product names (Atta, Dal, Mustard Oil), and shop terminology.</p>
                </div>
                <div className="p-3 rounded-lg bg-white/[0.02] border border-border space-y-1">
                  <div className="font-semibold text-foreground">🛡️ Strict Draft & Confirmation Barrier</div>
                  <p>In accordance with the financial SRS, no record is saved blindly. Saathi displays a draft card and requires tap or verbal confirmation.</p>
                </div>
                <div className="p-3 rounded-lg bg-white/[0.02] border border-border space-y-1">
                  <div className="font-semibold text-foreground">⚡ Instant POS Voice Shortcuts</div>
                  <p>Say "Bill 2 packets of milk to Ramesh" to automatically populate the active cashier invoice.</p>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2">
                <button
                  onClick={() => {
                    setChangelogOpen(false)
                    handleNavigate('/ai-assistant')
                  }}
                  className="px-4 py-2 rounded-lg border border-border text-foreground text-xs font-semibold hover:bg-white/5"
                >
                  Test Voice Workspace
                </button>
                <button
                  onClick={() => setChangelogOpen(false)}
                  className="px-4 py-2 rounded-lg bg-foreground text-background text-xs font-semibold hover:opacity-90"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* ============================================================ */}
        {/* CINEMATIC FLASH OPEN / HYPERSPACE PORTAL TRANSITION         */}
        {/* ============================================================ */}
        {isWarpEntering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] bg-black flex flex-col items-center justify-center pointer-events-auto overflow-hidden select-none"
          >
            {/* Blinding Flash of Light Shockwave */}
            <motion.div
              initial={{ scale: 0.2, opacity: 0 }}
              animate={{ scale: [0.2, 3.5, 7], opacity: [0, 0.95, 0] }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="absolute w-96 h-96 rounded-full bg-white/90 blur-3xl pointer-events-none"
            />

            {/* Hyperspace Warp Lines / Concentric Light Shockwaves */}
            <motion.div
              initial={{ scale: 0.5, rotate: 0, opacity: 0.8 }}
              animate={{ scale: 2.2, rotate: 45, opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-[800px] h-[800px] rounded-full border-2 border-white/40 pointer-events-none"
            />
            <motion.div
              initial={{ scale: 0.3, rotate: 0, opacity: 0.9 }}
              animate={{ scale: 3.2, rotate: -30, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="absolute w-[1200px] h-[1200px] rounded-full border border-white/20 pointer-events-none"
            />

            {/* Centered Futuristic HUD Portal Box */}
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative z-10 flex flex-col items-center text-center px-6 max-w-md space-y-4"
            >
              <div className="relative">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                  className="w-16 h-16 rounded-2xl border-2 border-white/20 border-t-white flex items-center justify-center"
                />
                <div className="absolute inset-0 flex items-center justify-center font-black text-xl text-white">
                  S
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-[0.3em] text-neutral-400">
                  Initializing Session
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                  Entering Saathi Retail OS
                </h3>
                <p className="text-xs text-neutral-400 font-mono">
                  Loading Keshav General Store · Balasore, Odisha
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-56 h-1 bg-neutral-900 rounded-full overflow-hidden border border-white/10">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  className="h-full bg-white shadow-[0_0_12px_#ffffff]"
                />
              </div>

              <div className="text-[10px] text-neutral-500 font-mono">
                PostgreSQL Multi-Tenant Encrypted · Live Ready
              </div>
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  )
}

export default LandingPage
