import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useLocation } from 'react-router-dom';
import axios from 'axios';
import UploadPage from './pages/UploadPage';
import SearchPage from './pages/SearchPage';
import './styles/App.css';

const API_BASE = 'http://localhost:8000';

export default function App() {
  const [indexStatus, setIndexStatus] = useState(null);
  const location = useLocation();

  const fetchStatus = async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/status`);
      setIndexStatus(data);
    } catch {
      setIndexStatus(null);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, [location.pathname]);

  return (
    <div className="app-shell">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">◈</span>
          <span className="brand-name">DocSearch</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">⬆</span>
            <span>Upload</span>
          </NavLink>
          <NavLink to="/search" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">◎</span>
            <span>Search</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          {indexStatus ? (
            <div className="index-stats">
              <div className="stat-pill">
                <span className="stat-dot pulse" />
                <span className="stat-label">Index Live</span>
              </div>
              <div className="stat-row">
                <span className="stat-key">Vectors</span>
                <span className="stat-val">{indexStatus.total_vectors.toLocaleString()}</span>
              </div>
              <div className="stat-row">
                <span className="stat-key">Documents</span>
                <span className="stat-val">{indexStatus.total_documents}</span>
              </div>
            </div>
          ) : (
            <div className="index-stats offline">
              <div className="stat-pill">
                <span className="stat-dot" />
                <span className="stat-label">Backend Offline</span>
              </div>
            </div>
          )}
          <div className="model-tag">
            <span>all-MiniLM-L6-v2</span>
            <span className="model-badge">FAISS</span>
          </div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<UploadPage onUploadSuccess={fetchStatus} />} />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </main>
    </div>
  );
}
