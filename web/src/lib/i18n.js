/* English / Spanish site text.
 *
 * Site text (buttons, headings, facet names) lives in STRINGS below.
 * Facet VALUES stay in English inside the app (so links and the URL keep working);
 * only the label shown on screen is translated, with VALUES and, for ingredients,
 * public/es/ingredients.json.
 * Recipe text (titles, descriptions, ingredient lines, steps, cultural relevance
 * reasoning) is in public/es/recipes.json and is loaded the first time Spanish is
 * picked. A recipe or field missing there is shown in English.
 */
import {createContext, useContext} from 'react';

export const LANGS = ['en', 'es'];

const STRINGS = {
  en: {
    siteTitle: 'Recipe Browser',
    tagline: (n) => `A faceted collection of ${n} recipes`,
    openFilters: 'Open filters', closeFilters: 'Close filters',
    language: 'Language', english: 'English', spanish: 'Spanish',
    searchType: 'Search type', bm25Title: 'Keyword search (BM25)', ragTitle: 'Meaning search (RAG embeddings)',
    searchLabel: 'Search recipes', search: 'Search',
    phBm25: 'Search titles, ingredients, steps…', phRag: 'Ask, e.g. “easy vegan dinner”…',
    searchChip: (mode, q) => `${mode} search: “${q}”`,
    savedOnlyChip: 'Saved only', remove: 'Remove',
    filters: 'Filters', clearAll: 'Clear all', savedOnly: 'Saved recipes only',
    loading: 'Loading…', loadingRag: 'Loading RAG search…', loadingSpanish: 'Loading Spanish…',
    loadError: (m) => `Could not load recipes.json (${m}).`,
    count: (n, total) => `${n} recipe${n === 1 ? '' : 's'}${n === total ? '' : ` of ${total}`}`,
    sort: 'Sort', empty: 'No recipes match. Try removing a filter.',
    more: (n) => `Show more recipes (${n} left)`,
    // facet panel
    find: (label) => `Find ${label.toLowerCase()}…`, findIn: (label) => `Find a value in ${label}`,
    showFewer: 'Show fewer', showAll: (n) => `Show all ${n}`,
    checkStat: (right, n, pct) => `${right}/${n} match (${pct}% accuracy)`,
    checkMae: (mae) => `Scores are off by ${mae} points on average`,
    // cards and popup
    subRecipe: 'Sub-recipe', cr: 'Cultural Relevance', crHeading: 'Cultural relevance',
    crNone: 'Cultural relevance not labeled', crOf: (s) => `Cultural relevance ${s} of 5`,
    classifier: 'Classifier', classifierPending: 'Classifier: pending', classifierOf: (s) => `Classifier score ${s} of 5`,
    origin: 'Origin', time: 'Time', ingredients: 'Ingredients', noCountry: 'No country',
    region: 'Region', country: 'Country', prep: 'Prep', cook: 'Cook', total: 'Total', servings: 'Servings',
    none: 'None', notGiven: 'Not given',
    testNote: (score, r) => `Test recipe, scored by the classifier only. Classifier score: ${score} (rounded to ${r}).`,
    heldOut: 'Held-out recipe.', handLabel: 'Hand label', classifierScore: 'Classifier score',
    rounded: (r) => `(rounded to ${r})`, match: 'Match', notMatch: 'Not match',
    usedIn: 'Used in', steps: 'Steps', seeRecipe: (t) => `See recipe: ${t}`,
    source: 'Source', unknown: 'unknown', close: 'Close',
    save: (t) => `Save ${t}`, unsave: (t) => `Unsave ${t}`,
    // times
    timeNotGiven: 'Time not given', min: 'min', hr: 'hr', day: (d) => (d > 1 ? 'days' : 'day'),
    // account
    signIn: 'Sign in to sync saved recipes', signOut: 'Sign out', sendLink: 'Send link',
    checkEmail: 'Check your email for a sign-in link.', email: 'Email', saved: 'saved',
    // RAG status
    ragModel: 'Loading the embedding model…', ragEmbedding: (i, n) => `Embedding recipe passages… ${i} of ${n}`,
    ragSearching: 'Searching…', ragFailed: (m) => `RAG search failed (${m}).`,
  },
  es: {
    siteTitle: 'Explorador de Recetas',
    tagline: (n) => `Una colección facetada de ${n} recetas`,
    openFilters: 'Abrir filtros', closeFilters: 'Cerrar filtros',
    language: 'Idioma', english: 'Inglés', spanish: 'Español',
    searchType: 'Tipo de búsqueda', bm25Title: 'Búsqueda por palabras clave (BM25)', ragTitle: 'Búsqueda por significado (embeddings RAG, en inglés)',
    searchLabel: 'Buscar recetas', search: 'Buscar',
    phBm25: 'Busca títulos, ingredientes, pasos…', phRag: 'Pregunta en inglés, p. ej. “easy vegan dinner”…',
    searchChip: (mode, q) => `Búsqueda ${mode}: “${q}”`,
    savedOnlyChip: 'Solo guardadas', remove: 'Quitar',
    filters: 'Filtros', clearAll: 'Borrar todo', savedOnly: 'Solo recetas guardadas',
    loading: 'Cargando…', loadingRag: 'Cargando la búsqueda RAG…', loadingSpanish: 'Cargando el español…',
    loadError: (m) => `No se pudo cargar recipes.json (${m}).`,
    count: (n, total) => `${n} receta${n === 1 ? '' : 's'}${n === total ? '' : ` de ${total}`}`,
    sort: 'Ordenar', empty: 'Ninguna receta coincide. Prueba quitar un filtro.',
    more: (n) => `Mostrar más recetas (quedan ${n})`,
    find: (label) => `Buscar en ${label.toLowerCase()}…`, findIn: (label) => `Buscar un valor en ${label}`,
    showFewer: 'Mostrar menos', showAll: (n) => `Mostrar los ${n}`,
    checkStat: (right, n, pct) => `${right}/${n} coinciden (${pct}% de exactitud)`,
    checkMae: (mae) => `Las puntuaciones se desvían ${mae} puntos en promedio`,
    subRecipe: 'Subreceta', cr: 'Relevancia Cultural', crHeading: 'Relevancia cultural',
    crNone: 'Relevancia cultural sin etiquetar', crOf: (s) => `Relevancia cultural ${s} de 5`,
    classifier: 'Clasificador', classifierPending: 'Clasificador: pendiente', classifierOf: (s) => `Puntuación del clasificador ${s} de 5`,
    origin: 'Origen', time: 'Tiempo', ingredients: 'Ingredientes', noCountry: 'Sin país',
    region: 'Región', country: 'País', prep: 'Preparación', cook: 'Cocción', total: 'Total', servings: 'Porciones',
    none: 'Ninguna', notGiven: 'No indicado',
    testNote: (score, r) => `Receta de prueba, puntuada solo por el clasificador. Puntuación del clasificador: ${score} (redondeada a ${r}).`,
    heldOut: 'Receta reservada (held-out).', handLabel: 'Etiqueta manual', classifierScore: 'Puntuación del clasificador',
    rounded: (r) => `(redondeada a ${r})`, match: 'Coincide', notMatch: 'No coincide',
    usedIn: 'Se usa en', steps: 'Pasos', seeRecipe: (t) => `Ver receta: ${t}`,
    source: 'Fuente', unknown: 'desconocida', close: 'Cerrar',
    save: (t) => `Guardar ${t}`, unsave: (t) => `Quitar de guardadas ${t}`,
    timeNotGiven: 'Tiempo no indicado', min: 'min', hr: 'h', day: (d) => (d > 1 ? 'días' : 'día'),
    signIn: 'Inicia sesión para sincronizar tus recetas guardadas', signOut: 'Cerrar sesión', sendLink: 'Enviar enlace',
    checkEmail: 'Revisa tu correo para el enlace de inicio de sesión.', email: 'Correo electrónico', saved: 'guardadas',
    ragModel: 'Cargando el modelo de embeddings…', ragEmbedding: (i, n) => `Procesando pasajes de recetas… ${i} de ${n}`,
    ragSearching: 'Buscando…', ragFailed: (m) => `La búsqueda RAG falló (${m}).`,
  },
};

// Facet names and hints, by facet id.
const FACET_TEXT = {
  es: {
    cr: {label: 'Relevancia Cultural', hint: 'Un número del 0 al 5 que representa qué tan ligada está una receta a una cultura o tradición específica. Donde:\n0 - Sin vínculo cultural\n5 - Fuerte vínculo cultural'},
    region: {label: 'Región'},
    country: {label: 'País'},
    time: {label: 'Tiempo de Cocción'},
    ingredient: {label: 'Ingredientes', hint: 'Si marcas varios, se muestran las recetas que los tienen todos.'},
    stype: {label: 'Fuente'},
    site: {label: 'Sitio de la Fuente'},
    labeled: {label: 'Etiquetado Por', hint: 'Etiquetado a mano: las 300 recetas puntuadas a mano. Clasificador: las 50 recetas de prueba, puntuadas solo por el clasificador (golden hour = 3 a 5, butter sun = 0 a 2).'},
    pred: {label: 'Según el Clasificador', hint: 'La puntuación del clasificador de 0 a 5 (redondeada) para las 30 recetas reservadas que no vio hasta la prueba final.'},
    check: {label: 'Revisión del Clasificador', hint: 'Solo recetas reservadas. ¿Coinciden el clasificador y la etiqueta manual?\nDonde 3 - 5: culturalmente relevante y 0 - 2: no culturalmente relevante'},
    kind: {label: 'Tipo de Receta', hint: 'Las subrecetas (masas, salsas, caldos) se usan dentro de otra receta.'},
  },
};

// Facet values (regions, countries, time buckets, source types, ...).
const VALUES = {
  es: {
    // cultural relevance
    '0 · Not culturally tied': '0 · Sin vínculo cultural', '5 · Strongly culturally tied': '5 · Fuerte vínculo cultural',
    Unlabeled: 'Sin etiquetar',
    // regions
    Americas: 'América', Europe: 'Europa', Asia: 'Asia', Africa: 'África', Oceania: 'Oceanía', 'Middle East': 'Medio Oriente',
    'No region': 'Sin región',
    // countries
    Italy: 'Italia', Mexico: 'México', USA: 'EE. UU.', Brazil: 'Brasil', Germany: 'Alemania',
    'Ottoman Empire (Turkiye, Lebanon, Syria, Jordan, Palestine)': 'Imperio otomano (Turquía, Líbano, Siria, Jordania, Palestina)',
    'India, Pakistan': 'India, Pakistán', 'Pakistan, Kashmir': 'Pakistán, Cachemira', Switzerland: 'Suiza', India: 'India',
    China: 'China', Tunisia: 'Túnez', Nigeria: 'Nigeria', Korea: 'Corea', Thailand: 'Tailandia', Egypt: 'Egipto',
    Vietnam: 'Vietnam', Scotland: 'Escocia', 'No country': 'Sin país', 'Türkiye': 'Turquía', Poland: 'Polonia',
    Spain: 'España', England: 'Inglaterra', Japan: 'Japón', Peru: 'Perú', France: 'Francia', Philippines: 'Filipinas',
    Venezuela: 'Venezuela', Cuba: 'Cuba', Greece: 'Grecia', Singapore: 'Singapur', Sweden: 'Suecia', Austria: 'Austria',
    Yemen: 'Yemen', Canada: 'Canadá', Argentina: 'Argentina', Chile: 'Chile', Belgium: 'Bélgica', Netherlands: 'Países Bajos',
    Caribbean: 'Caribe', 'South Asia': 'Asia del Sur', Haiti: 'Haití', 'Dominican Republic': 'República Dominicana',
    'Latin America': 'América Latina', Lebanon: 'Líbano', Syria: 'Siria', Jordan: 'Jordania', Palestine: 'Palestina',
    Pakistan: 'Pakistán', Kashmir: 'Cachemira', Morocco: 'Marruecos', Ireland: 'Irlanda', Portugal: 'Portugal',
    Colombia: 'Colombia', Ethiopia: 'Etiopía', Iran: 'Irán', Israel: 'Israel', Russia: 'Rusia', Ukraine: 'Ucrania',
    Hungary: 'Hungría', Denmark: 'Dinamarca', Norway: 'Noruega', Indonesia: 'Indonesia', Malaysia: 'Malasia',
    Taiwan: 'Taiwán', 'Hong Kong': 'Hong Kong', Australia: 'Australia', 'New Zealand': 'Nueva Zelanda',
    'Puerto Rico': 'Puerto Rico', Jamaica: 'Jamaica', International: 'Internacional',
    // time
    'Over 12 hours': 'Más de 12 horas', '1–2 hours': '1–2 horas', '2–4 hours': '2–4 horas', '4–12 hours': '4–12 horas',
    'Not given': 'No indicado',
    // source types
    'Social media': 'Redes sociales', 'Newsletter (Substack)': 'Boletín (Substack)',
    'Magazine / media site': 'Revista / sitio de medios', 'Personal blog or site': 'Blog o sitio personal',
    unknown: 'desconocido',
    // classifier facets, recipe type
    'Hand-labeled': 'Etiquetado a mano', Classifier: 'Clasificador', Match: 'Coincide', 'Not match': 'No coincide',
    'Main recipe': 'Receta principal', 'Sub-recipe': 'Subreceta',
  },
};

// Sort menu labels, by sort key.
const SORT_TEXT = {
  es: {
    id: 'ID (predeterminado)', relevance: 'Mejor coincidencia', title: 'Título A–Z',
    'time-asc': 'Más rápidas primero', 'time-desc': 'Más largas primero',
    'cr-desc': 'Relevancia cultural: de mayor a menor', 'cr-asc': 'Relevancia cultural: de menor a mayor',
  },
};

// Spanish ingredient names for the Ingredients facet (base ingredient -> Spanish), loaded with the recipes.
let INGREDIENTS_ES = {};
export function setIngredientNames(map) { INGREDIENTS_ES = map || {}; }

export function makeT(lang) {
  const s = STRINGS[lang] || STRINGS.en;
  const t = (key, ...args) => {
    const v = s[key] ?? STRINGS.en[key];
    return typeof v === 'function' ? v(...args) : v;
  };
  t.lang = lang;
  // A facet's label or hint.
  t.facet = (f, field = 'label') => FACET_TEXT[lang]?.[f.id]?.[field] ?? f[field];
  // A facet value as shown on screen (after the facet's own display function).
  t.value = (f, v) => {
    const shown = f && f.display ? f.display(v) : v;
    if (lang === 'en') return shown;
    if (f && f.id === 'ingredient') return INGREDIENTS_ES[v] || shown;
    if (f && f.id === 'site') return v === 'unknown' ? VALUES[lang].unknown : shown;
    return VALUES[lang]?.[shown] ?? VALUES[lang]?.[v] ?? shown;
  };
  // A cuisine name (region or country) outside the facet panel.
  t.place = (v) => (lang === 'en' ? v : VALUES[lang]?.[v] ?? v);
  t.sort = (key, label) => SORT_TEXT[lang]?.[key] ?? label;
  t.minutes = (m) => {
    if (m === null || m === undefined) return t('timeNotGiven');
    if (m < 60) return `${m} ${t('min')}`;
    const h = Math.floor(m / 60), rest = m % 60;
    if (h >= 24) {
      const d = Math.floor(h / 24), hh = h % 24;
      return `${d} ${t('day', d)}${hh ? ` ${hh} ${t('hr')}` : ''}`;
    }
    return rest ? `${h} ${t('hr')} ${rest} ${t('min')}` : `${h} ${t('hr')}`;
  };
  // RAG status lines come from rag.js in English.
  t.ragStatus = (msg) => {
    if (lang === 'en' || !msg) return msg;
    if (msg === STRINGS.en.ragModel) return t('ragModel');
    if (msg === STRINGS.en.ragSearching) return t('ragSearching');
    let m = msg.match(/^Embedding recipe passages… (\d+) of (\d+)$/);
    if (m) return t('ragEmbedding', m[1], m[2]);
    m = msg.match(/^RAG search failed \((.*)\)\.$/);
    if (m) return t('ragFailed', m[1]);
    return msg;
  };
  return t;
}

export const LangContext = createContext(makeT('en'));
export const useT = () => useContext(LangContext);

// Recipe copies with the Spanish text swapped in. Facet data (cuisine tags,
// ingredient items, times) is untouched, so filters work the same in both languages.
export function localizeRecipes(recipes, es) {
  return recipes.map((r) => {
    const x = es[r.id];
    if (!x) return r;
    const out = {...r};
    if (x.title) out.title = x.title;
    if (x.description) out.description = x.description;
    if (Array.isArray(x.steps) && x.steps.length === (r.steps || []).length) out.steps = x.steps;
    if (x.ingredients && r.ingredients) {
      out.ingredients = r.ingredients.map((i) => (x.ingredients[i.raw] ? {...i, raw: x.ingredients[i.raw]} : i));
    }
    const cr = r['cultural relevance'];
    if (x.reasoning && cr && typeof cr === 'object') out['cultural relevance'] = {...cr, reasoning: x.reasoning};
    return out;
  });
}

export const SPANISH_STOPWORDS = ('a al ante con contra de del desde durante e el en entre hacia hasta la las lo los ' +
  'mediante o para pero por que se sin sobre su sus tras u un una unas unos y ya muy mas más es son esta este estos ' +
  'estas le les me mi tu te nos taza tazas cucharada cucharadas cucharadita cucharaditas minuto minutos').split(' ');
