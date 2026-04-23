import { useState } from 'react'
import Navbar from '../components/Navbar.jsx'
import UploadSection from '../components/UploadSection.jsx'
import SearchSection from '../components/SearchSection.jsx'
import ResultsSection from '../components/ResultsSection.jsx'
import StatusBar from '../components/StatusBar.jsx'
import { Search, Upload, LayoutDashboard, ChevronRight } from 'lucide-react'

const TABS = [
  { id: 'search', label: 'Search',   icon: Search },
  { id: 'upload', label: 'Upload',   icon: Upload },
]

export default function DashboardPage() {
  const [activeTab,      setActiveTab]      = useState('search')
  const [searchResults,  setSearchResults]  = useState(null)
  const [searchLoading,  setSearchLoading]  = useState(false)
  const [uploadTrigger,  setUploadTrigger]  = useState(0)   // increment to refresh status

  function handleUploadSuccess(data) {
    setUploadTrigger(t => t + 1)
  }

  function handleResults(data) {
    setSearchResults(data)
    setSearchLoading(false)
  }

  function handleSearchStart() {
    setSearchLoading(true)
    setSearchResults(null)
  }

  return (
    <div className="min-h-screen bg-[#05051a] flex flex-col">
      <Navbar />

      {/* Page Header */}
      <div className="border-b border-white/5 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <LayoutDashboard className="w-4 h-4" />
            <ChevronRight className="w-3 h-3" />
            <span className="text-slate-300 font-medium">Dashboard</span>
          </div>
          <h1 className="text-xl font-bold text-white mt-1">
            Document Search Engine
          </h1>
        </div>
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* ── Main Content ─────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Tab bar */}
            <div className="flex gap-1 p-1 glass rounded-xl border border-white/8 w-fit mb-8">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  id={`tab-${id}`}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200
                    ${activeTab === id
                      ? 'bg-gradient-to-r from-brand-600 to-blue-500 text-white shadow-md shadow-brand-500/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* ── Search Tab ───────────────────────────────────── */}
            {activeTab === 'search' && (
              <div className="space-y-8 animate-fade-in">
                <SearchSection
                  onResults={handleResults}
                  onSearchStart={handleSearchStart}
                />
                {(searchLoading || searchResults) && (
                  <div className="animate-slide-up">
                    <ResultsSection data={searchResults} loading={searchLoading} />
                  </div>
                )}
              </div>
            )}

            {/* ── Upload Tab ───────────────────────────────────── */}
            {activeTab === 'upload' && (
              <div className="max-w-2xl animate-fade-in">
                <div className="glass-card rounded-2xl border border-white/10 p-8">
                  <UploadSection onUploadSuccess={handleUploadSuccess} />
                </div>

                {/* Quick search switch */}
                <div className="mt-5 p-4 glass rounded-xl border border-white/8 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-white">Ready to search?</p>
                    <p className="text-xs text-slate-400 mt-0.5">Switch to the Search tab to query your documents.</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('search')}
                    className="btn-secondary text-xs px-4 py-2 shrink-0"
                  >
                    <Search className="w-3.5 h-3.5" />
                    Go to Search
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Sidebar ──────────────────────────────────────────── */}
          <aside className="w-full lg:w-72 shrink-0 space-y-6">
            <StatusBar refreshTrigger={uploadTrigger} />

            {/* Quick Tips */}
            <div className="glass rounded-2xl border border-white/8 p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4">💡 Quick Tips</h3>
              <ul className="space-y-3 text-xs text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold shrink-0">1.</span>
                  Upload PDF or TXT documents first
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold shrink-0">2.</span>
                  Type a question in plain English — no keywords needed
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold shrink-0">3.</span>
                  Higher similarity % = better match
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold shrink-0">4.</span>
                  Adjust "Top K" to get more or fewer results
                </li>
              </ul>
            </div>

            {/* API status indicator */}
            <div className="glass rounded-2xl border border-white/8 p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-3">🔌 Backend</h3>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-slate-400">Connected to <code className="text-brand-300 text-xs">localhost:8000</code></span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
