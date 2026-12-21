import {crScore} from '../lib/facets.js';
import {useT} from '../lib/i18n.js';

export default function CrBadge({recipe, label = 'CR'}) {
  const t = useT();
  const s = crScore(recipe);
  if (s === null) return <span className="cr cr-none" title={t('crNone')}>{label} –</span>;
  return (
    <span className={`cr cr-${s}`} title={t('crOf', s)}>
      <span className="cr-dots" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < s ? 'on' : undefined} />)}
      </span>
      <span>{label} {s}</span>
    </span>
  );
}

// Test recipes: the classifier's 0-5 score (rounded) instead of a hand score.
export function PredBadge({recipe: r}) {
  const t = useT();
  const p = r._pred;
  if (!p) return <span className="cr cr-none">{t('classifierPending')}</span>;
  const s = p.rounded;
  return (
    <span className={`cr cr-${s}`} title={t('classifierOf', p.score.toFixed(2))}>
      <span className="cr-dots" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <i key={i} className={i < s ? 'on' : undefined} />)}
      </span>
      <span>{t('classifier')} {s}</span>
    </span>
  );
}
