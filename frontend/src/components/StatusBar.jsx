import { useEffect, useState } from 'react'
import { Database, FileText, Cpu, RefreshCw, Trash2, Loader2 } from 'lucide-react'
import { getStatus, resetIndex } from '../services/api.js'

export default function StatusBar({ refreshTrigger }) {
  const [status, setStatus]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [resetting, setResetting] = useState(false)

  async function fetchStatus() {
    setLoading(true)
    try {
      const data = await getStatus()
      setStatus(data)
    } catch {
      // silently fail — backend might not be ready
    } finally {
      setLoading(false)
    }
  }

  async function handleReset() {
    if (!window.confirm('⚠️ Clear ALL indexed documents? This cannot be undone.')) return
    setResetting(true)
    try {
      await resetIndex()
      await fetchStatus()
    } catch (err) {
      alert(err.message)
    } finally {
      setResetting(false)
    }
  }

  useEffect(() => { fetchStatus() }, [refreshTrigger])

  const stats = [
    { icon: Database, label: 'Vectors', value: status?.total_vectors ?? '—', color: 'from-brand-400 to-brand-600' },
    { icon: FileText, label: 'Documents', value: status?.total_documents ?? '—', color: 'from-blue-400 to-blue-600' },
    { icon: Cpu,      label: 'Status',   value: status?.status ?? '—',        color: 'from-emerald-400 to-emerald-600' },
  ]

  return (
    <div className="glass rounded-2xl border border-white/8 px-5 py-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-300">Index Status</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchStatus}
            disabled={loading}
            title="Refresh status"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-400' : ''}`} />
          </button>
          <button
            onClick={handleReset}
            disabled={resetting}
            title="Clear index"
            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            {resetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="flex flex-col items-center gap-1 p-3 rounded-xl bg-white/3 border border-white/5">
            <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${color} bg-opacity-20 flex items-center justify-center`}>
              <Icon className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-white">{loading ? '…' : value}</span>
            <span className="text-xs text-slate-500">{label}</span>
          </div>
        ))}
      </div>

      {/* Indexed files list */}
      {status?.indexed_files?.length > 0 && (
        <div className="mt-3 pt-3 border-t border-white/5">
          <p className="text-xs text-slate-500 mb-2 font-medium">Indexed Files</p>
          <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
            {status.indexed_files.map((f) => (
              <div key={f} className="flex items-center gap-2 text-xs text-slate-400">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span className="truncate">{f}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
