import {useT} from '../lib/i18n.js';

// Flag buttons next to the search bar: USA flag = English site, Mexico flag = Spanish site.
function UsaFlag() {
  const stripes = Array.from({length: 13}, (_, i) => i);
  return (
    <svg viewBox="0 0 190 100" width="30" height="16" aria-hidden="true" focusable="false">
      {stripes.map((i) => <rect key={i} y={(i * 100) / 13} width="190" height={100 / 13 + 0.2} fill={i % 2 ? '#FFFFFF' : '#B22234'} />)}
      <rect width="76" height={(7 * 100) / 13} fill="#3C3B6E" />
      {Array.from({length: 9}, (_, row) => Array.from({length: row % 2 ? 5 : 6}, (_, col) => (
        <circle key={`${row}-${col}`} cx={(row % 2 ? 12.7 : 6.3) + col * 12.7} cy={5.4 + row * 5.4} r="1.7" fill="#FFFFFF" />
      )))}
    </svg>
  );
}

function MexicoFlag() {
  return (
    <svg viewBox="0 0 28 16" width="28" height="16" aria-hidden="true" focusable="false">
      <rect width="28" height="16" fill="#FFFFFF" />
      <rect width="9.34" height="16" fill="#006847" />
      <rect x="18.66" width="9.34" height="16" fill="#CE1126" />
      {/* coat of arms, simplified: eagle on a cactus */}
      <ellipse cx="14" cy="8.3" rx="2.4" ry="2.6" fill="#8C5A2B" />
      <path d="M11.3 10.6 Q14 12.6 16.7 10.6" stroke="#2E7D32" strokeWidth="0.8" fill="none" />
    </svg>
  );
}

export default function LanguageSwitch({lang, onChange}) {
  const t = useT();
  return (
    <div className="lang-switch" role="group" aria-label={t('language')}>
      <button type="button" lang="en" aria-pressed={lang === 'en'} title="English" aria-label="English" onClick={() => onChange('en')}>
        <UsaFlag /><span>EN</span>
      </button>
      <button type="button" lang="es" aria-pressed={lang === 'es'} title="Español" aria-label="Español" onClick={() => onChange('es')}>
        <MexicoFlag /><span>ES</span>
      </button>
    </div>
  );
}
