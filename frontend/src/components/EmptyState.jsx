import { useLang } from '../i18n.jsx';

export default function EmptyState() {
  const { t } = useLang();

  return (
    <div style={{ textAlign: 'center', padding: '80px 20px 60px', animation: 'fadeIn 0.5s ease' }}>
      <div style={{
        position: 'relative', display: 'inline-block',
        marginBottom: '32px', animation: 'float 4s ease-in-out infinite'
      }}>
        <div style={{
          width: '90px', height: '90px', borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(124,58,237,0.2) 0%, rgba(217,70,239,0.1) 100%)',
          border: '1px solid rgba(124,58,237,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto', boxShadow: '0 0 40px rgba(124,58,237,0.2)'
        }}>
          <svg width="44" height="44" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" stroke="#7c3aed" strokeWidth="1.5"/>
            <path d="M12 7v5l3 3" stroke="#d946ef" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        {[0, 120, 240].map((deg, i) => (
          <div key={i} style={{
            position: 'absolute', top: '50%', left: '50%',
            width: '8px', height: '8px', marginTop: '-4px', marginLeft: '-4px',
            borderRadius: '50%',
            background: i === 0 ? '#7c3aed' : i === 1 ? '#d946ef' : '#06b6d4',
            transform: `rotate(${deg}deg) translateX(55px)`,
            opacity: 0.7,
            boxShadow: `0 0 8px ${i === 0 ? '#7c3aed' : i === 1 ? '#d946ef' : '#06b6d4'}`
          }} />
        ))}
      </div>

      <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#f1f0ff', marginBottom: '12px' }}>
        {t.readyTitle}
      </h2>
      <p style={{ fontSize: '15px', color: '#9090b0', marginBottom: '24px', lineHeight: '1.6' }}>
        {t.readyDesc}
      </p>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ color: '#5a5a80', fontSize: '13px', fontFamily: 'Space Mono, monospace' }}>
          {t.trySites}
        </span>
        {['wikipedia.org', 'github.com', 'reddit.com', 'nytimes.com'].map(site => (
          <span key={site} style={{
            padding: '4px 12px',
            background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(124,58,237,0.2)',
            borderRadius: '20px', color: '#a78bfa',
            fontSize: '12px', fontFamily: 'Space Mono, monospace'
          }}>{site}</span>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '48px', flexWrap: 'wrap' }}>
        {[
          { icon: '📸', label: t.feat1Label, desc: t.feat1Desc },
          { icon: '📊', label: t.feat2Label, desc: t.feat2Desc },
          { icon: '🕐', label: t.feat3Label, desc: t.feat3Desc },
          { icon: '⚡', label: t.feat4Label, desc: t.feat4Desc },
        ].map(({ icon, label, desc }) => (
          <div key={label} style={{
            textAlign: 'center', padding: '20px',
            background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(42,42,69,0.5)',
            borderRadius: '14px', width: '140px'
          }}>
            <div style={{ fontSize: '28px', marginBottom: '8px' }}>{icon}</div>
            <div style={{ fontSize: '13px', fontWeight: '700', color: '#c0c0e0', marginBottom: '4px' }}>{label}</div>
            <div style={{ fontSize: '11px', color: '#5a5a80', fontFamily: 'Space Mono, monospace' }}>{desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
