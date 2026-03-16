import { useState } from 'react';
import { useLang } from '../i18n.jsx';

const STATUS_COLOR = {
  green:  { color: '#10b981', bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)'  },
  yellow: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.3)'  },
  red:    { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.3)'   },
  orange: { color: '#f97316', bg: 'rgba(249,115,22,0.12)', border: 'rgba(249,115,22,0.3)'  },
  gray:   { color: '#9090b0', bg: 'rgba(90,90,128,0.12)',  border: 'rgba(90,90,128,0.3)'   },
};

export default function ResultsGrid({ results, onSelectSnapshot, selectedKeys, onToggleSelect }) {
  const [activeTab, setActiveTab] = useState(0);
  if (!results || results.length === 0) return null;

  // 1 domain → card grid
  if (results.length === 1) {
    return (
      <SingleSite
        siteResult={results[0]}
        onSelectSnapshot={onSelectSnapshot}
        selectedKeys={selectedKeys}
        onToggleSelect={onToggleSelect}
      />
    );
  }

  // 2+ domain → Tab + Table
  const active = results[Math.min(activeTab, results.length - 1)];

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      {/* ── Tab bar ── */}
      <div style={{
        display: 'flex', gap: '0', marginBottom: '0',
        borderBottom: '2px solid rgba(42,42,69,0.7)',
        overflowX: 'auto',
      }}>
        {results.map((r, i) => {
          const isActive = i === activeTab;
          const count = r.snapshots?.length || 0;
          return (
            <button key={i} onClick={() => setActiveTab(i)} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 20px',
              border: 'none', cursor: 'pointer',
              background: isActive ? 'rgba(124,58,237,0.1)' : 'transparent',
              borderBottom: isActive ? '2px solid #7c3aed' : '2px solid transparent',
              marginBottom: '-2px',
              color: isActive ? '#f1f0ff' : '#5a5a80',
              fontFamily: 'Syne, sans-serif', fontWeight: '700', fontSize: '13px',
              transition: 'all 0.18s', whiteSpace: 'nowrap', flexShrink: 0,
            }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.color='#c0c0e0'; e.currentTarget.style.background='rgba(255,255,255,0.03)'; }}}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.color='#5a5a80'; e.currentTarget.style.background='transparent'; }}}
            >
              <img src={`https://www.google.com/s2/favicons?domain=${r.hostname}&sz=16`}
                width="14" height="14" style={{ borderRadius: '3px', flexShrink: 0 }}
                onError={e => e.target.style.display='none'} />
              <span>{r.hostname}</span>
              <span style={{
                padding: '2px 8px', borderRadius: '20px', fontSize: '10px',
                fontFamily: 'Space Mono, monospace', fontWeight: '700',
                background: isActive ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.05)',
                color: isActive ? '#a78bfa' : '#4a4a6a',
                border: `1px solid ${isActive ? 'rgba(124,58,237,0.4)' : 'rgba(255,255,255,0.07)'}`,
              }}>{count}</span>
              {r.error && <span style={{ color:'#ef4444', fontSize:'12px' }}>⚠</span>}
            </button>
          );
        })}
      </div>

      {/* ── Table panel ── */}
      <div style={{
        background: 'rgba(8,8,18,0.7)',
        border: '1px solid rgba(42,42,69,0.6)',
        borderTop: 'none',
        borderRadius: '0 0 14px 14px',
        overflow: 'hidden',
        animation: 'fadeIn 0.2s ease',
      }}>
        <SnapshotTable
          key={activeTab}
          siteResult={active}
          onSelectSnapshot={onSelectSnapshot}
          selectedKeys={selectedKeys}
          onToggleSelect={onToggleSelect}
        />
      </div>
    </div>
  );
}

// ─── Table view ────────────────────────────────────────────────────
function SnapshotTable({ siteResult, onSelectSnapshot, selectedKeys, onToggleSelect }) {
  const { url, hostname, snapshots, error } = siteResult;
  const { t } = useLang();
  const [hoverRow, setHoverRow] = useState(null);

  if (error) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#9090b0', fontFamily: 'Space Mono, monospace', fontSize: '13px' }}>
      ⚠ {t.fetchError(error)}
    </div>
  );

  if (!snapshots || snapshots.length === 0) return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#5a5a80', fontFamily: 'Space Mono, monospace', fontSize: '13px' }}>
      {t.noSnapshots}
    </div>
  );

  const allSelected = snapshots.every(s => selectedKeys.has(`${s.hostname}_${s.timestamp}`));
  const toggleAll = () => {
    snapshots.forEach(s => {
      const key = `${s.hostname}_${s.timestamp}`;
      if (allSelected ? selectedKeys.has(key) : !selectedKeys.has(key)) onToggleSelect(key);
    });
  };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr style={{ background: 'rgba(124,58,237,0.06)', borderBottom: '1px solid rgba(42,42,69,0.8)' }}>
            <Th w="44px">
              <Checkbox checked={allSelected} onChange={toggleAll} />
            </Th>
            <Th w="160px">Ngày chụp</Th>
            <Th w="110px">HTTP Status</Th>
            <Th>URL Archive</Th>
            <Th w="180px">Redirect đến</Th>
            <Th w="100px" center>Thao tác</Th>
          </tr>
        </thead>
        <tbody>
          {snapshots.map((snap, i) => {
            const key = `${snap.hostname}_${snap.timestamp}`;
            const isSelected = selectedKeys.has(key);
            const sc = STATUS_COLOR[snap.statusColor] || STATUS_COLOR.gray;
            const redirectDomain = typeof snap.redirectTarget === 'string'
              ? snap.redirectTarget
              : snap.redirectTarget?.hostname || null;

            return (
              <tr key={i}
                onMouseEnter={() => setHoverRow(i)}
                onMouseLeave={() => setHoverRow(null)}
                style={{
                  borderBottom: '1px solid rgba(42,42,69,0.4)',
                  background: isSelected
                    ? 'rgba(124,58,237,0.08)'
                    : hoverRow === i
                      ? 'rgba(255,255,255,0.03)'
                      : 'transparent',
                  transition: 'background 0.15s',
                  cursor: 'pointer',
                }}
                onClick={() => onSelectSnapshot({ ...snap, siteUrl: url })}
              >
                {/* Checkbox */}
                <Td onClick={e => { e.stopPropagation(); onToggleSelect(key); }} center>
                  <Checkbox checked={isSelected} onChange={() => onToggleSelect(key)} />
                </Td>

                {/* Date */}
                <Td mono>
                  <div style={{ color: '#c0c0e0', fontSize: '12px' }}>
                    {snap.timestamp?.slice(0,4)}/{snap.timestamp?.slice(4,6)}/{snap.timestamp?.slice(6,8)}
                  </div>
                  <div style={{ color: '#4a4a6a', fontSize: '10px', marginTop: '2px' }}>
                    {snap.timestamp?.slice(8,10)}:{snap.timestamp?.slice(10,12)}
                  </div>
                </Td>

                {/* Status */}
                <Td>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: '5px',
                    padding: '3px 10px', borderRadius: '20px',
                    background: sc.bg, border: `1px solid ${sc.border}`,
                    color: sc.color, fontSize: '11px',
                    fontFamily: 'Space Mono, monospace', fontWeight: '700',
                  }}>
                    {snap.statusIcon} {snap.statuscode}
                  </span>
                </Td>

                {/* Archive URL */}
                <Td>
                  <span style={{
                    color: '#5a5a80', fontSize: '11px',
                    fontFamily: 'Space Mono, monospace',
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap', display: 'block', maxWidth: '340px',
                  }}>
                    {snap.archiveUrl?.replace('https://web.archive.org/web/', '')}
                  </span>
                </Td>

                {/* Redirect */}
                <Td>
                  {snap.isRedirect && (
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      padding: '3px 10px', borderRadius: '20px',
                      background: redirectDomain ? 'rgba(6,182,212,0.1)' : 'rgba(245,158,11,0.08)',
                      border: `1px solid ${redirectDomain ? 'rgba(6,182,212,0.3)' : 'rgba(245,158,11,0.2)'}`,
                      color: redirectDomain ? '#06b6d4' : '#f59e0b',
                      fontSize: '11px', fontFamily: 'Space Mono, monospace', fontWeight: '600',
                      maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      ↗ {redirectDomain || t.redirect}
                    </span>
                  )}
                </Td>

                {/* Action */}
                <Td center onClick={e => e.stopPropagation()}>
                  <a href={snap.archiveUrl} target="_blank" rel="noopener noreferrer"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '5px',
                      padding: '5px 12px', borderRadius: '8px',
                      background: 'rgba(124,58,237,0.1)',
                      border: '1px solid rgba(124,58,237,0.25)',
                      color: '#a78bfa', textDecoration: 'none',
                      fontSize: '11px', fontFamily: 'Space Mono, monospace', fontWeight: '600',
                      transition: 'all 0.15s', whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background='rgba(124,58,237,0.22)'; e.currentTarget.style.color='#fff'; }}
                    onMouseLeave={e => { e.currentTarget.style.background='rgba(124,58,237,0.1)'; e.currentTarget.style.color='#a78bfa'; }}
                  >
                    ↗ Mở
                  </a>
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Single site (1 domain) - card grid giữ nguyên ─────────────────
function SingleSite({ siteResult, onSelectSnapshot, selectedKeys, onToggleSelect }) {
  const { url, hostname, snapshots, totalFound, latestSnapshot, error } = siteResult;
  const { t } = useLang();

  return (
    <div style={{ marginBottom: '48px', animation: 'fadeIn 0.4s ease' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '20px', paddingBottom: '16px',
        borderBottom: '1px solid rgba(42,42,69,0.5)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img src={`https://www.google.com/s2/favicons?domain=${hostname}&sz=32`}
            alt="" width="24" height="24" style={{ borderRadius: '6px' }}
            onError={e => e.target.style.display='none'} />
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#f1f0ff' }}>{hostname}</h2>
            <p style={{ fontSize: '11px', color: '#5a5a80', fontFamily: 'Space Mono, monospace', marginTop: '2px' }}>{url}</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {error ? (
            <Badge text={t.error} color="#ef4444" bg="rgba(239,68,68,0.1)" />
          ) : (
            <>
              <Badge text={t.snapshotCount(totalFound)} color="#06b6d4" bg="rgba(6,182,212,0.1)" />
              {latestSnapshot && <Badge text={t.available} color="#10b981" bg="rgba(16,185,129,0.1)" />}
            </>
          )}
        </div>
      </div>

      {/* Cards */}
      {error ? (
        <div style={{ padding:'24px', background:'rgba(239,68,68,0.04)', border:'1px solid rgba(239,68,68,0.15)', borderRadius:'12px', color:'#9090b0', fontFamily:'Space Mono, monospace', fontSize:'13px' }}>
          {t.errorPrefix} {t.fetchError(error)}
        </div>
      ) : snapshots.length === 0 ? (
        <div style={{ padding:'24px', background:'rgba(255,255,255,0.02)', border:'1px solid #2a2a45', borderRadius:'12px', color:'#5a5a80', fontFamily:'Space Mono, monospace', fontSize:'13px', textAlign:'center' }}>
          {t.noSnapshots}
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:'14px' }}>
          {snapshots.map((snap, i) => {
            const key = `${snap.hostname}_${snap.timestamp}`;
            return (
              <SnapCard key={i}
                snap={snap} snapKey={key}
                isSelected={selectedKeys.has(key)}
                onToggle={() => onToggleSelect(key)}
                onClick={() => onSelectSnapshot({ ...snap, siteUrl: url })}
                index={i}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Card nhỏ gọn (chỉ dùng cho single domain) ────────────────────
function SnapCard({ snap, snapKey, isSelected, onToggle, onClick, index }) {
  const [hov, setHov] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [imgOk, setImgOk] = useState(false);
  const sc = STATUS_COLOR[snap.statusColor] || STATUS_COLOR.gray;
  const date = snap.timestamp ? `${snap.timestamp.slice(0,4)}/${snap.timestamp.slice(4,6)}/${snap.timestamp.slice(6,8)}` : '';
  const redirectDomain = typeof snap.redirectTarget === 'string' ? snap.redirectTarget : null;

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: 'relative', borderRadius: '12px', overflow: 'hidden',
        border: `1px solid ${isSelected ? 'rgba(124,58,237,0.5)' : hov ? 'rgba(124,58,237,0.35)' : '#2a2a45'}`,
        background: isSelected ? 'rgba(124,58,237,0.07)' : '#0d0d1e',
        cursor: 'pointer', transition: 'all 0.2s',
        transform: hov ? 'translateY(-3px)' : 'none',
        boxShadow: hov ? '0 8px 24px rgba(0,0,0,0.4)' : 'none',
        animation: `fadeIn 0.3s ease ${Math.min(index,10)*0.04}s both`,
      }}
    >
      {/* Checkbox */}
      <div onClick={e=>{e.stopPropagation();onToggle();}} style={{
        position:'absolute', top:'8px', left:'8px', zIndex:5,
        width:'20px', height:'20px', borderRadius:'6px',
        border:`2px solid ${isSelected?'#7c3aed':'rgba(255,255,255,0.2)'}`,
        background: isSelected?'#7c3aed':'rgba(0,0,0,0.5)',
        display:'flex', alignItems:'center', justifyContent:'center',
        opacity: isSelected||hov?1:0, transition:'opacity 0.15s', cursor:'pointer',
      }}>
        {isSelected && <svg width="10" height="10" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
      </div>

      {/* Thumbnail */}
      <div style={{ height:'120px', background:'#06060f', overflow:'hidden', position:'relative' }}>
        {!imgErr && <img src={snap.thumbnailUrl} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', objectPosition:'top', opacity:imgOk?1:0, transition:'opacity 0.3s' }} onLoad={()=>setImgOk(true)} onError={()=>setImgErr(true)} />}
        {!imgOk && !imgErr && <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center' }}><div style={{ width:'20px', height:'20px', border:'2px solid rgba(124,58,237,0.3)', borderTopColor:'#7c3aed', borderRadius:'50%', animation:'spin-slow 0.8s linear infinite' }}/></div>}
        {imgErr && <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:'6px' }}><span style={{ fontSize:'22px', opacity:0.2 }}>🌐</span><span style={{ fontSize:'9px', color:'#3a3a5a', fontFamily:'Space Mono, monospace' }}>no preview</span></div>}
        <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(10,10,24,0.85) 0%, transparent 60%)' }} />
        {/* Status badge */}
        <span style={{ position:'absolute', top:'8px', right:'8px', padding:'2px 7px', borderRadius:'5px', fontSize:'10px', fontWeight:'700', fontFamily:'Space Mono, monospace', background:sc.bg, color:sc.color, border:`1px solid ${sc.border}`, backdropFilter:'blur(4px)' }}>
          {snap.statusIcon} {snap.statuscode}
        </span>
        {/* Redirect badge */}
        {snap.isRedirect && <span style={{ position:'absolute', bottom:'8px', right:'8px', padding:'2px 7px', borderRadius:'5px', fontSize:'9px', fontFamily:'Space Mono, monospace', background:'rgba(6,182,212,0.15)', border:'1px solid rgba(6,182,212,0.3)', color:'#06b6d4', maxWidth:'120px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>↗ {redirectDomain||'redirect'}</span>}
        {/* Hover overlay */}
        {hov && <div style={{ position:'absolute', inset:0, background:'rgba(124,58,237,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}><span style={{ padding:'6px 14px', borderRadius:'6px', background:'linear-gradient(135deg,#7c3aed,#d946ef)', color:'#fff', fontSize:'10px', fontWeight:'700', fontFamily:'Space Mono, monospace' }}>XEM CHI TIẾT →</span></div>}
      </div>

      {/* Footer */}
      <div style={{ padding:'10px 12px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <span style={{ fontSize:'11px', color:'#5a5a80', fontFamily:'Space Mono, monospace' }}>{date}</span>
        <span style={{ fontSize:'11px', color:sc.color }}>{snap.statusIcon}</span>
      </div>

      {/* Preload iframe */}
      <iframe src={snap.archiveUrl} title="preload" style={{ display:'none' }} sandbox="allow-scripts allow-same-origin" tabIndex={-1} aria-hidden="true" />
    </div>
  );
}

// ─── Helpers ───────────────────────────────────────────────────────
function Th({ children, w, center }) {
  return (
    <th style={{
      padding: '11px 14px', textAlign: center ? 'center' : 'left',
      fontSize: '10px', fontFamily: 'Space Mono, monospace', fontWeight: '700',
      color: '#4a4a6a', letterSpacing: '1px', textTransform: 'uppercase',
      width: w, whiteSpace: 'nowrap',
      borderRight: '1px solid rgba(42,42,69,0.3)',
    }}>{children}</th>
  );
}

function Td({ children, mono, center, onClick }) {
  return (
    <td onClick={onClick} style={{
      padding: '11px 14px', textAlign: center ? 'center' : 'left',
      fontFamily: mono ? 'Space Mono, monospace' : 'inherit',
      verticalAlign: 'middle',
      borderRight: '1px solid rgba(42,42,69,0.2)',
    }}>{children}</td>
  );
}

function Checkbox({ checked, onChange }) {
  return (
    <div onClick={e => { e.stopPropagation(); onChange(); }} style={{
      width: '18px', height: '18px', borderRadius: '5px', cursor: 'pointer',
      border: `2px solid ${checked ? '#7c3aed' : 'rgba(255,255,255,0.15)'}`,
      background: checked ? '#7c3aed' : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all 0.15s', flexShrink: 0, margin: '0 auto',
    }}>
      {checked && <svg width="9" height="9" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17l-5-5" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>}
    </div>
  );
}

function Badge({ text, color, bg }) {
  return (
    <span style={{ padding:'4px 10px', background:bg, border:`1px solid ${color}40`, borderRadius:'20px', color, fontSize:'11px', fontFamily:'Space Mono, monospace', fontWeight:'700' }}>{text}</span>
  );
}
