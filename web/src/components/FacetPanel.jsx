import {useState} from 'react';
import {FACETS} from '../lib/facets.js';
import {facetCounts, facetValueList} from '../lib/browse.js';
import {useT} from '../lib/i18n.js';

function Facet({f, data, state, onToggle}) {
  const t = useT();
  const [expanded, setExpanded] = useState(false);
  const [find, setFind] = useState('');
  const sel = state.selected[f.id] || new Set();
  const counts = facetCounts(data, state, f);
  const show = (v) => t.value(f, v);
  const label = t.facet(f), hint = t.facet(f, 'hint');
  let values = facetValueList(data, f, counts, sel);
  // Ignore accents so "azucar" finds "Azúcar".
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const text = fold(find.trim());
  if (text) values = values.filter((v) => fold(show(v)).includes(text));
  const limit = f.collapsedLimit || Infinity;
  const visible = expanded || text ? values : values.filter((v, i) => i < limit || sel.has(v));
  if (!data.all[f.id].size) return null; // e.g. classifier facets before predictions exist
  const ck = data.check;

  return (
    <section className={'facet' + (sel.size ? ' has-selection' : '')}>
      <h3>{label}</h3>
      {hint && <p className="facet-hint">{hint}</p>}
      {f.id === 'check' && ck?.n > 0 && (
        <p className="facet-stat">
          {t('checkStat', ck.right, ck.n, Math.round(100 * ck.right / ck.n))}
          {ck.mae !== null && `\n${t('checkMae', ck.mae.toFixed(2))}`}
        </p>
      )}
      {f.searchable && (
        <input type="search" className="facet-filter" value={find} onChange={(e) => setFind(e.target.value)}
          placeholder={t('find', label)} aria-label={t('findIn', label)} />
      )}
      <ul className="facet-values">
        {visible.map((v) => {
          const n = counts.get(v) || 0, on = sel.has(v), id = `f-${f.id}-${String(v).replace(/[^a-z0-9]/gi, '_')}`;
          return (
            <li key={v} className={n === 0 && !on ? 'empty' : undefined}>
              <input type="checkbox" id={id} className={f.id === 'cr' && /^\d$/.test(v) ? `cr-check ${Number(v) >= 3 ? 'cr-check-cultural' : 'cr-check-basic'}` : undefined} checked={on} disabled={n === 0 && !on} onChange={() => onToggle(f.id, v)} />
              <label htmlFor={id}><span>{show(v)}</span><span className="v-count">{n}</span></label>
            </li>
          );
        })}
      </ul>
      {!text && values.length > limit && (
        <button type="button" className="link-btn" onClick={() => setExpanded((e) => !e)}>
          {expanded ? t('showFewer') : t('showAll', values.length)}
        </button>
      )}
    </section>
  );
}

export default function FacetPanel(props) {
  return FACETS.map((f) => <Facet key={f.id} f={f} {...props} />);
}
