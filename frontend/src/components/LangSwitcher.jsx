import { useLang } from '../i18n.jsx';

const LANGS = [
  { code: 'vi', flag: '🇻🇳', label: 'VI' },
  { code: 'en', flag: '🇬🇧', label: 'EN' },
  { code: 'zh', flag: '🇨🇳', label: '中' },
];

export default function LangSwitcher() {
  const { lang, setLang } = useLang();

  return (
    <div style={{
      display: 'flex', gap: '4px',
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '10px', padding: '3px',
    }}>
      {LANGS.map(({ code, flag, label }) => {
        const active = lang === code;
        return (
          <button key={code} onClick={() => setLang(code)}
            style={{
              display: 'flex', alignItems: 'center', gap: '5px',
              padding: '5px 10px', borderRadius: '7px', border: 'none',
              background: active ? 'linear-gradient(135deg, #7c3aed, #d946ef)' : 'transparent',
              color: active ? '#fff' : '#6060a0',
              cursor: 'pointer', fontSize: '12px',
              fontFamily: 'Space Mono, monospace', fontWeight: '700',
              transition: 'all 0.18s ease',
              boxShadow: active ? '0 0 10px rgba(124,58,237,0.4)' : 'none',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={e => { if (!active) { e.currentTarget.style.color='#c0c0e0'; e.currentTarget.style.background='rgba(255,255,255,0.06)'; }}}
            onMouseLeave={e => { if (!active) { e.currentTarget.style.color='#6060a0'; e.currentTarget.style.background='transparent'; }}}
          >
            <span style={{ fontSize: '14px', lineHeight: 1 }}>{flag}</span>
            <span style={{ fontSize: '11px' }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
