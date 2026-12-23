import {motion} from 'framer-motion';
import {cleanCuisine, crScore, ingredientCount, titleCase} from '../lib/facets.js';
import {useT} from '../lib/i18n.js';
import CrBadge, {PredBadge} from './CrBadge.jsx';
import SaveButton from './SaveButton.jsx';

export default function RecipeCard({recipe: r, saved, onOpen, onSave}) {
  const t = useT();
  const c = cleanCuisine(r);
  const origin = (c.countries.length ? c.countries : c.regions).map(t.place).join(', ');
  return (
    <motion.li className="card" layout="position" initial={{opacity: 0, y: 8}} animate={{opacity: 1, y: 0}} transition={{duration: .2}}>
      <div className={'card-btn' + (r._pred ? ' card-test' + (r._pred.relevant ? ' card-test-relevant' : '') + (r._isTest ? '' : crScore(r) >= 3 ? ' card-held held-cultural' : ' card-held held-basic') : crScore(r) >= 3 ? ' card-cultural' : '')} role="button" tabIndex={0} onClick={onOpen}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(); } }}>
        <div className="card-top">
          <span className="card-id">{r.id}</span>
          {r._isSubRecipe && <span className="tag">{t('subRecipe')}</span>}
          {r._isTest ? <PredBadge recipe={r} /> : <CrBadge recipe={r} label={t('cr')} />}
          <SaveButton saved={saved} onSave={onSave} title={r.title} />
        </div>
        <h3 className="card-title">{r.title}</h3>
        {r.description && <p className="card-desc">{r.description}</p>}
        <dl className="card-meta">
          <div><dt>{t('origin')}</dt><dd>{origin || t('noCountry')}</dd></div>
          <div><dt>{t('time')}</dt><dd>{t.minutes(r.time?.total_min)}</dd></div>
          <div><dt>{t('ingredients')}</dt><dd>{ingredientCount(r)}</dd></div>
        </dl>
        <p className="card-source">{r.source?.site ? titleCase(r.source.site) : t('unknown')}</p>
      </div>
    </motion.li>
  );
}
