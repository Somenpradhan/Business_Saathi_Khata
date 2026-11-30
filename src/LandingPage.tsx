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
} from 'lucide-react'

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
  const [authPhone, setAuthPhone] = useState('')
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

  // Interactive showcase tabs (matching SRS core modules)
  const [activeModuleTab, setActiveModuleTab] = useState<'billing' | 'udhar' | 'inventory' | 'voice'>('billing')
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

          {/* Author row (flex items-center gap-4): Avatar image + name + role */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center gap-4 pt-4 border-t border-border/40 w-full"
          >
            <img
              src="/testimonial-avatar.png"
              alt="Brooklyn Simmons"
              className="w-14 h-14 rounded-full border-[3px] border-foreground object-cover"
            />
            <div className="flex flex-col">
              <span className="text-base font-semibold leading-7 text-foreground">
                Brooklyn Simmons
              </span>
              <span className="text-sm font-normal leading-5 text-muted-foreground">
                Product Manager · Retail Operations
              </span>
            </div>

            {/* Verified badge */}
            <div className="ml-auto hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-border text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Verified Business Saathi Shop</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 3: SRS CORE MODULES & LIVE ANALYTICS SHOWCASE        */}
      {/* ============================================================ */}
      <section id="services" className="py-28 px-8 md:px-28 border-t border-border/30 bg-card/40 relative">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-border text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                <Store size={12} className="text-foreground" />
                Complete SRS Business Platform
              </div>
              <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-foreground">
                Every business moment. One clear overview.
              </h2>
            </div>
            <p className="text-muted-foreground max-w-md text-sm md:text-base leading-relaxed">
              Replacing notebooks, fragmented spreadsheets, and cash drawer chaos with synchronized billing, inventory, Udhar khata, and multilingual AI.
            </p>
          </div>

          {/* Interactive Feature Tabs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 p-1.5 rounded-xl bg-card border border-border mb-10">
            <button
              onClick={() => setActiveModuleTab('billing')}
              className={`py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeModuleTab === 'billing'
                  ? 'bg-foreground text-background shadow'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
            >
              <Receipt size={16} />
              <span>POS & Invoicing</span>
            </button>
            <button
              onClick={() => setActiveModuleTab('udhar')}
              className={`py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeModuleTab === 'udhar'
                  ? 'bg-foreground text-background shadow'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
            >
              <Wallet size={16} />
              <span>Smart Udhar Khata</span>
            </button>
            <button
              onClick={() => setActiveModuleTab('inventory')}
              className={`py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeModuleTab === 'inventory'
                  ? 'bg-foreground text-background shadow'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
            >
              <Package size={16} />
              <span>Stock & Inventory</span>
            </button>
            <button
              onClick={() => setActiveModuleTab('voice')}
              className={`py-3 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                activeModuleTab === 'voice'
                  ? 'bg-foreground text-background shadow'
                  : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
              }`}
            >
              <Mic size={16} />
              <span>Saathi Voice AI</span>
            </button>
          </div>

          {/* Feature Tab Content Preview */}
          <div className="rounded-2xl border border-border bg-card p-6 md:p-10 shadow-2xl">
            {activeModuleTab === 'billing' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                <div className="lg:col-span-1 space-y-4">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">SRS Module 04</div>
                  <h3 className="text-2xl font-semibold text-foreground">Fast Counter POS & GST Invoicing</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Cashier searches products by barcode or name, adjusts quantities, applies discounts, and generates compliant GST (CGST/SGST) or Non-GST bills in 3 seconds.
                  </p>
                  <ul className="space-y-2 text-sm text-foreground/90 pt-2">
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Instant thermal print & PDF download</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> 1-tap WhatsApp bill sharing to customer</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Automatic stock deduction on invoice confirm</li>
                  </ul>
                  <button
                    onClick={() => handleNavigate('/billing/new')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline pt-2"
                  >
                    Launch New Bill POS <ArrowRight size={14} />
                  </button>
                </div>
                <div className="lg:col-span-2 rounded-xl bg-black/80 border border-border p-6 font-mono text-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-border/60">
                    <span className="text-muted-foreground">INVOICE PREVIEW :: #INV-0421 · CASHIER_DESK</span>
                    <span className="text-emerald-400 font-semibold">PAID · UPI</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between py-1.5 border-b border-border/40 text-foreground">
                      <span>Amul Taaza Milk 500ml (3 pkt × ₹27)</span>
                      <span>₹81.00</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-border/40 text-foreground">
                      <span>Fortune Sunflower Oil 1L (2 pouch × ₹145)</span>
                      <span>₹290.00</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-border/40 text-foreground">
                      <span>Aashirvaad Shudh Chakki Atta 5kg (1 bag × ₹265)</span>
                      <span>₹265.00</span>
                    </div>
                  </div>
                  <div className="pt-2 flex justify-between text-sm font-bold text-foreground font-sans">
                    <span>Total Amount (incl. 5% GST)</span>
                    <span className="text-emerald-400">₹636.00</span>
                  </div>
                </div>
              </div>
            )}

            {activeModuleTab === 'udhar' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                <div className="lg:col-span-1 space-y-4">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">SRS Module 05</div>
                  <h3 className="text-2xl font-semibold text-foreground">Smart Udhar Khata Ledger</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Never forget who owes you money. Record partial payments, track balance history, and send polite WhatsApp reminders without awkward confrontation.
                  </p>
                  <ul className="space-y-2 text-sm text-foreground/90 pt-2">
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Complete credit & repayment history</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Automated WhatsApp payment links</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Customer credit limit guard</li>
                  </ul>
                  <button
                    onClick={() => handleNavigate('/udhar')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline pt-2"
                  >
                    Open Udhar Ledger <ArrowRight size={14} />
                  </button>
                </div>
                <div className="lg:col-span-2 rounded-xl bg-black/80 border border-border p-6 font-mono text-xs space-y-3">
                  <div className="flex justify-between text-muted-foreground pb-2 border-b border-border/60">
                    <span>CUSTOMER :: MEERA SAHU (BALASORE)</span>
                    <span className="text-amber-400 font-semibold">DUE: ₹6,800</span>
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div className="flex justify-between p-2 rounded bg-white/[0.02] border border-border/40">
                      <span>09 Nov · Monthly Grocery Bill (#INV-0398)</span>
                      <span className="text-foreground">+ ₹8,000</span>
                    </div>
                    <div className="flex justify-between p-2 rounded bg-white/[0.02] border border-border/40">
                      <span>14 Nov · Cash Repayment (Received)</span>
                      <span className="text-emerald-400">− ₹1,200</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-white/[0.02] border border-border/40 flex items-center justify-between">
                    <span className="text-muted-foreground">Next automated WhatsApp reminder scheduled:</span>
                    <span className="text-foreground font-semibold">Tomorrow 10:00 AM</span>
                  </div>
                </div>
              </div>
            )}

            {activeModuleTab === 'inventory' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                <div className="lg:col-span-1 space-y-4">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">SRS Module 06</div>
                  <h3 className="text-2xl font-semibold text-foreground">Real-Time Stock & Threshold Alerts</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Stock levels decrease automatically with every sales invoice and increase on supplier purchase entry. Set reorder levels so you never run out of fast-moving staples.
                  </p>
                  <ul className="space-y-2 text-sm text-foreground/90 pt-2">
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Stock-in, stock-out and waste audit logs</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> High-margin vs slow-moving insights</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Barcode scan & quick manual stock audit</li>
                  </ul>
                  <button
                    onClick={() => handleNavigate('/inventory')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline pt-2"
                  >
                    View Stock Catalogue <ArrowRight size={14} />
                  </button>
                </div>
                <div className="lg:col-span-2 rounded-xl bg-black/80 border border-border p-6 font-mono text-xs space-y-3">
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-center justify-between">
                    <span className="text-rose-400">ALERT: Fortune Sunflower Oil 1L below threshold</span>
                    <span className="text-white bg-rose-500/30 px-2 py-0.5 rounded text-[10px]">4 left (min 12)</span>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                    <span className="text-amber-400">WARNING: Tata Salt 1kg reorder point reached</span>
                    <span className="text-white bg-amber-500/30 px-2 py-0.5 rounded text-[10px]">7 left (min 15)</span>
                  </div>
                  <div className="p-3 rounded-lg bg-white/[0.02] border border-border/40 flex items-center justify-between text-muted-foreground">
                    <span>TOTAL CATALOGUE: 156 products tracked</span>
                    <span className="text-emerald-400">IN SYNC</span>
                  </div>
                </div>
              </div>
            )}

            {activeModuleTab === 'voice' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
                <div className="lg:col-span-1 space-y-4">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">SRS Module 11</div>
                  <h3 className="text-2xl font-semibold text-foreground">Multilingual Voice AI (Odia, Hindi, EN)</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Shopkeepers speak naturally in Odia, Hindi, or English. Saathi understands intent, prepares a structured draft, and asks for confirmation before saving to books.
                  </p>
                  <ul className="space-y-2 text-sm text-foreground/90 pt-2">
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Odia: "Aji electricity bill pain 1500 tanka kharcha hela"</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Hindi: "Ramesh ne 500 rupaye ka udhar liya"</li>
                    <li className="flex items-center gap-2"><Check size={16} className="text-foreground" /> Strict confirmation rule: no accidental writes</li>
                  </ul>
                  <button
                    onClick={() => handleNavigate('/ai-assistant')}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-foreground underline-offset-4 hover:underline pt-2"
                  >
                    Open Voice AI Workspace <ArrowRight size={14} />
                  </button>
                </div>
                <div className="lg:col-span-2 rounded-xl bg-black/80 border border-border p-6 font-mono text-xs space-y-3">
                  <div className="flex justify-between text-muted-foreground pb-2 border-b border-border/60">
                    <span>SPOKEN VOICE QUERY :: ODIA DIALECT (BALASORE)</span>
                    <span className="text-emerald-400 font-semibold">EXTRACTED</span>
                  </div>
                  <div className="p-3 rounded bg-white/[0.03] border border-border text-foreground">
                    "Aji electricity bill pain 1500 tanka kharcha hela."
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1">
                    <div className="text-emerald-400 font-semibold">STRUCTURED DRAFT CREATED:</div>
                    <div className="text-muted-foreground">Intent: CREATE_EXPENSE · Category: electricity · Amount: ₹1,500</div>
                    <div className="text-[10px] text-white pt-1">Prompting user: "Add ₹1,500 as an electricity expense for today? [Confirm / Edit]"</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION 4: FREQUENTLY ASKED QUESTIONS                       */}
      {/* ============================================================ */}
      <section className="py-24 px-8 md:px-28 border-t border-border/30 bg-background">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-foreground mb-3">
              Frequently Answered Questions
            </h2>
            <p className="text-muted-foreground text-sm">
              Answers for shop owners and accountants migrating to Briskode Business Saathi.
            </p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: 'Can I use Business Saathi on both my mobile phone and computer?',
                a: 'Yes! Business Saathi is fully synchronized. You can create invoices on the shop counter desktop and check your day-end sales, inventory, and Udhar balances on your mobile phone from home in real time.',
              },
              {
                q: 'How does the AI assistant handle voice in Odia and Hindi?',
                a: 'Saathi AI is tuned specifically for regional retail vocabulary in Odia (ଓଡ଼ିଆ), Hindi (हिन्दी), and Indian English. When you speak an expense or Udhar, Saathi creates a draft on screen and asks for your confirmation before anything touches your financial books.',
              },
              {
                q: 'Is my business and financial data isolated from other shops?',
                a: 'Absolutely. Business Saathi is built on a multi-tenant PostgreSQL architecture with strict tenant isolation. Shop A can never see or access records belonging to Shop B.',
              },
              {
                q: 'How much does Briskode Business Saathi cost?',
                a: 'You can get started completely free with full access to daily billing and inventory. Premium plans with unlimited staff accounts and automated WhatsApp reminders start at just ₹99/month.',
              },
            ].map((faq, index) => {
              const isOpen = activeFaq === index
              return (
                <div
                  key={index}
                  className="rounded-xl border border-border bg-card overflow-hidden transition-colors"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full py-4 px-6 text-left flex items-center justify-between gap-4 focus:outline-none"
                  >
                    <span className="text-base font-medium text-foreground">{faq.q}</span>
                    <ChevronDown
                      size={18}
                      className={`text-muted-foreground transition-transform duration-200 ${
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
                        className="px-6 pb-5 text-sm text-muted-foreground leading-relaxed border-t border-border/40 pt-3"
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
              onClick={() => handleNavigate('/dashboard')}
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
                  onClick={() => setAuthMode('signin')}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    authMode === 'signin'
                      ? 'bg-foreground text-background shadow'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  Shop Sign In
                </button>
                <button
                  onClick={() => setAuthMode('signup')}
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
                    Opening your Keshav General Store workspace...
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setAuthSuccess(true)
                    setTimeout(() => {
                      setSignInOpen(false)
                      handleNavigate('/dashboard')
                    }, 1000)
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                      Mobile Number (OTP Login)
                    </label>
                    <div className="flex items-center rounded-lg bg-white/[0.03] border border-border px-3.5 py-2.5">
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

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity mt-2"
                  >
                    {authMode === 'signin' ? 'Send Login OTP' : 'Start Free Shop Onboarding'}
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
