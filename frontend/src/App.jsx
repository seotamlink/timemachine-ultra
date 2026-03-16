import { useState } from 'react';
import { useLang } from './i18n.jsx';
import Background from './components/Background.jsx';
import Header from './components/Header.jsx';
import UrlInput from './components/UrlInput.jsx';
import ResultsGrid from './components/ResultsGrid.jsx';
import SnapshotModal from './components/SnapshotModal.jsx';
import EmptyState from './components/EmptyState.jsx';
import BulkBar from './components/BulkBar.jsx';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function App() {
  const [urls, setUrls] = useState(['']);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSnapshot, setSelectedSnapshot] = useState(null);
  const [selectedKeys, setSelectedKeys] = useState(new Set());
  const { t } = useLang();

  const stats = {
    sites: results.length,
    snapshots: results.reduce((sum, r) => sum + (r.snapshots?.length || 0), 0)
  };

  const handleSearch = async () => {
    const validUrls = urls.filter(u => u.trim());
    if (!validUrls.length) return;
    if (validUrls.length > 5) { alert(t.maxUrlsError); return; }

    setLoading(true);
    setResults([]);
    setSelectedKeys(new Set());

    try {
      const res = await fetch(`${API_BASE}/api/snapshots`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urls: validUrls })
      });
      const data = await res.json();
      setResults(data.data || data.results || []);
    } catch (err) {
      console.error('Search failed:', err);
      alert(t.fetchFailed);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (key) => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const selectedSnapshots = results.flatMap(r =>
    (r.snapshots || []).filter(s => {
      const k = `${s.hostname}_${s.timestamp}`;
      return selectedKeys.has(k);
    }).map(s => ({ ...s }))
  );

  return (
    <div style={{ minHeight: '100vh', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <Background />
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px 40px', position: 'relative', zIndex: 1, flex: 1 }}>
        <Header stats={stats} />
        <UrlInput urls={urls} setUrls={setUrls} onSearch={handleSearch} loading={loading} />

        {loading && <LoadingState t={t} />}
        {!loading && results.length === 0 && <EmptyState />}
        {!loading && results.length > 0 && (
          <ResultsGrid
            results={results}
            onSelectSnapshot={setSelectedSnapshot}
            selectedKeys={selectedKeys}
            onToggleSelect={toggleSelect}
          />
        )}
      </div>

      {selectedSnapshot && (
        <SnapshotModal snapshot={selectedSnapshot} onClose={() => setSelectedSnapshot(null)} />
      )}
      {selectedKeys.size > 0 && (
        <BulkBar count={selectedKeys.size} snapshots={selectedSnapshots}
          onClear={() => setSelectedKeys(new Set())} />
      )}

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '18px 0 22px',
        borderTop: '1px solid rgba(42,42,69,0.4)',
        position: 'relative',
        zIndex: 1,
        flexShrink: 0,
      }}>
        <p style={{
          fontSize: '13px',
          color: '#4a4a6a',
          fontFamily: 'Space Mono, monospace',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          flexWrap: 'wrap',
        }}>
          Copyright 2026 ©{' '}
          <a
            href="https://t.me/seotamlink"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: '#7c3aed',
              textDecoration: 'none',
              fontWeight: '700',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#d946ef'}
            onMouseLeave={e => e.currentTarget.style.color = '#7c3aed'}
          >
            seotamlink
          </a>
        </p>
      </footer>
    </div>
  );
}

function LoadingState({ t }) {
  return (
    <div style={{ textAlign: 'center', padding: '80px 0', animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px', position: 'relative', width: '64px', height: '64px', margin: '0 auto 24px' }}>
        <div style={{
          position: 'absolute', inset: 0,
          borderRadius: '50%',
          border: '3px solid rgba(124,58,237,0.15)', borderTopColor: '#7c3aed',
          animation: 'spin-slow 1s linear infinite'
        }} />
        <div style={{
          position: 'absolute', inset: '17px',
          borderRadius: '50%',
          border: '2px solid rgba(217,70,239,0.15)', borderTopColor: '#d946ef',
          animation: 'spin-slow 0.7s linear infinite reverse'
        }} />
      </div>
      <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f1f0ff', marginBottom: '8px' }}>
        {t.loadingTitle}
      </h3>
      <p style={{ color: '#5a5a80', fontSize: '13px', fontFamily: 'Space Mono, monospace' }}>
        {t.loadingDesc}
      </p>
    </div>
  );
}
