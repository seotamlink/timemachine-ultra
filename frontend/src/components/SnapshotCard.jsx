import { useState } from 'react';
import { useLang } from '../i18n.jsx';

const STATUS_COLOR_MAP = {
  green:  { bg: 'rgba(16,185,129,0.15)',  color: '#10b981' },
  yellow: { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b' },
  red:    { bg: 'rgba(239,68,68,0.15)',   color: '#ef4444' },
  orange: { bg: 'rgba(249,115,22,0.15)',  color: '#f97316' },
  gray:   { bg: 'rgba(90,90,128,0.15)',   color: '#9090b0' },
};

export default function SnapshotCard({ snapshot, onClick, isSelected, onToggleSelect, index }) {
  const [imgError, setImgError] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const { t } = useLang();

  // Normalize fields: server uses statuscode (lowercase), statusColor, statusIcon
  const statusCode = snapshot.statuscode || snapshot.statusCode || '?';
  const statusMeta = STATUS_COLOR_MAP[snapshot.statusColor] || STATUS_COLOR_MAP.gray;
  const statusIcon = snapshot.statusIcon || '';
  const { hostname, thumbnailUrl, isRedirect, redirectTarget } = snapshot;
  // redirectTarget từ server là string
  const redirectDomain = typeof redirectTarget === 'string' ? redirectTarget
                       : redirectTarget?.hostname || null;

  const timestamp = snapshot.timestamp || '';
  const date = timestamp.length >= 8
    ? `${timestamp.slice(0,4)}/${timestamp.slice(4,6)}/${timestamp.slice(6,8)}`
    : 'N/A';

  return (
    <div style={{
      position: 'relative',
      background: isSelected ? 'rgba(124,58,237,0.08)' : 'rgba(18,18,35,0.8)',
      border: `1px solid ${isSelected ? 'rgba(124,58,237,0.5)' : '#2a2a45'}`,
      borderRadius: '14px', overflow: 'hidden', cursor: 'pointer',
      transition: 'all 0.22s cubic-bezier(0.34,1.56,0.64,1)',
      animation: `fadeIn 0.4s ease ${Math.min(index, 8) * 0.05}s both`,
      boxShadow: isSelected ? '0 0 0 2px rgba(124,58,237,0.3)' : 'none'
    }}
      onClick={onClick}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-3px) scale(1.01)';
        e.currentTarget.style.borderColor = '#7c3aed80';
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0) scale(1)';
        e.currentTarget.style.borderColor = isSelected ? 'rgba(124,58,237,0.5)' : '#2a2a45';
        e.currentTarget.style.boxShadow = isSelected ? '0 0 0 2px rgba(124,58,237,0.3)' : 'none';
      }}
    >
      {/* Checkbox */}
      <div onClick={e => { e.stopPropagation(); onToggleSelect(); }} style={{
        position: 'absolute', top: '10px', left: '10px', zIndex: 5,
        width: '22px', height: '22px', borderRadius: '7px',
        border: `2px solid ${isSelected ? '#7c3aed' : 'rgba(255,255,255,0.2)'}`,
        background: isSelected ? '#7c3aed' : 'rgba(0,0,0,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', transition: 'all 0.15s ease', backdropFilter: 'blur(4px)'
      }}>
        {isSelected && <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
          <path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>}
      </div>

      {/* Thumbnail */}
      <div style={{ position: 'relative', height: '140px', overflow: 'hidden', background: '#0a0a18' }}>
        {!imgError && thumbnailUrl && (
          <img src={thumbnailUrl} alt={`${hostname} preview`}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', transition: 'opacity 0.3s', opacity: imgLoaded ? 1 : 0 }}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)} />
        )}
        {!imgLoaded && !imgError && (
          <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
            <div style={{ width:'24px', height:'24px', border:'2px solid rgba(124,58,237,0.3)', borderTopColor:'#7c3aed', borderRadius:'50%', animation:'spin-slow 1s linear infinite' }} />
          </div>
        )}
        {imgError && (
          <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'8px' }}>
            <div style={{ fontSize:'28px', opacity:0.3 }}>🌐</div>
            <span style={{ fontSize:'10px', color:'#3a3a5a', fontFamily:'Space Mono, monospace' }}>{t.noPreview}</span>
          </div>
        )}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(12,12,25,0.9) 0%, transparent 60%)' }} />

        {/* Status badge */}
        <div style={{
          position:'absolute', top:'10px', right:'10px',
          padding:'3px 8px', borderRadius:'6px', fontSize:'11px', fontWeight:'700',
          fontFamily:'Space Mono, monospace', letterSpacing:'0.5px',
          background: statusMeta.bg, color: statusMeta.color,
          border: `1px solid ${statusMeta.color}40`,
          backdropFilter:'blur(4px)'
        }}>{statusIcon} {statusCode}</div>

        {/* Redirect badge - now shows actual domain */}
        {isRedirect && (
          <div style={{
            position:'absolute', bottom:'10px', right:'10px',
            padding:'2px 7px', borderRadius:'5px', fontSize:'10px',
            background:'rgba(6,182,212,0.15)', border:'1px solid rgba(6,182,212,0.3)',
            color:'#06b6d4', fontFamily:'Space Mono, monospace', backdropFilter:'blur(4px)',
            maxWidth:'130px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'
          }}>↗ {redirectDomain || t.redirect}</div>
        )}

        <div className="crd-hover" style={{
          position:'absolute', inset:0, background:'rgba(124,58,237,0.15)',
          display:'flex', alignItems:'center', justifyContent:'center',
          opacity:0, transition:'opacity 0.2s'
        }}>
          <span style={{
            background:'linear-gradient(135deg,#7c3aed,#d946ef)', borderRadius:'8px',
            padding:'8px 16px', color:'white', fontSize:'11px', fontWeight:'700',
            fontFamily:'Space Mono, monospace', letterSpacing:'1px'
          }}>{t.viewDetail}</span>
        </div>
      </div>

      {/* Preload iframe ẩn - load trước khi user bấm */}
      <iframe
        src={snapshot.archiveUrl}
        title="preload"
        style={{ display:'none' }}
        sandbox="allow-scripts allow-same-origin"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Footer */}
      <div style={{ padding:'12px 14px' }}>
        <div style={{ fontSize:'12px', fontWeight:'700', color:'#c0c0e0', marginBottom:'4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{hostname}</div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <span style={{ fontSize:'11px', color:'#5a5a80', fontFamily:'Space Mono, monospace' }}>{date}</span>
          <span style={{ fontSize:'10px', color: statusMeta.color }}>{statusIcon}</span>
        </div>
      </div>

      <style>{`.crd-hover { opacity: 0 !important; } *:hover > .crd-hover { opacity: 1 !important; }`}</style>
    </div>
  );
}
