import { useState } from 'react';
import { useLang } from '../i18n.jsx';

export default function BulkBar({ count, snapshots, onClear }) {
  const [opening, setOpening] = useState(false);
  const { t } = useLang();

  const handleOpenAll = () => {
    setOpening(true);
    snapshots.forEach((snap, i) => {
      setTimeout(() => window.open(snap.archiveUrl, '_blank', 'noopener,noreferrer'), i * 300);
    });
    setTimeout(() => setOpening(false), snapshots.length * 300 + 500);
  };

  const handleCopyAll = () => {
    const text = snapshots.map(s => s.archiveUrl).join('\n');
    navigator.clipboard.writeText(text).catch(() => {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta);
      ta.select(); document.execCommand('copy');
      document.body.removeChild(ta);
    });
  };

  return (
    <div style={{
      position: 'fixed', bottom: '28px', left: '50%',
      transform: 'translateX(-50%)', zIndex: 900,
      animation: 'slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)'
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '14px 20px',
        background: 'linear-gradient(135deg, rgba(15,15,30,0.96), rgba(20,20,40,0.96))',
        border: '1px solid rgba(124,58,237,0.4)', borderRadius: '16px',
        boxShadow: '0 16px 48px rgba(0,0,0,0.6), 0 0 32px rgba(124,58,237,0.15)',
        backdropFilter: 'blur(20px)', whiteSpace: 'nowrap'
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          padding: '6px 14px',
          background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
          borderRadius: '20px'
        }}>
          <div style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: '#7c3aed', boxShadow: '0 0 8px rgba(124,58,237,0.8)',
            animation: 'pulse-glow 1.5s ease-in-out infinite'
          }} />
          <span style={{ color: '#a78bfa', fontSize: '13px', fontWeight: '700', fontFamily: 'Space Mono, monospace' }}>
            {t.selected(count)}
          </span>
        </div>

        <button onClick={handleCopyAll} style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '10px', color: '#c0c0e0', cursor: 'pointer',
          fontSize: '12px', fontFamily: 'Space Mono, monospace', fontWeight: '600', transition: 'all 0.2s'
        }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.08)'; e.currentTarget.style.color='#fff'; }}
          onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.04)'; e.currentTarget.style.color='#c0c0e0'; }}
        >
          📋 {t.copyUrls}
        </button>

        <div style={{ width: '1px', height: '28px', background: 'rgba(255,255,255,0.08)' }} />

        <button onClick={handleOpenAll} disabled={opening} style={{
          display: 'flex', alignItems: 'center', gap: '9px', padding: '9px 20px',
          background: opening ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg, #7c3aed, #d946ef)',
          border: 'none', borderRadius: '10px', color: '#fff',
          cursor: opening ? 'not-allowed' : 'pointer',
          fontSize: '13px', fontWeight: '700', fontFamily: 'Space Mono, monospace',
          transition: 'all 0.2s',
          boxShadow: opening ? 'none' : '0 0 20px rgba(124,58,237,0.4)',
          opacity: opening ? 0.7 : 1
        }}>
          {opening ? `⏳ ${t.opening}` : `↗ ${t.openTabs(count)}`}
        </button>

        <button onClick={onClear} title={t.clearSelection} style={{
          width: '32px', height: '32px', borderRadius: '8px',
          background: 'transparent', border: '1px solid rgba(239,68,68,0.2)',
          color: '#ef444460', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px', transition: 'all 0.2s'
        }}
          onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.1)'; e.currentTarget.style.color='#ef4444'; }}
          onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#ef444460'; }}
        >×</button>
      </div>
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </div>
  );
}
