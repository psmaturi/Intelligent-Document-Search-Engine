import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, Eye, EyeOff, Search, Loader2, Zap, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_COLORS = ['', 'text-red-400', 'text-amber-400', 'text-blue-400', 'text-emerald-400']
const BAR_COLORS      = ['', 'bg-red-400', 'bg-amber-400', 'bg-blue-400', 'bg-emerald-400']

function scorePassword(pw) {
  if (!pw) return 0
  let s = 0
  if (pw.length >= 8) s++
  if (/[A-Z]/.test(pw)) s++
  if (/[0-9]/.test(pw)) s++
  if (/[^A-Za-z0-9]/.test(pw)) s++
  return s
}

export default function SignupPage() {
  const { signup }  = useAuth()
  const navigate    = useNavigate()

  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw]   = useState(false)
  const [agreed, setAgreed]   = useState(false)

  const pwStrength = scorePassword(form.password)

  function validate() {
    const e = {}
    if (!form.name.trim())                                 e.name     = 'Name is required'
    if (!form.email.trim())                                e.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email))            e.email    = 'Enter a valid email'
    if (!form.password)                                    e.password = 'Password is required'
    else if (form.password.length < 6)                     e.password = 'Minimum 6 characters'
    if (form.password !== form.confirm)                    e.confirm  = 'Passwords do not match'
    if (!agreed)                                           e.agreed   = 'You must accept the terms'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    signup({ name: form.name, email: form.email })
    navigate('/dashboard')
    setLoading(false)
  }

  function onChange(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
  }

  return (
    <div className="min-h-screen bg-[#05051a] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Orbs */}
      <div className="bg-orb w-[500px] h-[500px] top-[-80px] right-[-100px]"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.28) 0%, transparent 70%)' }} />
      <div className="bg-orb w-[400px] h-[400px] bottom-[-60px] left-[-60px]"
        style={{ background: 'radial-gradient(circle, rgba(124,90,246,0.25) 0%, transparent 70%)', animationDelay: '2s' }} />

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-blue-500 flex items-center justify-center shadow-lg shadow-brand-500/40">
              <Search className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold text-white">
              Doc<span className="text-gradient">Search</span>
              <span className="text-brand-400 ml-1 text-xs font-semibold tracking-widest">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white mt-6 mb-1">Create your account</h1>
          <p className="text-slate-400 text-sm">Start searching your documents with AI</p>
        </div>

        {/* Card */}
        <div className="glass-strong rounded-2xl border border-white/10 p-8 shadow-2xl shadow-black/50">
          <form id="signup-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="signup-name" className="block text-sm font-medium text-slate-300 mb-1.5">Full name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input id="signup-name" type="text" value={form.name}
                  onChange={e => onChange('name', e.target.value)}
                  placeholder="Jane Smith"
                  className={`input-field !pl-10 ${errors.name ? 'border-red-400/60' : ''}`} />
              </div>
              {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="signup-email" className="block text-sm font-medium text-slate-300 mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input id="signup-email" type="email" value={form.email}
                  onChange={e => onChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className={`input-field !pl-10 ${errors.email ? 'border-red-400/60' : ''}`} />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input id="signup-password" type={showPw ? 'text' : 'password'} value={form.password}
                  onChange={e => onChange('password', e.target.value)}
                  placeholder="Min. 6 characters"
                  className={`input-field !pl-10 !pr-10 ${errors.password ? 'border-red-400/60' : ''}`} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}

              {/* Strength meter */}
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= pwStrength ? BAR_COLORS[pwStrength] : 'bg-white/10'}`} />
                    ))}
                  </div>
                  <p className={`text-xs ${STRENGTH_COLORS[pwStrength]} font-medium`}>
                    {STRENGTH_LABELS[pwStrength]}
                  </p>
                </div>
              )}
            </div>

            {/* Confirm */}
            <div>
              <label htmlFor="signup-confirm" className="block text-sm font-medium text-slate-300 mb-1.5">Confirm password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input id="signup-confirm" type="password" value={form.confirm}
                  onChange={e => onChange('confirm', e.target.value)}
                  placeholder="Repeat your password"
                  className={`input-field !pl-10 ${errors.confirm ? 'border-red-400/60' : ''}`} />
                {form.confirm && form.password === form.confirm && (
                  <CheckCircle2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                )}
              </div>
              {errors.confirm && <p className="text-xs text-red-400 mt-1">{errors.confirm}</p>}
            </div>

            {/* Terms */}
            <div>
              <label className="flex items-start gap-2.5 cursor-pointer group">
                <div
                  onClick={() => { setAgreed(!agreed); if(errors.agreed) setErrors(e => ({...e, agreed: ''})) }}
                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors
                    ${agreed ? 'bg-brand-500 border-brand-500' : 'border-white/20 group-hover:border-brand-400/50'}`}
                >
                  {agreed && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <span className="text-xs text-slate-400">
                  I agree to the{' '}
                  <span className="text-brand-400 underline underline-offset-2 cursor-pointer">Terms of Service</span>
                  {' '}and{' '}
                  <span className="text-brand-400 underline underline-offset-2 cursor-pointer">Privacy Policy</span>
                </span>
              </label>
              {errors.agreed && <p className="text-xs text-red-400 mt-1">{errors.agreed}</p>}
            </div>

            <button
              id="signup-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed mt-1"
            >
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account…</>
                : <><Zap className="w-4 h-4" /> Create Account</>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
