import { useState, useEffect } from 'react';
import { useLang } from '../i18n.jsx';

function parseDomainFromArchiveUrl(archiveUrl) {
  try {
    const m = archiveUrl.match(/\/web\/\d{8,14}\/(.+)/);
    if (!m) return null;
    const raw = m[1];
    const full = raw.startsWith('http') ? raw : 'https://' + raw;
    return new URL(full).hostname.replace(/^www\./, '');
  } catch { return null; }
}

// Map server response fields → display fields
function normalizeSnapshot(snap) {
  // Server trả về: statuscode, statusColor, statusLabel, statusIcon
  // Component cũ dùng: statusCode, statusMeta
  const statusColorMap = {
    green:  { bg: 'rgba(16,185,129,0.15)',  color: '#10b981', icon: snap.statusIcon || '✓' },
    yellow: { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b', icon: snap.statusIcon || '↗' },
    red:    { bg: 'rgba(239,68,68,0.15)',   color: '#ef4444', icon: snap.statusIcon || '✕' },
    orange: { bg: 'rgba(249,115,22,0.15)',  color: '#f97316', icon: snap.statusIcon || '!' },
    gray:   { bg: 'rgba(90,90,128,0.15)',   color: '#9090b0', icon: snap.statusIcon || '?' },
  };
  return {
    ...snap,
    statusCode: snap.statuscode || snap.statusCode || '?',
    statusMeta: statusColorMap[snap.statusColor] || statusColorMap.gray,
    // redirectTarget từ server là string (hostname), không phải object
    redirectTargetDomain: typeof snap.redirectTarget === 'string' ? snap.redirectTarget
                        : snap.redirectTarget?.hostname || null,
    mimeType: snap.mimetype || snap.mimeType || '',
  };
}

export default function SnapshotModal({ snapshot, onClose }) {
  const [iframeReady, setIframeReady] = useState(false);
  const { t } = useLang();

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => { setIframeReady(false); }, [snapshot]);
  if (!snapshot) return null;

  const s = normalizeSnapshot(snapshot);
  const { timestamp, archiveUrl, statusCode, statusMeta, isRedirect, redirectTargetDomain, mimeType, length } = s;
  const originalDomain = parseDomainFromArchiveUrl(archiveUrl) || s.hostname || '';
  // Nếu là redirect và có domain đích → hiển thị domain đích làm chính
  const domain = (isRedirect && redirectTargetDomain) ? redirectTargetDomain : originalDomain;
  const date = timestamp
    ? new Date(`${timestamp.slice(0,4)}-${timestamp.slice(4,6)}-${timestamp.slice(6,8)}T${timestamp.slice(8,10)}:${timestamp.slice(10,12)}:00Z`)
        .toLocaleString('vi-VN', { timeZone: 'UTC' })
    : 'N/A';
  const fileSize = length > 0 ? `${(length / 1024).toFixed(1)} KB` : 'N/A';
  // Screenshot và iframe dùng domain đích nếu có (trang thực sự được lưu)
  const previewArchiveUrl = (isRedirect && redirectTargetDomain)
    ? `https://web.archive.org/web/${timestamp}/https://${redirectTargetDomain}/`
    : archiveUrl;

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, zIndex:1000, background:'rgba(4,4,12,0.85)', backdropFilter:'blur(12px)', display:'flex', alignItems:'center', justifyContent:'center', padding:'12px', animation:'fadeIn 0.2s ease' }}>
      <div onClick={e => e.stopPropagation()} style={{ width:'100%', maxWidth:'1280px', maxHeight:'96vh', background:'linear-gradient(160deg,#0e0e1f,#0a0a18)', border:'1px solid #2a2a45', borderRadius:'20px', display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:'0 32px 80px rgba(0,0,0,0.8)', animation:'slideUp 0.25s cubic-bezier(0.34,1.56,0.64,1)' }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 20px', borderBottom:'1px solid rgba(42,42,69,0.5)', background:'rgba(255,255,255,0.02)', gap:'12px' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px', minWidth:0, flex:1, flexWrap:'wrap' }}>
            <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`} width="22" height="22" style={{ borderRadius:'6px', flexShrink:0 }} onError={e=>e.target.style.display='none'} />
            <span style={{ fontSize:'15px', fontWeight:'700', color:'#f1f0ff' }}>{domain}</span>
            <div style={{ padding:'3px 10px', borderRadius:'20px', fontSize:'12px', fontWeight:'700', background:statusMeta?.bg||'#1a1a2e', color:statusMeta?.color||'#9090b0', border:`1px solid ${statusMeta?.color||'#9090b0'}30`, fontFamily:'Space Mono, monospace' }}>
              {statusCode} {statusMeta?.icon}
            </div>
            {isRedirect && (
              <div style={{ padding:'3px 10px', borderRadius:'20px', fontSize:'12px', background:'rgba(6,182,212,0.1)', border:'1px solid rgba(6,182,212,0.25)', color:'#06b6d4', fontFamily:'Space Mono, monospace', display:'flex', alignItems:'center', gap:'4px' }}>
                ↗ {redirectTargetDomain || t.redirect}
              </div>
            )}
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'8px', flexShrink:0 }}>
            <div style={{ padding:'4px 10px', background:'rgba(6,182,212,0.08)', border:'1px solid rgba(6,182,212,0.2)', borderRadius:'8px', fontSize:'11px', color: iframeReady ? '#06b6d4' : '#5a5a80', fontFamily:'Space Mono, monospace', display:'flex', alignItems:'center', gap:'6px' }}>
              {iframeReady ? <>🟢 {t.liveView}</> : <><div style={{ width:'8px', height:'8px', borderRadius:'50%', border:'2px solid #5a5a80', borderTopColor:'#a78bfa', animation:'spin-slow 0.8s linear infinite' }} /> Loading...</>}
            </div>
            <a href={previewArchiveUrl} target="_blank" rel="noopener noreferrer" style={{ display:'flex', alignItems:'center', gap:'6px', padding:'7px 14px', borderRadius:'9px', background:'rgba(124,58,237,0.1)', border:'1px solid rgba(124,58,237,0.25)', color:'#a78bfa', textDecoration:'none', fontSize:'12px', fontWeight:'600', fontFamily:'Space Mono, monospace', whiteSpace:'nowrap' }}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(124,58,237,0.2)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(124,58,237,0.1)'}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              {t.openWayback}
            </a>
            <button onClick={onClose} style={{ width:'32px', height:'32px', borderRadius:'8px', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', color:'#9090b0', cursor:'pointer', fontSize:'18px', display:'flex', alignItems:'center', justifyContent:'center' }}
              onMouseEnter={e=>{e.currentTarget.style.background='rgba(239,68,68,0.1)';e.currentTarget.style.color='#ef4444';}} onMouseLeave={e=>{e.currentTarget.style.background='rgba(255,255,255,0.04)';e.currentTarget.style.color='#9090b0';}}>×</button>
          </div>
        </div>

        {/* Body */}
        <div style={{ display:'flex', flex:1, minHeight:0, overflow:'hidden' }}>
          {/* Preview - Live iframe only */}
          <div style={{ flex:1, position:'relative', background:'#06060f', minHeight:'400px' }}>
            {/* Loading spinner - shown until iframe ready */}
            {!iframeReady && (
              <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:'16px', zIndex:1 }}>
                <div style={{ position:'relative', width:'48px', height:'48px' }}>
                  <div style={{ position:'absolute', inset:0, borderRadius:'50%', border:'3px solid rgba(124,58,237,0.15)', borderTopColor:'#7c3aed', animation:'spin-slow 1s linear infinite' }} />
                  <div style={{ position:'absolute', inset:'12px', borderRadius:'50%', border:'2px solid rgba(217,70,239,0.1)', borderTopColor:'#d946ef', animation:'spin-slow 0.7s linear infinite reverse' }} />
                </div>
                <p style={{ color:'#5a5a80', fontSize:'12px', fontFamily:'Space Mono, monospace' }}>{t.loadingIframe}</p>
              </div>
            )}
            <iframe
              src={previewArchiveUrl}
              title={`${domain} archived`}
              onLoad={() => setIframeReady(true)}
              style={{ width:'100%', height:'100%', border:'none', minHeight:'400px', opacity: iframeReady ? 1 : 0, transition:'opacity 0.4s ease' }}
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
            {/* Redirect badge */}
            {isRedirect && redirectTargetDomain && iframeReady && (
              <div style={{ position:'absolute', bottom:'16px', left:'16px', padding:'8px 12px', borderRadius:'10px', background:'rgba(6,182,212,0.15)', border:'1px solid rgba(6,182,212,0.3)', backdropFilter:'blur(8px)', fontSize:'12px', color:'#06b6d4', fontFamily:'Space Mono, monospace' }}>
                ↗ {redirectTargetDomain}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div style={{ width:'230px', flexShrink:0, padding:'16px', borderLeft:'1px solid rgba(42,42,69,0.5)', overflowY:'auto', display:'flex', flexDirection:'column', gap:'14px' }}>
            <InfoSection title={t.secDomain}>
              {isRedirect && redirectTargetDomain ? (
                <>
                  <InfoRow label="Domain gốc" value={<span style={{ color:'#9090b0', fontSize:'12px', fontFamily:'Space Mono, monospace' }}>{originalDomain}</span>} />
                  <InfoRow label="Redirect đến" value={<a href={`https://${redirectTargetDomain}`} target="_blank" rel="noopener noreferrer" style={{ color:'#06b6d4', textDecoration:'none', fontSize:'13px', fontFamily:'Space Mono, monospace', fontWeight:'700' }}>↗ {redirectTargetDomain}</a>} />
                </>
              ) : (
                <InfoRow label="" value={<a href={`https://${domain}`} target="_blank" rel="noopener noreferrer" style={{ color:'#a78bfa', textDecoration:'none', fontSize:'12px', fontFamily:'Space Mono, monospace', wordBreak:'break-all' }}>{domain}</a>} />
              )}
            </InfoSection>
            <InfoSection title={t.secStatus}>
              <InfoRow label="" value={<span style={{ fontFamily:'Space Mono, monospace', fontSize:'13px', fontWeight:'700', color:statusMeta?.color }}>{statusCode} {statusMeta?.icon} {s.statusLabel}</span>} />
            </InfoSection>
            {isRedirect && (
              <InfoSection title={t.secRedirect}>
                <InfoRow label={t.fieldFrom} value={domain} />
                <InfoRow label={t.fieldTo} value={
                  redirectTargetDomain
                    ? <span style={{ color:'#06b6d4', fontWeight:'700', fontSize:'13px' }}>↗ {redirectTargetDomain}</span>
                    : <span style={{ color:'#5a5a80', fontSize:'11px', fontStyle:'italic' }}>{t.noTarget}</span>
                } />
                {!redirectTargetDomain && (
                  <p style={{ fontSize:'10px', color:'#5a5a80', lineHeight:'1.4', marginTop:'4px', fontStyle:'italic' }}>{t.redirectHint}</p>
                )}
              </InfoSection>
            )}
            <InfoSection title={t.secTime}>
              <InfoRow label={t.fieldCaptureDate} value={date} />
              <InfoRow label={t.fieldTimestamp} value={timestamp} mono />
            </InfoSection>
            {mimeType && (
              <InfoSection title={t.secTech}>
                <InfoRow label={t.fieldMime} value={mimeType} mono />
                <InfoRow label={t.fieldSize} value={fileSize} mono />
              </InfoSection>
            )}
            <InfoSection title={t.secArchive}>
              <InfoRow label="" value={<a href={archiveUrl} target="_blank" rel="noopener noreferrer" style={{ color:'#7c3aed', textDecoration:'none', fontSize:'10px', fontFamily:'Space Mono, monospace', wordBreak:'break-all', lineHeight:'1.4' }}>{archiveUrl.replace('https://web.archive.org','…')}</a>} />
            </InfoSection>
          </div>
        </div>
      </div>
      <style>{`@keyframes slideUp { from { opacity:0; transform:scale(0.96) translateY(10px); } to { opacity:1; transform:scale(1) translateY(0); } }`}</style>
    </div>
  );
}

function InfoSection({ title, children }) {
  return (
    <div>
      <div style={{ fontSize:'9px', fontWeight:'700', color:'#4a4a6a', letterSpacing:'1.5px', fontFamily:'Space Mono, monospace', marginBottom:'8px', textTransform:'uppercase' }}>{title}</div>
      <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(42,42,69,0.5)', borderRadius:'8px', padding:'8px 10px', display:'flex', flexDirection:'column', gap:'6px' }}>{children}</div>
    </div>
  );
}
function InfoRow({ label, value, mono }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:'2px' }}>
      {label && <span style={{ fontSize:'9px', color:'#4a4a6a', fontFamily:'Space Mono, monospace', textTransform:'uppercase', letterSpacing:'0.5px' }}>{label}</span>}
      <span style={{ fontSize:'12px', color:'#c0c0e0', wordBreak:'break-word', lineHeight:'1.4', fontFamily:mono?'Space Mono, monospace':'inherit' }}>{value}</span>
    </div>
  );
}
