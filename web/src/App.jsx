import {useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, MotionConfig} from 'framer-motion';
import {FACETS} from './lib/facets.js';
import {buildSearchIndex, searchRecipes} from './lib/search.js';
import {loadRagIndex, ragSearch} from './lib/rag.js';
import {prepare, withClassifier, classifierCheck, filterRecipes, sortRecipes, readHash, writeHash, SORTS, defaultSort} from './lib/browse.js';
import {supabase} from './lib/supabase.js';
import {local, loadRemote, saveRemote} from './lib/saved.js';
import FacetPanel from './components/FacetPanel.jsx';
import RecipeCard from './components/RecipeCard.jsx';
import RecipeDetail from './components/RecipeDetail.jsx';
import Account from './components/Account.jsx';
import LanguageSwitch from './components/LanguageSwitch.jsx';
import {LangContext, makeT, localizeRecipes, setIngredientNames, SPANISH_STOPWORDS} from './lib/i18n.js';

const PAGE = 30;
const initial = readHash(location.hash);

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(initial.selected);
  const [query, setQuery] = useState(initial.query);
  const [draft, setDraft] = useState(initial.query);
  const [sort, setSort] = useState(initial.sort);
  const [openId, setOpenId] = useState(initial.recipe);
  const [savedOnly, setSavedOnly] = useState(initial.savedOnly);
  const [shown, setShown] = useState(PAGE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [saved, setSaved] = useState(local.get);
  const [user, setUser] = useState(null);
  // Search mode: 'bm25' (keyword) or 'rag' (embedding retrieval from the RAG notebook).
  const [mode, setMode] = useState(() => localStorage.getItem('searchMode') || 'bm25');
  const [rag, setRag] = useState({query: null, scores: null, status: ''});
  const ragIndex = useRef(null);
  // Language: 'en' or 'es'. Spanish recipe text is loaded the first time it is picked.
  const [lang, setLang] = useState(() => (localStorage.getItem('lang') === 'es' ? 'es' : 'en'));
  const [esData, setEsData] = useState(null);
  const [esError, setEsError] = useState(false);
  const t = useMemo(() => makeT(lang), [lang, esData]);

  useEffect(() => {
    const optional = (url, empty) => fetch(url).then((r) => (r.ok ? r.json() : empty)).catch(() => empty);
    Promise.all([
      fetch('/recipes.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      optional('/test_recipes.json', []),
      optional('/predictions.json', {}),
    ])
      .then(([recipes, tests, preds]) => {
        const all = withClassifier(recipes, tests, preds);
        setData({...prepare(all), index: buildSearchIndex(all), check: classifierCheck(all)});
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.title = t('siteTitle');
  }, [lang, t]);
  // Spanish: the same recipes with the translated text swapped in, and a Spanish search index.
  useEffect(() => {
    if (lang !== 'es' || !data || esData || esError) return;
    Promise.all([
      fetch('/es/recipes.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('/es/ingredients.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ])
      .then(([text, ingredients]) => {
        setIngredientNames(ingredients);
        const all = localizeRecipes(data.recipes, text);
        setEsData({...prepare(all), index: buildSearchIndex(all, SPANISH_STOPWORDS), check: data.check});
      })
      .catch(() => setEsError(true)); // stay in English text if the Spanish file is missing
  }, [lang, data, esData, esError]);
  const view = lang === 'es' && esData ? esData : data;

  // Accounts (optional): same pattern as the FE project.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({data}) => setUser(data.session?.user ?? null));
    const {data: s} = supabase.auth.onAuthStateChange((_e, ses) => setUser(ses?.user ?? null));
    return () => s.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (user) loadRemote(user).then((s) => setSaved(new Set([...s, ...local.get()]))).catch(() => {}); }, [user]);
  useEffect(() => local.set(saved), [saved]);

  const toggleSaved = (id) => {
    const on = !saved.has(id);
    setSaved((s) => { const n = new Set(s); on ? n.add(id) : n.delete(id); return n; });
    if (user) saveRemote(user, id, on).catch(() => {});
  };

  // Keep the URL in sync, and follow pasted links / Back.
  useEffect(() => {
    const h = writeHash({selected, query, sort, recipe: openId, savedOnly});
    if (h !== location.hash) history.replaceState(null, '', h || location.pathname);
  }, [selected, query, sort, openId, savedOnly]);
  useEffect(() => {
    const onHash = () => {
      const s = readHash(location.hash);
      setSelected(s.selected); setQuery(s.query); setDraft(s.query); setSort(s.sort); setOpenId(s.recipe); setSavedOnly(s.savedOnly);
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);
  // Lock the page behind the mobile filters panel (position: fixed also works on iOS Safari).
  useEffect(() => {
    if (!filtersOpen || !matchMedia('(max-width: 800px)').matches) return;
    const y = scrollY, b = document.body;
    b.style.top = `-${y}px`; b.classList.add('no-scroll');
    return () => { b.classList.remove('no-scroll'); b.style.top = ''; scrollTo(0, y); };
  }, [filtersOpen]);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { setOpenId(null); setFiltersOpen(false); } };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  // Searching switches the default sort to best match, clearing it switches back to ID.
  const setSearch = (q) => {
    setQuery(q);
    setSort((s) => (s === defaultSort(query) ? defaultSort(q) : s));
  };

  useEffect(() => localStorage.setItem('searchMode', mode), [mode]);
  // RAG search runs in the background (the model loads the first time it is used).
  useEffect(() => {
    if (mode !== 'rag' || !data || !query) return; // RAG embeddings are English, so it always uses the English text
    let live = true;
    const status = (msg) => live && setRag({query, scores: null, status: msg});
    ragIndex.current ||= loadRagIndex(data.recipes, status).catch((e) => { ragIndex.current = null; throw e; });
    ragIndex.current
      .then((index) => { status('Searching…'); return ragSearch(index, query); })
      .then((scores) => live && setRag({query, scores, status: ''}))
      .catch((e) => status(`RAG search failed (${e.message}).`));
    return () => { live = false; };
  }, [mode, data, query]);

  const bm25 = useMemo(() => (view && query ? searchRecipes(view.index, query) : null), [view, query]);
  const ragWaiting = mode === 'rag' && query && !(rag.query === query && rag.scores);
  const scores = useMemo(() => (mode === 'bm25' || !query ? bm25 : ragWaiting ? new Map() : rag.scores),
    [mode, query, bm25, ragWaiting, rag.scores]);
  const state = {selected, scores, savedOnly, saved};
  const results = useMemo(() => (view ? sortRecipes(filterRecipes(view, state), sort, scores) : []),
    [view, selected, scores, savedOnly, saved, sort]);

  const reset = () => setShown(PAGE);
  const toggle = (facetId, value) => {
    setSelected((s) => {
      const n = {...s}, set = new Set(n[facetId] || []);
      set.has(value) ? set.delete(value) : set.add(value);
      if (set.size) n[facetId] = set; else delete n[facetId];
      return n;
    });
    reset();
  };
  const clearAll = () => { setSelected({}); setSearch(''); setDraft(''); setSavedOnly(false); reset(); };

  const chips = [];
  if (query) chips.push({key: 'q', label: t('searchChip', mode === 'rag' ? 'RAG' : 'BM25', query), remove: () => { setSearch(''); setDraft(''); }});
  if (savedOnly) chips.push({key: 'saved', label: t('savedOnlyChip'), remove: () => setSavedOnly(false)});
  for (const f of FACETS) for (const v of selected[f.id] || []) {
    chips.push({key: f.id + v, facet: t.facet(f), label: t.value(f, v), remove: () => toggle(f.id, v)});
  }

  const open = view && openId ? view.byId.get(openId) : null;
  const status = error ? t('loadError', error)
    : ragWaiting ? t.ragStatus(rag.query === query && rag.status) || t('loadingRag')
    : !data ? t('loading')
    : lang === 'es' && !esData && !esError ? t('loadingSpanish')
    : t('count', results.length, data.recipes.length);

  return (
    <LangContext.Provider value={t}>
    <MotionConfig reducedMotion="user">
      <header className="site-header">
        <button type="button" className="menu-btn" aria-controls="facets" aria-expanded={filtersOpen}
          aria-label={filtersOpen ? t('closeFilters') : t('openFilters')} onClick={() => setFiltersOpen((o) => !o)}>
          <span className="menu-icon" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <div className="brand">
          <h1>{t('siteTitle')}</h1>
          <p className="tagline">{t('tagline', data ? data.recipes.length : '…')}</p>
        </div>
        <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); setSearch(draft.trim()); reset(); }}>
          <LanguageSwitch lang={lang} onChange={setLang} />
          <div className="search-mode" role="group" aria-label={t('searchType')}>
            {[['bm25', 'BM25', t('bm25Title')], ['rag', 'RAG', t('ragTitle')]].map(([m, label, title]) => (
              <button key={m} type="button" title={title} aria-pressed={mode === m} onClick={() => setMode(m)}>{label}</button>
            ))}
          </div>
          <label htmlFor="q" className="sr-only">{t('searchLabel')}</label>
          <input id="q" type="search" value={draft} placeholder={mode === 'rag' ? t('phRag') : t('phBm25')} autoComplete="off"
            onChange={(e) => { setDraft(e.target.value); if (!e.target.value) setSearch(''); }} />
          <button type="submit" className="primary">{t('search')}</button>
        </form>
        <Account user={user} savedCount={saved.size} />
      </header>

      <div className={'layout' + (filtersOpen ? ' filters-open' : '')}>
        {filtersOpen && <div className="filters-backdrop" onClick={() => setFiltersOpen(false)} aria-hidden="true" />}
        <aside className="facets" id="facets" aria-label={t('filters')}>
          <div className="facets-head">
            <h2>{t('filters')}</h2>
            <button type="button" className="link-btn" onClick={clearAll}>{t('clearAll')}</button>
            <button type="button" className="close-filters" aria-label={t('closeFilters')} onClick={() => setFiltersOpen(false)}>×</button>
          </div>
          <label className="saved-toggle">
            <input type="checkbox" checked={savedOnly} onChange={(e) => { setSavedOnly(e.target.checked); reset(); }} />
            <span>{t('savedOnly')}</span><span className="v-count">{saved.size}</span>
          </label>
          {view && <FacetPanel data={view} state={state} onToggle={toggle} />}
        </aside>

        <main className="results">
          <div className="results-bar">
            <p className="result-count" aria-live="polite">
              {status}
            </p>
            <label className="sort">{t('sort')}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                {Object.entries(SORTS).filter(([k]) => k !== 'relevance' || query).map(([k, v]) => (
                  <option key={k} value={k}>{t.sort(k, v.label)}</option>
                ))}
              </select>
            </label>
          </div>

          {chips.length > 0 && (
            <div className="active-filters">
              {chips.map((c) => (
                <button key={c.key} type="button" className="chip" onClick={c.remove} aria-label={`${t('remove')} ${c.facet ? c.facet + ': ' : ''}${c.label}`}>
                  {c.facet && <span className="chip-facet">{c.facet}: </span>}{c.label}<span aria-hidden="true"> ×</span>
                </button>
              ))}
            </div>
          )}

          <ol className="cards">
            {results.slice(0, shown).map((r) => (
              <RecipeCard key={r.id} recipe={r} saved={saved.has(r.id)} onOpen={() => setOpenId(r.id)} onSave={() => toggleSaved(r.id)} />
            ))}
          </ol>
          {data && !ragWaiting && results.length === 0 && <p className="empty-state">{t('empty')}</p>}
          {results.length > shown && (
            <button type="button" className="primary more-btn" onClick={() => setShown((n) => n + PAGE)}>
              {t('more', results.length - shown)}
            </button>
          )}
        </main>
      </div>

      <AnimatePresence>
        {open && (
          <RecipeDetail key="detail" recipe={open} data={view} saved={saved.has(open.id)}
            onSave={() => toggleSaved(open.id)} onOpen={setOpenId} onClose={() => setOpenId(null)} />
        )}
      </AnimatePresence>
    </MotionConfig>
    </LangContext.Provider>
  );
}
