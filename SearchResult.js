import React, { useState } from 'react';
import '../styles/SearchResult.css';

/**
 * SearchResult — displays one ranked semantic search result.
 * Props:
 *   result: { file_name, chunk_id, text, similarity_score }
 *   rank:   1-based rank position
 */
export default function SearchResult({ result, rank }) {
  const [expanded, setExpanded] = useState(false);
  const { file_name, chunk_id, text, similarity_score } = result;

  const score = Math.round(similarity_score * 100);
  const scoreClass = score >= 75 ? 'high' : score >= 50 ? 'mid' : 'low';

  // Truncate text for collapsed view
  const PREVIEW_LEN = 240;
  const isLong = text.length > PREVIEW_LEN;
  const displayText = !isLong || expanded ? text : text.slice(0, PREVIEW_LEN) + '…';

  return (
    <article className={`result-card rank-${rank <= 3 ? rank : 'other'}`}>
      {/* Rank badge */}
      <div className="result-rank">#{rank}</div>

      {/* Header */}
      <div className="result-header">
        <div className="result-file-info">
          <span className={`result-file-ext ${file_name.endsWith('.pdf') ? 'pdf' : 'txt'}`}>
            {file_name.endsWith('.pdf') ? 'PDF' : 'TXT'}
          </span>
          <span className="result-file-name">{file_name}</span>
          <span className="result-chunk-id">chunk #{chunk_id}</span>
        </div>

        <div className={`score-badge ${scoreClass}`}>
          <div
            className="score-bar"
            style={{ width: `${score}%` }}
          />
          <span className="score-value">{similarity_score.toFixed(4)}</span>
          <span className="score-label">similarity</span>
        </div>
      </div>

      {/* Text content */}
      <div className="result-text-wrapper">
        <p className="result-text">{displayText}</p>
        {isLong && (
          <button
            className="expand-btn"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? '↑ Show less' : '↓ Show more'}
          </button>
        )}
      </div>

      {/* Score visualization */}
      <div className="score-track">
        <div className={`score-fill ${scoreClass}`} style={{ width: `${score}%` }} />
      </div>
    </article>
  );
}
