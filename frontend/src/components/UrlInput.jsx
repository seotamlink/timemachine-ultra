import { useState } from 'react';
import { useLang } from '../i18n.jsx';

const MAX_URLS = 5;

export default function UrlInput({ urls, setUrls, onSearch, loading }) {
  const [focused, setFocused] = useState(null);
  const { t } = useLang();

  const handleChange = (i, val) => { const n = [...urls]; n[i] = val; setUrls(n); };
  const handleAdd = () => { if (urls.length < MAX_URLS) setUrls([...urls, '']); };
  const handleRemove = (i) => { if (urls.length > 1) setUrls(urls.filter((_, idx) => idx !== i)); };
  const handleKeyDown = (e) => { if (e.key === 'Enter') onSearch(); };
  const validCount = urls.filter(u => u.trim()).length;

  return (
    <div style={{ marginBottom: '40px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
        {urls.map((url, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              flex: 1, display: 'flex', alignItems: 'center', gap: '12px',
              padding: '0 18px', height: '54px',
              background: focused === i ? 'rgba(124,58,237,0.08)' : 'rgba(26,26,46,0.8)',
              border: `1px solid ${focused === i ? '#7c3aed' : '#2a2a45'}`,
              borderRadius: '12px', transition: 'all 0.2s ease',
              boxShadow: focused === i ? '0 0 0 3px rgba(124,58,237,0.15)' : 'none'
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, opacity: 0.4 }}>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="#5a5a80"/>
              </svg>
              <input type="text" value={url}
                onChange={e => handleChange(i, e.target.value)}
                onFocus={() => setFocused(i)} onBlur={() => setFocused(null)}
                onKeyDown={handleKeyDown}
                placeholder={i === 0 ? t.placeholder0 : t.placeholderN(i + 1)}
                style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#f1f0ff', fontSize: '14px', fontFamily: 'Space Mono, monospace' }}
              />
              {url && <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', flexShrink: 0 }} />}
            </div>
            {urls.length > 1 && (
              <button onClick={() => handleRemove(i)} style={{
                width: '40px', height: '40px', borderRadius: '10px',
                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
              }}>×</button>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {urls.length < MAX_URLS && (
          <button onClick={handleAdd} style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '0 20px', height: '48px',
            background: 'rgba(255,255,255,0.03)', border: '1px solid #2a2a45',
            borderRadius: '10px', color: '#9090b0', cursor: 'pointer',
            fontSize: '13px', fontFamily: 'Syne, sans-serif', fontWeight: '600', transition: 'all 0.2s'
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor='#7c3aed'; e.currentTarget.style.color='#a78bfa'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='#2a2a45'; e.currentTarget.style.color='#9090b0'; }}
          >
            + {t.addSite}
          </button>
        )}
        <button onClick={onSearch} disabled={loading || validCount === 0} style={{
          flex: 1, height: '48px', borderRadius: '10px', border: 'none',
          background: loading || validCount === 0 ? 'rgba(124,58,237,0.3)' : 'linear-gradient(135deg, #7c3aed 0%, #d946ef 100%)',
          color: 'white', fontSize: '14px', fontWeight: '700', fontFamily: 'Syne, sans-serif',
          cursor: loading || validCount === 0 ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
          transition: 'all 0.3s ease', opacity: loading || validCount === 0 ? 0.6 : 1
        }}>
          {loading ? t.searching : t.searchArchives}
          {!loading && validCount > 0 && (
            <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '20px', padding: '2px 8px', fontSize: '11px' }}>
              {t.siteCount(validCount)}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
