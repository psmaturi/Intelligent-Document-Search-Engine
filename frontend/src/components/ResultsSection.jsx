import { FileText, Star, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'

/**
 * Highlight query terms inside text.
 * Returns an array of React nodes.
 */
function HighlightText({ text, query }) {
  if (!query || !text) return <span>{text}</span>

  const words  = query.trim().split(/\s+/).filter(Boolean)
  const regex  = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi')
  const parts  = text.split(regex)

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="search-highlight">{part}</mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  )
}

const SCORE_COLOR = (score) => {
  if (score >= 0.80) return 'from-emerald-400 to-green-500'
  if (score >= 0.60) return 'from-brand-400 to-blue-400'
  if (score >= 0.40) return 'from-amber-400 to-orange-400'
  return 'from-red-400 to-rose-500'
}

const SCORE_LABEL = (score) => {
  if (score >= 0.80) return 'Excellent'
  if (score >= 0.60) return 'Good'
  if (score >= 0.40) return 'Fair'
  return 'Low'
}

function ResultCard({ result, index: idx, query }) {
  const [expanded, setExpanded] = useState(false)
  const score  = Math.round(result.similarity_score * 100)
  const TRUNC  = 220

  const preview = result.text?.length > TRUNC && !expanded
    ? result.text.slice(0, TRUNC) + '…'
    : result.text

  return (
    <div
      className="result-card glass-card rounded-2xl p-5 border border-white/10 group"
      style={{ animationDelay: `${idx * 80}ms` }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* File icon */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500/20 to-blue-500/20 border border-brand-400/20 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-brand-300" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate" title={result.file_name}>
              {result.file_name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Chunk #{result.chunk_id}</p>
          </div>
        </div>

        {/* Score badge */}
        <div className="shrink-0 flex flex-col items-end gap-1">
          <div className={`px-2.5 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${SCORE_COLOR(result.similarity_score)} shadow-sm`}>
            {score}%
          </div>
          <span className="text-xs text-slate-500">{SCORE_LABEL(result.similarity_score)}</span>
        </div>
      </div>

      {/* Score bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Star className="w-3 h-3" />
            Similarity
          </div>
          <span className="text-xs font-semibold text-slate-300">{result.similarity_score.toFixed(4)}</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${SCORE_COLOR(result.similarity_score)} transition-all duration-700 ease-out`}
            style={{ width: `${Math.min(score, 100)}%` }}
          />
        </div>
      </div>

      {/* Text preview */}
      <div className="text-sm text-slate-300 leading-relaxed bg-white/3 rounded-xl px-4 py-3 border border-white/5">
        <HighlightText text={preview} query={query} />
      </div>

      {/* Expand / collapse */}
      {result.text?.length > TRUNC && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 font-medium transition-colors"
        >
          {expanded ? <><ChevronUp className="w-3.5 h-3.5" /> Show less</> : <><ChevronDown className="w-3.5 h-3.5" /> Read more</>}
        </button>
      )}
    </div>
  )
}

export default function ResultsSection({ data, loading }) {
  if (loading) {
    return (
      <section id="results-section" className="w-full">
        <div className="grid grid-cols-1 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card rounded-2xl p-5 border border-white/10 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/8 shimmer" />
                <div className="flex-1">
                  <div className="h-3.5 rounded bg-white/8 w-48 shimmer mb-2" />
                  <div className="h-2.5 rounded bg-white/5 w-20 shimmer" />
                </div>
                <div className="w-12 h-7 rounded-full bg-white/8 shimmer" />
              </div>
              <div className="h-1.5 rounded bg-white/8 shimmer mb-4" />
              <div className="space-y-2">
                <div className="h-3 rounded bg-white/5 shimmer" />
                <div className="h-3 rounded bg-white/5 shimmer w-4/5" />
                <div className="h-3 rounded bg-white/5 shimmer w-3/5" />
              </div>
            </div>
          ))}
        </div>
      </section>
    )
  }

  if (!data) return null

  if (data.total_results === 0) {
    return (
      <section id="results-section" className="w-full">
        <div className="flex flex-col items-center justify-center py-16 glass-card rounded-2xl border border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4 text-3xl">🔍</div>
          <h3 className="text-lg font-semibold text-white mb-2">No results found</h3>
          <p className="text-sm text-slate-400 text-center max-w-xs">
            Try different keywords, or upload more documents to grow your knowledge base.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section id="results-section" className="w-full">
      {/* Results header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-bold text-white">
            {data.total_results} Result{data.total_results !== 1 ? 's' : ''}
          </h3>
          <p className="text-sm text-slate-400 mt-0.5">
            Query: <span className="text-brand-300 font-medium">"{data.query}"</span>
          </p>
        </div>
        <div className="px-3 py-1.5 rounded-full glass border border-white/10 text-xs text-slate-400 font-medium">
          Ranked by similarity
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {data.results.map((r, i) => (
          <ResultCard key={`${r.file_name}-${r.chunk_id}`} result={r} index={i} query={data.query} />
        ))}
      </div>
    </section>
  )
}
