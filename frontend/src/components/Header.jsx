import { useLang } from '../i18n.jsx';
import LangSwitcher from './LangSwitcher.jsx';

export default function Header({ stats }) {
  const { t } = useLang();

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '28px 0 32px', borderBottom: '1px solid rgba(42,42,69,0.6)',
      marginBottom: '36px', gap: '16px', flexWrap: 'wrap'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          width: '48px', height: '48px', borderRadius: '14px',
          background: 'linear-gradient(135deg, #7c3aed 0%, #d946ef 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 24px rgba(124,58,237,0.5), 0 0 48px rgba(124,58,237,0.2)',
          animation: 'pulse-glow 3s ease-in-out infinite', flexShrink: 0
        }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67V7z" fill="white"/>
          </svg>
        </div>
        <div>
          <h1 style={{
            fontSize: '28px', fontWeight: '800',
            background: 'linear-gradient(135deg, #a78bfa 0%, #d946ef 50%, #7c3aed 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.5px', lineHeight: 1
          }}>TimeMachine Ultra</h1>
          <p style={{
            fontSize: '11px', color: '#9090b0', letterSpacing: '1.5px', marginTop: '3px',
            fontFamily: 'Space Mono, monospace', display: 'flex', alignItems: 'center', gap: '6px'
          }}>
            <span style={{ color: '#7c3aed' }}>✦</span>
            {t.tagline}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <StatBadge value={stats.sites}     label={t.sites}     color="#7c3aed" />
        <StatBadge value={stats.snapshots} label={t.snapshots} color="#06b6d4" />
        <LangSwitcher />
      </div>
    </header>
  );
}

function StatBadge({ value, label, color }) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.03)', border: `1px solid ${color}40`,
      borderRadius: '12px', padding: '10px 18px', textAlign: 'center', minWidth: '80px'
    }}>
      <div style={{ fontSize: '20px', fontWeight: '800', color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: '11px', color: '#5a5a80', marginTop: '3px', fontFamily: 'Space Mono, monospace' }}>{label}</div>
    </div>
  );
}
