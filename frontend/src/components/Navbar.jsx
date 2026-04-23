import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { Search, LogOut, User, Zap, Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <nav className="sticky top-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-blue-500 flex items-center justify-center shadow-lg shadow-brand-500/30 group-hover:shadow-brand-500/50 transition-shadow">
              <Search className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-bold">
              <span className="text-white">Doc</span>
              <span className="text-gradient bg-gradient-to-r from-brand-400 to-blue-400">Search</span>
              <span className="text-brand-400 ml-1 text-xs font-semibold tracking-widest uppercase">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-white/10">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-brand-400 to-blue-500 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm text-slate-300 font-medium">{user?.name || user?.email}</span>
                </div>
                <button
                  id="navbar-logout-btn"
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/8 transition-all duration-200"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" id="navbar-login-link"
                  className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                  Login
                </Link>
                <Link to="/signup" id="navbar-signup-link"
                  className="btn-primary py-2 px-5">
                  <Zap className="w-4 h-4" />
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden p-2 rounded-lg glass text-slate-300"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden glass-strong border-t border-white/5 px-4 py-3 space-y-2">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 px-2 py-1 text-sm text-slate-300">
                <User className="w-4 h-4" />
                {user?.name || user?.email}
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm text-slate-300 hover:bg-white/5">
                Login
              </Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm text-white bg-gradient-to-r from-brand-600 to-blue-500 text-center font-semibold">
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  )
}
