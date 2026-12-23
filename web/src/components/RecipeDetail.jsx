import {useEffect, useRef} from 'react';
import {motion} from 'framer-motion';
import {cleanCuisine, crScore, titleCase} from '../lib/facets.js';
import {useT} from '../lib/i18n.js';
import CrBadge, {PredBadge} from './CrBadge.jsx';
import SaveButton from './SaveButton.jsx';

export default function RecipeDetail({recipe: r, data, saved, onSave, onOpen, onClose}) {
  const t = useT();
  const box = useRef(null);
  useEffect(() => { box.current?.scrollTo(0, 0); box.current?.focus(); }, [r.id]);
  const c = cleanCuisine(r);
  const cr = r['cultural relevance'] || {};
  const seen = new Set();
  // Combined lines ("salt and pepper") share one raw text; show each printed line once.
  const ingredients = (r.ingredients || []).filter((i) => {
    const k = i.raw + '|' + (i.recipe_ref || '');
    return seen.has(k) ? false : (seen.add(k), true);
  });
  const link = (id, text) => <a href={`#recipe=${id}`} onClick={(e) => { e.preventDefault(); onOpen(id); }}>{text}</a>;

  return (
    <motion.div className="overlay" onClick={onClose} initial={{opacity: 0}} animate={{opacity: 1}} exit={{opacity: 0}}>
      <motion.div ref={box} className={'sheet ' + (r._pred ? 'sheet-test' + (r._pred.relevant ? ' sheet-test-relevant' : '') + (r._isTest ? '' : crScore(r) >= 3 ? ' sheet-held held-cultural' : ' sheet-held held-basic') : crScore(r) >= 3 ? 'sheet-cultural' : 'sheet-basic')} role="dialog" aria-modal="true" aria-labelledby="detail-title" tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        initial={{opacity: 0, y: 30, scale: .98}} animate={{opacity: 1, y: 0, scale: 1}} exit={{opacity: 0, y: 20}}
        transition={{type: 'spring', stiffness: 260, damping: 28}}>
        <div className="sheet-actions">
          <SaveButton saved={saved} onSave={onSave} title={r.title} />
          <button type="button" className="close" aria-label={t('close')} onClick={onClose}>×</button>
        </div>
        <p className="detail-id">{r.id}{r._isSubRecipe ? ` · ${t('subRecipe')}` : ''}</p>
        <h2 id="detail-title">{r.title}</h2>
        {r.description && <p className="detail-desc">{r.description}</p>}
        <dl className="detail-facts">
          <div><dt>{t('region')}</dt><dd>{c.regions.map(t.place).join(', ') || t('none')}</dd></div>
          <div><dt>{t('country')}</dt><dd>{c.countries.map(t.place).join(', ') || t('none')}</dd></div>
          <div><dt>{t('prep')}</dt><dd>{t.minutes(r.time?.prep_min)}</dd></div>
          <div><dt>{t('cook')}</dt><dd>{t.minutes(r.time?.cook_min)}</dd></div>
          <div><dt>{t('total')}</dt><dd>{t.minutes(r.time?.total_min)}</dd></div>
          <div><dt>{t('servings')}</dt><dd>{r.servings ?? t('notGiven')}</dd></div>
        </dl>
        <section>
          <h3>{t('crHeading')}</h3>
          {r._isTest ? <PredBadge recipe={r} /> : <CrBadge recipe={r} label={t('cr')} />}
          {cr.reasoning && <p>{cr.reasoning}</p>}
          {r._isTest && r._pred && (
            <p>{t('testNote', r._pred.score.toFixed(2), r._pred.rounded)}</p>
          )}
          {!r._isTest && r._pred && (
            <p className="pre-line">{t('heldOut')}
              {'\n'}{t('handLabel')}: {crScore(r)}
              {'\n'}{t('classifierScore')}: {r._pred.score.toFixed(2)} {t('rounded', r._pred.rounded)}
              {'\n'}{r._pred.relevant === crScore(r) >= 3 ? t('match') : t('notMatch')}</p>
          )}
        </section>
        {data.usedIn.has(r.id) && (
          <section>
            <h3>{t('usedIn')}</h3>
            <ul className="plain">{data.usedIn.get(r.id).map((p) => <li key={p.id}>{link(p.id, p.title)}</li>)}</ul>
          </section>
        )}
        <div className="detail-cols">
          <section>
            <h3>{t('ingredients')} ({ingredients.length})</h3>
            <ul className="ingredients">
              {ingredients.map((i, n) => (
                <li key={n}>{i.raw}
                  {i.recipe_ref && data.byId.has(i.recipe_ref) &&
                    <span className="subref">{link(i.recipe_ref, t('seeRecipe', data.byId.get(i.recipe_ref).title))}</span>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3>{t('steps')}</h3>
            <ol className="steps">{(r.steps || []).map((s, n) => <li key={n}>{s}</li>)}</ol>
          </section>
        </div>
        <footer className="detail-source">
          {t('source')}: {r.source?.url
            ? <a href={r.source.url} target="_blank" rel="noopener noreferrer">{titleCase(r.source.site || r.source.url)}</a>
            : r.source?.site ? titleCase(r.source.site) : t('unknown')}
          {r.source?.author ? ` · ${r.source.author}` : ''}
        </footer>
      </motion.div>
    </motion.div>
  );
}
