import { useState, useRef, useCallback } from 'react'
import { Search, Loader2, X, Sparkles } from 'lucide-react'
import { searchDocuments } from '../services/api.js'

const SUGGESTIONS = [
  'What is the main topic of the document?',
  'Summarize the key findings',
  'What methodology was used?',
  'List the conclusions from the research',
  'Who are the main authors or contributors?',
]

export default function SearchSection({ onResults, onSearchStart }) {
  const [query, setQuery]       = useState('')
  const [topK, setTopK]         = useState(5)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState(null)
  const [showSuggest, setShowSuggest] = useState(false)
  const inputRef                = useRef(null)

  const handleSearch = useCallback(async (q = query) => {
    const trimmed = q.trim()
    if (!trimmed) return
    setLoading(true)
    setError(null)
    if (onSearchStart) onSearchStart()
    try {
      const data = await searchDocuments(trimmed, topK)
      if (onResults) onResults(data)
    } catch (err) {
      setError(err.message)
      if (onResults) onResults(null)
    } finally {
      setLoading(false)
    }
  }, [query, topK, onResults, onSearchStart])

  function onKeyDown(e) {
    if (e.key === 'Enter') handleSearch()
    if (e.key === 'Escape') { setQuery(''); setShowSuggest(false) }
  }

  function pickSuggestion(s) {
    setQuery(s)
    setShowSuggest(false)
    inputRef.current?.focus()
  }

  return (
    <section id="search-section" className="w-full max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          Ask your <span className="text-gradient">documents</span>
        </h2>
        <p className="text-slate-400 text-base">Search by meaning, not keywords — powered by semantic AI</p>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        {/* Glow ring on focus */}
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-brand-500 to-blue-500 opacity-0 group-focus-within:opacity-60 blur-sm transition-opacity duration-300 pointer-events-none" />

        <div className="relative flex items-center glass-card rounded-2xl border border-white/10 group-focus-within:border-brand-400/50 transition-all duration-300 overflow-hidden">
          {/* Search icon */}
          <div className="pl-5 pr-3 shrink-0">
            {loading
              ? <Loader2 className="w-5 h-5 text-brand-400 animate-spin" />
              : <Search className="w-5 h-5 text-slate-500 group-focus-within:text-brand-400 transition-colors" />
            }
          </div>

          {/* Input */}
          <input
            ref={inputRef}
            id="search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            onFocus={() => setShowSuggest(true)}
            onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
            placeholder="Ask anything about your documents…"
            className="flex-1 bg-transparent py-4 text-base text-slate-100 placeholder-slate-500 focus:outline-none"
            disabled={loading}
          />

          {/* Clear */}
          {query && !loading && (
            <button onClick={() => { setQuery(''); inputRef.current?.focus() }}
              className="p-2 mr-2 text-slate-500 hover:text-slate-300 transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Results count selector */}
          <div className="hidden sm:flex items-center gap-1 mr-2 px-2 py-1 rounded-lg bg-white/5 border border-white/10">
            <span className="text-xs text-slate-500">Top</span>
            <select
              id="top-k-select"
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="text-xs text-slate-300 bg-transparent focus:outline-none cursor-pointer"
            >
              {[3, 5, 8, 10, 15, 20].map(n => <option key={n} value={n} className="bg-slate-800">{n}</option>)}
            </select>
          </div>

          {/* Search Button */}
          <button
            id="search-btn"
            onClick={() => handleSearch()}
            disabled={!query.trim() || loading}
            className="m-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-blue-500 text-white text-sm font-semibold
              hover:shadow-lg hover:shadow-brand-500/30 hover:scale-105 active:scale-100
              disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100
              transition-all duration-200 shrink-0 flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span className="hidden sm:inline">Search</span>
          </button>
        </div>

        {/* Suggestions dropdown */}
        {showSuggest && !query && (
          <div className="absolute top-full left-0 right-0 mt-2 glass-strong rounded-xl border border-white/10 overflow-hidden z-20 shadow-2xl shadow-black/50">
            <p className="px-4 py-2 text-xs text-slate-500 font-medium uppercase tracking-wider border-b border-white/5">
              Try asking…
            </p>
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                onMouseDown={() => pickSuggestion(s)}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors text-left"
              >
                <Search className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-sm flex items-start gap-2">
          <span className="shrink-0">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Tip */}
      <p className="text-center text-xs text-slate-600 mt-4">
        💡 Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-400 font-mono text-xs">Enter</kbd> to search
      </p>
    </section>
  )
}
