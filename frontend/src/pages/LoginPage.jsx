import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, Search, Loader2, Zap } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.js'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate   = useNavigate()

  const [form, setForm]       = useState({ email: '', password: '' })
  const [errors, setErrors]   = useState({})
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw]   = useState(false)
  const [apiErr, setApiErr]   = useState('')

  function validate() {
    const e = {}
    if (!form.email.trim())                                  e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email))              e.email = 'Enter a valid email'
    if (!form.password)                                      e.password = 'Password is required'
    else if (form.password.length < 6)                       e.password = 'Minimum 6 characters'
    return e
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    setApiErr('')

    // Simulated auth — in production replace with real API call
    await new Promise(r => setTimeout(r, 800))
    login({ email: form.email, name: form.email.split('@')[0] })
    navigate('/dashboard')
    setLoading(false)
  }

  function onChange(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
  }

  return (
    <div className="min-h-screen bg-[#05051a] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background orbs */}
      <div className="bg-orb w-[500px] h-[500px] top-[-100px] left-[-100px]"
        style={{ background: 'radial-gradient(circle, rgba(124,90,246,0.3) 0%, transparent 70%)' }} />
      <div className="bg-orb w-[400px] h-[400px] bottom-[-80px] right-[-60px]"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, transparent 70%)', animationDelay: '3s' }} />

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-blue-500 flex items-center justify-center shadow-lg shadow-brand-500/40">
              <Search className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold text-white">
              Doc<span className="text-gradient">Search</span>
              <span className="text-brand-400 ml-1 text-xs font-semibold tracking-widest">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white mt-6 mb-1">Welcome back</h1>
          <p className="text-slate-400 text-sm">Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="glass-strong rounded-2xl border border-white/10 p-8 shadow-2xl shadow-black/50">
          {apiErr && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-sm">
              {apiErr}
            </div>
          )}

          <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-300 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="login-email"
                  type="email"
                  value={form.email}
                  onChange={e => onChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className={`input-field !pl-10 ${errors.email ? 'border-red-400/60 focus:border-red-400' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  id="login-password"
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => onChange('password', e.target.value)}
                  placeholder="••••••••"
                  className={`input-field !pl-10 !pr-10 ${errors.password ? 'border-red-400/60' : ''}`}
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-400 mt-1.5">{errors.password}</p>}
            </div>

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-3.5 text-base disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in…</>
                : <><Zap className="w-4 h-4" /> Sign In</>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  )
}
