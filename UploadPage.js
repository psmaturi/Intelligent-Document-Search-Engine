import React, { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import '../styles/UploadPage.css';

const API_BASE = 'http://localhost:8000';

export default function UploadPage({ onUploadSuccess }) {
  const [files, setFiles] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const ACCEPTED_EXTS = ['.pdf', '.txt'];

  const validateFiles = (fileList) =>
    Array.from(fileList).filter((f) => {
      const ext = '.' + f.name.split('.').pop().toLowerCase();
      return ACCEPTED_EXTS.includes(ext);
    });

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const valid = validateFiles(e.dataTransfer.files);
      setFiles((prev) => {
        const names = new Set(prev.map((f) => f.name));
        return [...prev, ...valid.filter((f) => !names.has(f.name))];
      });
    },
    []
  );

  const handleFileInput = (e) => {
    const valid = validateFiles(e.target.files);
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name));
      return [...prev, ...valid.filter((f) => !names.has(f.name))];
    });
  };

  const removeFile = (name) => setFiles((prev) => prev.filter((f) => f.name !== name));

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setResult(null);
    setError(null);

    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));

    try {
      const { data } = await axios.post(`${API_BASE}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(data);
      setFiles([]);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Is the backend running?');
    } finally {
      setUploading(false);
    }
  };

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="upload-page">
      <header className="page-header">
        <div className="page-header-inner">
          <span className="page-eyebrow">Document Indexing</span>
          <h1 className="page-title">Upload Documents</h1>
          <p className="page-subtitle">
            Add PDF or TXT files to the semantic search index. Each document is chunked and
            embedded using <strong>all-MiniLM-L6-v2</strong>.
          </p>
        </div>
      </header>

      <div className="upload-body">
        {/* Drop Zone */}
        <div
          className={`drop-zone ${dragging ? 'dragging' : ''} ${files.length ? 'has-files' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".pdf,.txt"
            style={{ display: 'none' }}
            onChange={handleFileInput}
          />
          <div className="drop-zone-inner">
            <div className="drop-icon">
              {dragging ? '↓' : '⬆'}
            </div>
            <p className="drop-primary">
              {dragging ? 'Release to add files' : 'Drop files here or click to browse'}
            </p>
            <p className="drop-secondary">PDF and TXT files supported</p>
          </div>
        </div>

        {/* File Queue */}
        {files.length > 0 && (
          <div className="file-queue">
            <div className="queue-header">
              <span className="queue-title">Queued Files</span>
              <span className="queue-count">{files.length} file{files.length !== 1 ? 's' : ''}</span>
            </div>
            <ul className="file-list">
              {files.map((file) => (
                <li key={file.name} className="file-item">
                  <span className={`file-type-badge ${file.name.endsWith('.pdf') ? 'pdf' : 'txt'}`}>
                    {file.name.endsWith('.pdf') ? 'PDF' : 'TXT'}
                  </span>
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">{formatBytes(file.size)}</span>
                  <button className="file-remove" onClick={(e) => { e.stopPropagation(); removeFile(file.name); }}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <button
              className={`upload-btn ${uploading ? 'loading' : ''}`}
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? (
                <><span className="spinner" /> Indexing Documents…</>
              ) : (
                <><span>⬆</span> Index {files.length} File{files.length !== 1 ? 's' : ''}</>
              )}
            </button>
          </div>
        )}

        {/* Success */}
        {result && (
          <div className="result-card success">
            <div className="result-header">
              <span className="result-icon">✓</span>
              <span className="result-title">Indexing Complete</span>
            </div>
            <p className="result-message">{result.message}</p>
            <div className="result-stats">
              <div className="result-stat">
                <span className="result-stat-value">{result.chunks_added}</span>
                <span className="result-stat-label">Chunks Added</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{result.total_chunks_indexed}</span>
                <span className="result-stat-label">Total Indexed</span>
              </div>
              <div className="result-stat">
                <span className="result-stat-value">{result.uploaded_files.length}</span>
                <span className="result-stat-label">Files Processed</span>
              </div>
            </div>
            <ul className="result-files">
              {result.uploaded_files.map((f) => (
                <li key={f} className="result-file">
                  <span className="result-file-dot">◈</span> {f}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="result-card error">
            <div className="result-header">
              <span className="result-icon">✕</span>
              <span className="result-title">Upload Failed</span>
            </div>
            <p className="result-message">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
