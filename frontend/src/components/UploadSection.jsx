import { useCallback, useRef, useState } from 'react'
import { Upload, FileText, CheckCircle2, XCircle, AlertCircle, X, CloudUpload, Loader2 } from 'lucide-react'
import { uploadDocuments } from '../services/api.js'

const ACCEPTED = ['application/pdf', 'text/plain']
const ACCEPT_EXT = '.pdf,.txt'

function fileIcon(file) {
  return file.name.endsWith('.pdf')
    ? '📄'
    : '📝'
}

export default function UploadSection({ onUploadSuccess }) {
  const [files, setFiles]           = useState([])
  const [dragging, setDragging]     = useState(false)
  const [uploading, setUploading]   = useState(false)
  const [progress, setProgress]     = useState(0)
  const [result, setResult]         = useState(null)   // { type: 'success'|'error', msg }
  const inputRef                    = useRef(null)

  /* ─── File validation ─────────────────────────────────────────────── */
  function validateFiles(incoming) {
    const valid = []
    const rejected = []
    incoming.forEach((f) => {
      if (ACCEPTED.includes(f.type) || f.name.match(/\.(pdf|txt)$/i)) {
        valid.push(f)
      } else {
        rejected.push(f.name)
      }
    })
    if (rejected.length) {
      setResult({ type: 'warning', msg: `Unsupported: ${rejected.join(', ')}. Only PDF & TXT allowed.` })
    }
    return valid
  }

  /* ─── Drag events ─────────────────────────────────────────────────── */
  const onDragOver  = useCallback((e) => { e.preventDefault(); setDragging(true) }, [])
  const onDragLeave = useCallback(() => setDragging(false), [])
  const onDrop      = useCallback((e) => {
    e.preventDefault()
    setDragging(false)
    const dropped = Array.from(e.dataTransfer.files)
    setFiles((prev) => [...prev, ...validateFiles(dropped)])
  }, [])

  /* ─── File input ──────────────────────────────────────────────────── */
  function onFileChange(e) {
    const selected = Array.from(e.target.files || [])
    setFiles((prev) => [...prev, ...validateFiles(selected)])
    e.target.value = ''
  }

  function removeFile(idx) {
    setFiles((prev) => prev.filter((_, i) => i !== idx))
  }

  /* ─── Upload ──────────────────────────────────────────────────────── */
  async function handleUpload() {
    if (!files.length) return
    setUploading(true)
    setProgress(0)
    setResult(null)

    try {
      const data = await uploadDocuments(files, setProgress)
      setResult({
        type: 'success',
        msg: `✅ ${data.message}  |  ${data.chunks_added} chunks added  |  ${data.total_vectors} total vectors`,
      })
      setFiles([])
      if (onUploadSuccess) onUploadSuccess(data)
    } catch (err) {
      setResult({ type: 'error', msg: err.message })
    } finally {
      setUploading(false)
      setProgress(0)
    }
  }

  return (
    <section id="upload-section" className="w-full">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-blue-500 flex items-center justify-center shadow-lg shadow-brand-500/30">
          <CloudUpload className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Upload Documents</h2>
          <p className="text-sm text-slate-400">Add PDF or TXT files to your knowledge base</p>
        </div>
      </div>

      {/* Drop Zone */}
      <div
        id="drop-zone"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed py-12 px-6 cursor-pointer transition-all duration-300
          ${dragging ? 'drop-zone-active' : 'border-white/15 hover:border-brand-400/40 hover:bg-brand-500/5'}
          ${uploading ? 'pointer-events-none opacity-60' : ''}`}
      >
        {/* Ambient glow when dragging */}
        {dragging && (
          <div className="absolute inset-0 rounded-2xl bg-brand-500/5 pointer-events-none" />
        )}

        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center
          bg-gradient-to-br from-brand-500/20 to-blue-500/20 border border-brand-400/20
          ${dragging ? 'scale-110' : 'group-hover:scale-105'} transition-transform duration-300`}>
          <Upload className={`w-7 h-7 ${dragging ? 'text-brand-300' : 'text-brand-400'} transition-colors`} />
        </div>

        <div className="text-center">
          <p className="text-base font-semibold text-white">
            {dragging ? 'Drop files here' : 'Drag & drop files here'}
          </p>
          <p className="text-sm text-slate-400 mt-1">
            or <span className="text-brand-400 font-medium underline underline-offset-2">browse files</span>
          </p>
          <p className="text-xs text-slate-500 mt-2">Supports PDF and TXT files</p>
        </div>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_EXT}
          onChange={onFileChange}
          className="hidden"
          id="file-input"
        />
      </div>

      {/* Selected Files */}
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((f, idx) => (
            <div key={idx} className="flex items-center gap-3 px-4 py-3 rounded-xl glass border border-white/8 group">
              <span className="text-2xl">{fileIcon(f)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{f.name}</p>
                <p className="text-xs text-slate-500">{(f.size / 1024).toFixed(1)} KB</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(idx) }}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 opacity-0 group-hover:opacity-100 transition-all duration-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Progress bar */}
      {uploading && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Uploading & indexing…</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full score-bar transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Result Banner */}
      {result && (
        <div className={`mt-4 flex items-start gap-3 px-4 py-3 rounded-xl border text-sm
          ${result.type === 'success' ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300' : ''}
          ${result.type === 'error'   ? 'bg-red-500/10 border-red-400/30 text-red-300' : ''}
          ${result.type === 'warning' ? 'bg-amber-500/10 border-amber-400/30 text-amber-300' : ''}`}
        >
          {result.type === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />}
          {result.type === 'error'   && <XCircle     className="w-4 h-4 mt-0.5 shrink-0" />}
          {result.type === 'warning' && <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />}
          <span>{result.msg}</span>
        </div>
      )}

      {/* Upload Button */}
      <button
        id="upload-btn"
        onClick={handleUpload}
        disabled={!files.length || uploading}
        className="mt-5 w-full btn-primary justify-center py-3.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        {uploading ? (
          <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
        ) : (
          <><Upload className="w-4 h-4" /> Upload {files.length > 0 ? `${files.length} file${files.length > 1 ? 's' : ''}` : 'Files'}</>
        )}
      </button>
    </section>
  )
}
