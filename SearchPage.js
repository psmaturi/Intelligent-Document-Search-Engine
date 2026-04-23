import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import SearchResult from '../components/SearchResult';
import '../styles/SearchPage.css';

const API_BASE = 'http://localhost:8000';

const EXAMPLE_QUERIES = [
  'What are the main conclusions of the research?',
  'Explain the methodology used in this study',
  'What are the key findings and recommendations?',
  'Summarize the introduction and background',
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [topK, setTopK] = useState(5);
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const [searchTime, setSearchTime] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSearch = async (q = query) => {
    if (!q.trim()) return;
    setSearching(true);
    setError(null);
    setResults(null);
    const t0 = performance.now();

    try {
      const { data } = await axios.post(
        `${API_BASE}/search`,
        { query: q.trim(), top_k: topK },
        { headers: { 'Content-Type': 'application/json' } }
      );
      setResults(data);
      setSearchTime(((performance.now() - t0) / 1000).toFixed(3));
    } catch (err) {
      setError(err.response?.data?.detail || 'Search failed. Is the backend running?');
    } finally {
      setSearching(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleExampleClick = (q) => {
    setQuery(q);
    handleSearch(q);
  };

  return (
    <div className="search-page">
      <header className="page-header">
        <div className="page-header-inner">
          <span className="page-eyebrow">Semantic Retrieval</span>
          <h1 className="page-title">Search Documents</h1>
          <p className="page-subtitle">
            Ask anything in natural language. Results are ranked by cosine similarity using
            FAISS vector search.
          </p>
        </div>
      </header>

      <div className="search-body">
        {/* Search Bar */}
        <div className="search-bar-wrapper">
          <div className={`search-bar ${searching ? 'searching' : ''}`}>
            <span className="search-bar-icon">◎</span>
            <input
              ref={inputRef}
              className="search-input"
              type="text"
              placeholder="Ask a question about your documents…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={searching}
            />
            {query && (
              <button
                className="search-clear"
                onClick={() => { setQuery(''); setResults(null); inputRef.current?.focus(); }}
              >
                ✕
              </button>
            )}
          </div>

          <div className="search-controls">
            <label className="topk-label">
              <span>Top</span>
              <select
                className="topk-select"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
              >
                {[3, 5, 8, 10].map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
              <span>results</span>
            </label>
            <button
              className={`search-btn ${searching ? 'loading' : ''}`}
              onClick={() => handleSearch()}
              disabled={searching || !query.trim()}
            >
              {searching ? <><span className="spinner" /> Searching…</> : 'Search'}
            </button>
          </div>
        </div>

        {/* Example queries */}
        {!results && !searching && !error && (
          <div className="examples-section">
            <p className="examples-label">Try an example query:</p>
            <div className="examples-list">
              {EXAMPLE_QUERIES.map((q) => (
                <button
                  key={q}
                  className="example-chip"
                  onClick={() => handleExampleClick(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Searching indicator */}
        {searching && (
          <div className="searching-state">
            <div className="pulse-ring" />
            <p>Embedding query and searching FAISS index…</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="search-error">
            <span className="error-icon">✕</span>
            <span>{error}</span>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="results-section">
            <div className="results-meta">
              <span className="results-count">
                {results.total_results} result{results.total_results !== 1 ? 's' : ''}
              </span>
              <span className="results-query">for "{results.query}"</span>
              {searchTime && (
                <span className="results-time">{searchTime}s</span>
              )}
            </div>

            {results.total_results === 0 ? (
              <div className="no-results">
                <p>No matching documents found.</p>
                <p className="no-results-sub">Try rephrasing your query or upload more documents.</p>
              </div>
            ) : (
              <div className="results-list">
                {results.results.map((r, i) => (
                  <SearchResult key={`${r.file_name}-${r.chunk_id}`} result={r} rank={i + 1} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
