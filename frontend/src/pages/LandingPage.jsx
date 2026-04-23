import { Link } from 'react-router-dom'
import { Search, Upload, ArrowRight, Sparkles, Zap, FileText, Brain, ChevronDown, Shield, TrendingUp } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'

/* ─── Floating orb decoration ─────────────────────────────────── */
function Orb({ className, size = 400, color }) {
  return (
    <div
      className={`bg-orb ${className}`}
      style={{ width: size, height: size, background: color }}
    />
  )
}

/* ─── Feature card ─────────────────────────────────────────────── */
const FEATURES = [
  {
    icon: Brain,
    title: 'Semantic Search',
    desc: 'Understand meaning, not just keywords. Powered by Sentence Transformers + FAISS.',
    gradient: 'from-brand-500 to-purple-600',
    glow: 'shadow-brand-500/20',
  },
  {
    icon: Upload,
    title: 'Easy Upload',
    desc: 'Drag & drop PDFs and text files. Your documents are indexed instantly.',
    gradient: 'from-blue-500 to-cyan-500',
    glow: 'shadow-blue-500/20',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    desc: 'Sub-second results with FAISS vector search over thousands of document chunks.',
    gradient: 'from-amber-400 to-orange-500',
    glow: 'shadow-amber-500/20',
  },
  {
    icon: Shield,
    title: 'Local & Private',
    desc: 'Your documents stay on your server. No data sent to third-party AI providers.',
    gradient: 'from-emerald-400 to-teal-500',
    glow: 'shadow-emerald-500/20',
  },
  {
    icon: FileText,
    title: 'PDF & TXT Support',
    desc: 'Full support for PDF and plain text files with smart chunking & overlap.',
    gradient: 'from-rose-400 to-pink-500',
    glow: 'shadow-rose-500/20',
  },
  {
    icon: TrendingUp,
    title: 'Similarity Scores',
    desc: 'Every result comes with a confidence score so you can judge relevance instantly.',
    gradient: 'from-violet-400 to-brand-500',
    glow: 'shadow-violet-500/20',
  },
]

/* ─── Step component ───────────────────────────────────────────── */
const HOW_IT_WORKS = [
  { step: '01', title: 'Upload Documents', desc: 'Add your PDF or TXT files using our drag-and-drop uploader.' },
  { step: '02', title: 'AI Indexing',      desc: 'Our model encodes every chunk into semantic embeddings via Sentence Transformers.' },
  { step: '03', title: 'Ask Anything',     desc: 'Type a natural language query — get ranked results by semantic similarity.' },
]

export default function LandingPage() {
  function scrollToFeatures() {
    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-[#05051a] overflow-x-hidden">
      <Navbar />

      {/* ─── HERO ───────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center px-4 text-center overflow-hidden">
        {/* Orbs */}
        <Orb className="top-[-100px] left-[-80px]"  size={600} color="radial-gradient(circle, rgba(124,90,246,0.35) 0%, transparent 70%)" />
        <Orb className="bottom-[-80px] right-[-60px]" size={500} color="radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)" />
        <Orb className="top-1/3 right-1/4" size={300} color="radial-gradient(circle, rgba(52,211,153,0.15) 0%, transparent 70%)" style={{ animationDelay: '3s' }} />

        {/* Pill badge */}
        <div className="animate-fade-in mb-6">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-brand-400/30 text-sm text-brand-300 font-medium">
            <Sparkles className="w-4 h-4" />
            Powered by all-MiniLM-L6-v2 + FAISS
          </span>
        </div>

        {/* Title */}
        <h1 className="animate-slide-up text-5xl sm:text-6xl md:text-7xl font-extrabold text-white leading-tight tracking-tight mb-6 max-w-4xl">
          Intelligent{' '}
          <span className="text-gradient bg-size-300">Document</span>{' '}
          <br />
          Search Engine
        </h1>

        {/* Subtitle */}
        <p className="animate-slide-up text-lg sm:text-xl text-slate-400 max-w-2xl mb-10 leading-relaxed"
          style={{ animationDelay: '100ms' }}>
          Search your documents based on <span className="text-white font-medium">meaning</span>, not just keywords.
          Upload PDFs & text files, and ask questions in plain English.
        </p>

        {/* CTAs */}
        <div className="animate-slide-up flex flex-col sm:flex-row items-center gap-4" style={{ animationDelay: '200ms' }}>
          <Link to="/signup" id="hero-signup-btn" className="btn-primary text-base px-8 py-4 glow-sm">
            <Zap className="w-5 h-5" />
            Get Started Free
          </Link>
          <Link to="/login" id="hero-login-btn" className="btn-secondary text-base px-8 py-4">
            <ArrowRight className="w-5 h-5" />
            Sign In
          </Link>
        </div>

        {/* Stats  */}
        <div className="animate-fade-in mt-14 grid grid-cols-3 gap-8 text-center" style={{ animationDelay: '400ms' }}>
          {[['99%', 'Accuracy'], ['< 1s', 'Query Speed'], ['∞', 'Documents']].map(([val, label]) => (
            <div key={label}>
              <div className="text-2xl font-bold text-gradient">{val}</div>
              <div className="text-xs text-slate-500 mt-1">{label}</div>
            </div>
          ))}
        </div>

        {/* Scroll cue */}
        <button onClick={scrollToFeatures}
          className="absolute bottom-8 animate-bounce text-slate-600 hover:text-slate-400 transition-colors">
          <ChevronDown className="w-6 h-6" />
        </button>
      </section>

      {/* ─── FEATURES ───────────────────────────────────────────── */}
      <section id="features" className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest">Features</span>
            <h2 className="text-4xl font-bold text-white mt-3 mb-4">Everything you need</h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              A complete semantic search platform built for developers, researchers, and knowledge workers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, gradient, glow }, i) => (
              <div
                key={title}
                className={`glass-card rounded-2xl p-6 border border-white/10 hover:border-brand-400/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${glow}`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ───────────────────────────────────────── */}
      <section className="relative py-24 px-4 overflow-hidden">
        <Orb className="left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" size={700}
          color="radial-gradient(circle, rgba(124,90,246,0.12) 0%, transparent 70%)" />

        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-16">
            <span className="text-brand-400 text-sm font-semibold uppercase tracking-widest">How it works</span>
            <h2 className="text-4xl font-bold text-white mt-3">Simple & powerful</h2>
          </div>

          <div className="relative">
            {/* Connector line */}
            <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-8 bottom-8 w-px bg-gradient-to-b from-brand-500/50 via-blue-500/30 to-transparent" />

            <div className="space-y-10">
              {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
                <div key={step}
                  className={`flex items-start gap-6 ${i % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
                  <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-brand-500 to-blue-500
                    flex items-center justify-center text-white text-xl font-black shadow-lg shadow-brand-500/30 z-10">
                    {step}
                  </div>
                  <div className={`glass-card rounded-2xl p-6 border border-white/10 flex-1 ${i % 2 === 1 ? 'text-right' : ''}`}>
                    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden glass-card border border-brand-400/20 p-12 text-center">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-600/20 via-transparent to-blue-600/15 pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                Ready to search smarter?
              </h2>
              <p className="text-slate-400 mb-8 text-lg">
                Join and start searching your documents with AI-powered semantic understanding.
              </p>
              <Link to="/signup" id="cta-signup-btn" className="btn-primary text-base px-10 py-4 glow-purple inline-flex">
                <Search className="w-5 h-5" />
                Start Searching Now
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Search className="w-4 h-4 text-brand-400" />
          <span className="font-bold text-white text-sm">DocSearch AI</span>
        </div>
        <p className="text-xs text-slate-600">
          Intelligent Document Search Engine · Sentence Transformers + FAISS · Built with ❤️
        </p>
      </footer>
    </div>
  )
}
