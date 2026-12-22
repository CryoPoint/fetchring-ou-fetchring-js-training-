import { CodeExampleItem } from '../types/training';

export const EXAMPLES_PART_2: CodeExampleItem[] = [
  // =========================================================================
  // 5. OBJETS & TABLEAUX
  // =========================================================================
  {
    id: 'ex-obj-entries-fromentries-clone',
    category: 'objets-tableaux',
    categoryLabel: 'Objets & Tableaux',
    title: 'Object.keys / values / entries / fromEntries & structuredClone vs assign',
    summary:
      'Manipuler les objets retournés par une API sans jamais muter les données d’origine : transformer un dictionnaire en tableau, indexer une liste par ID en O(1), et cloner en profondeur avec structuredClone().',
    keyTakeaways: [
      'Object.fromEntries(arr.map(x => [x.id, x])) transforme une liste en index instantané',
      '{ ...obj } et Object.assign() ne font qu’une copie superficielle (niveau 1)',
      'structuredClone(obj) duplique tableaux et objets imbriqués sans effet de bord',
    ],
    code: `// 1. Indexer une liste API par ID avec Object.fromEntries
const users = [
  { id: 'u1', name: 'Nadia', role: 'admin', active: true },
  { id: 'u2', name: 'Karim', role: 'editor', active: false },
];
const usersById = Object.fromEntries(users.map((u) => [u.id, u]));
// Accès instantané : usersById['u1'].name

// 2. Nettoyer un objet payload (retirer null / undefined / chaînes vides)
const rawFilters = { q: 'fetch', tag: '', status: null, page: 1 };
const cleanFilters = Object.fromEntries(
  Object.entries(rawFilters).filter(([, val]) => val !== '' && val != null)
);
// Résultat : { q: 'fetch', page: 1 }

// 3. Copie profonde sûre pour éditer un formulaire sans modifier le cache
const cachedProfile = { name: 'Lina', prefs: { theme: 'dark', tags: ['js'] } };
const draftProfile = structuredClone(cachedProfile);
draftProfile.prefs.tags.push('fetch'); // cachedProfile.prefs.tags reste ['js']`,
  },
  {
    id: 'ex-obj-destructuring-nullish',
    category: 'objets-tableaux',
    categoryLabel: 'Objets & Tableaux',
    title: 'Destructuring imbriqué, Spread/Rest, Optional Chaining (?.) & Nullish (??)',
    summary:
      'Extraire proprement des champs profonds d’un JSON sans crash si une clé manque, et privilégier ?? à || pour ne pas écraser 0, false ou "".',
    keyTakeaways: [
      '?? ne remplace que null et undefined (0 ?? 10 === 0, alors que 0 || 10 === 10)',
      'Rest ({ password, ...safeUser }) retire un champ sensible avant affichage',
      'Valeurs par défaut directement dans la déstructuration de fonction',
    ],
    code: `const apiPayload = {
  id: 42,
  profile: { displayName: 'Sami', stats: { retries: 0 } },
  passwordHash: 'secret_hash',
  meta: null,
};

// 1. Destructuring + renommage + valeurs par défaut
const {
  profile: { displayName = 'Anonyme', stats: { retries = 3 } = {} } = {},
  passwordHash: _hidden, // Exclu de ...publicUser
  ...publicUser
} = apiPayload;

// 2. ?. + ?? préservent 0 et false
const totalRetries = apiPayload?.profile?.stats?.retries ?? 3; // 0 (correct !)
const pageLimit = apiPayload?.meta?.limit ?? 20; // 20 (car meta est null)

// 3. Fusion immuable de configuration Fetch
function buildHeaders(customHeaders = {}) {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...customHeaders,
  };
}`,
  },
  {
    id: 'ex-arr-pipeline-reduce-groupby',
    category: 'objets-tableaux',
    categoryLabel: 'Objets & Tableaux',
    title: 'Pipeline Tableaux : filter, map, slice().sort(), reduce (somme & groupBy), some/every',
    summary:
      'Enchaîner les transformations sans muter le tableau initial : filtrer, trier sur une copie slice(), calculer des totaux ou regrouper par catégorie via reduce(), et tester des règles métier.',
    keyTakeaways: [
      'Array.prototype.sort() mute le tableau sur place : toujours faire [...arr].sort() ou arr.slice().sort()',
      'reduce() pour calculer un total, une moyenne ou grouper par propriété (groupBy)',
      'some() vérifie si au moins 1 élément valide ; every() vérifie si tous valident',
    ],
    code: `const orders = [
  { id: 1, category: 'books', total: 24.5, paid: true },
  { id: 2, category: 'tech', total: 199.0, paid: false },
  { id: 3, category: 'books', total: 15.0, paid: true },
];

// 1. Filtrer + Trier du plus cher au moins cher sans muter "orders"
const topPaidTitles = orders
  .filter((o) => o.paid)
  .slice()
  .sort((a, b) => b.total - a.total)
  .map((o) => \`#\${o.id} (\${o.total.toFixed(2)} €)\`);

// 2. Somme totale payée avec reduce
const paidRevenue = orders.reduce(
  (sum, o) => (o.paid ? sum + o.total : sum),
  0
);

// 3. Regrouper par catégorie (groupBy universel compatible partout)
const byCategory = orders.reduce((acc, item) => {
  const key = item.category;
  (acc[key] ??= []).push(item);
  return acc;
}, {});

// 4. Tests rapides : find, findIndex, some, every
const hasUnpaid = orders.some((o) => !o.paid);       // true
const allPositive = orders.every((o) => o.total > 0); // true
const targetOrder = orders.find((o) => o.id === 2);`,
  },

  // =========================================================================
  // 6. URL & URLSEARCHPARAMS
  // =========================================================================
  {
    id: 'ex-url-builder-clean',
    category: 'url-params',
    categoryLabel: 'URL & URLSearchParams',
    title: 'Construire une URL complète avec new URL() & ignorer les filtres vides',
    summary:
      'Bannir la concaténation manuelle ?a= + val qui casse les caractères spéciaux (&, espaces, accents). Utiliser new URL() et url.searchParams.set() en filtrant null, undefined et "".',
    keyTakeaways: [
      'URLSearchParams encode automatiquement espaces, accents, &, = et ?',
      'Ignorer "", null et undefined évite d’envoyer ?q=&status=null à l’API',
      'url.searchParams.set() écrase une clé existante sans créer de doublon',
    ],
    code: `export function buildApiUrl(baseOrigin, path, queryParams = {}) {
  const url = new URL(path, baseOrigin);

  for (const [key, rawValue] of Object.entries(queryParams)) {
    if (rawValue === undefined || rawValue === null || rawValue === '') {
      continue;
    }

    if (Array.isArray(rawValue)) {
      for (const item of rawValue) {
        if (item !== undefined && item !== null && item !== '') {
          url.searchParams.append(key, String(item));
        }
      }
    } else {
      url.searchParams.set(key, String(rawValue));
    }
  }

  return url.toString();
}

// Exemple :
const endpoint = buildApiUrl('https://api.example.com', '/v1/products', {
  q: 'clavier mécanique & souris',
  category: '',       // ignoré
  inStock: true,
  tags: ['usb-c', 'azerty'],
  page: 2,
});
// -> "https://api.example.com/v1/products?q=clavier+m%C3%A9canique+%26+souris&inStock=true&tags=usb-c&tags=azerty&page=2"`,
  },
  {
    id: 'ex-url-read-sync-browser',
    category: 'url-params',
    categoryLabel: 'URL & URLSearchParams',
    title: 'Lire window.location.search, multi-valeurs getAll() & synchroniser history.replaceState',
    summary:
      'Restaurer l’état des filtres et de la page courante au rechargement de la page via URLSearchParams, puis mettre à jour la barre d’adresse sans recharger la page.',
    keyTakeaways: [
      'get() retourne string | null ; toujours convertir Number() et borner les pages',
      'getAll("tag") récupère un tableau pour les filtres à choix multiples',
      'encodeURIComponent(id) reste indispensable pour les segments de chemin (/users/:id)',
    ],
    code: `// 1. Lire les paramètres initiaux de la barre d'adresse
export function readStateFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const rawPage = Number(params.get('page') ?? 1);

  return {
    q: params.get('q') ?? '',
    sort: params.get('sort') ?? 'recent',
    tags: params.getAll('tag'), // ex: ?tag=js&tag=fetch -> ['js', 'fetch']
    page: Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1,
  };
}

// 2. Synchroniser l'URL du navigateur sans recharger
export function syncLocationWithFilters(state) {
  const url = new URL(window.location.href);
  url.search = '';

  if (state.q.trim()) url.searchParams.set('q', state.q.trim());
  if (state.sort !== 'recent') url.searchParams.set('sort', state.sort);
  for (const tag of state.tags) url.searchParams.append('tag', tag);
  if (state.page > 1) url.searchParams.set('page', String(state.page));

  window.history.replaceState(null, '', url.toString());
}

// 3. Sécuriser un segment de chemin dynamique
const safeSlug = encodeURIComponent('jean/dupont?test');
const userUrl = \`/api/users/\${safeSlug}/profile\`;`,
  },

  // =========================================================================
  // 7. PAGINATION & CALCULS DE PAGINATION
  // =========================================================================
  {
    id: 'ex-pagination-math-complete',
    category: 'pagination',
    categoryLabel: 'Pagination & Calculs',
    title: 'Toutes les formules mathématiques de pagination (offset, totalPages, plage affichée)',
    summary:
      'Calculer exactement le nombre total de pages, borner la page demandée entre 1 et totalPages, déduire l’offset SQL/REST, et afficher "Éléments 21–30 sur 95" sans jamais dépasser totalItems.',
    keyTakeaways: [
      'totalPages = Math.max(1, Math.ceil(totalItems / limit)) (jamais Math.floor)',
      'offset = (currentPage - 1) * limit (page 1 -> offset 0)',
      'end = Math.min(currentPage * limit, totalItems) pour la dernière page partielle',
    ],
    code: `export function computePaginationMeta({ page, limit, totalItems }) {
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeTotal = Math.max(0, Math.floor(totalItems));

  // Toujours au moins 1 page logique pour simplifier l'UI
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));

  // Borner la page courante entre 1 et totalPages
  const currentPage = Math.min(Math.max(1, Math.floor(page)), totalPages);

  // Offset pour les API type ?offset=20&limit=10
  const offset = (currentPage - 1) * safeLimit;

  // Plage humaine (ex: "Affichage 21–30 sur 95", ou "0–0 sur 0" si vide)
  const startItem = safeTotal === 0 ? 0 : offset + 1;
  const endItem = safeTotal === 0 ? 0 : Math.min(offset + safeLimit, safeTotal);

  return {
    currentPage,
    limit: safeLimit,
    totalItems: safeTotal,
    totalPages,
    offset,
    startItem,
    endItem,
    hasPrev: currentPage > 1,
    hasNext: currentPage < totalPages,
    label:
      safeTotal === 0
        ? '0 résultat'
        : \`Affichage \${startItem}–\${endItem} sur \${safeTotal} (Page \${currentPage}/\${totalPages})\`,
  };
}`,
  },
  {
    id: 'ex-pagination-window-headers',
    category: 'pagination',
    categoryLabel: 'Pagination & Calculs',
    title: 'Générateur de numéros de pages avec ellipses (...) + lecture X-Total-Count & Link',
    summary:
      'Générer une barre compacte [1, "...", 4, 5, 6, "...", 20] quel que soit le nombre de pages, et lire les métadonnées envoyées dans les en-têtes HTTP standards (X-Total-Count et Link RFC 8288).',
    keyTakeaways: [
      'Toujours afficher page 1, dernière page, et +/- siblings autour de currentPage',
      'res.headers.get("X-Total-Count") renvoie une string ou null -> convertir avec Number()',
      'Le header Link contient <url>; rel="next", <url>; rel="last"',
    ],
    code: `// 1. Fenêtre de boutons de pagination : ex [1, '...', 4, 5, 6, '...', 18]
export function getPaginationRange(currentPage, totalPages, siblings = 1) {
  if (totalPages <= 5 + siblings * 2) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const left = Math.max(2, currentPage - siblings);
  const right = Math.min(totalPages - 1, currentPage + siblings);

  if (left > 2) pages.push('...');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < totalPages - 1) pages.push('...');
  pages.push(totalPages);

  return pages;
}

// 2. Extraire totalItems et liens next/prev depuis les Headers HTTP
export function extractHeaderPagination(res, limit) {
  const totalHeader = res.headers.get('X-Total-Count');
  const totalItems = totalHeader !== null ? Number(totalHeader) : null;

  const linkHeader = res.headers.get('Link') ?? '';
  const links = {};
  for (const part of linkHeader.split(',')) {
    const match = part.match(/<([^>]+)>;\\s*rel="([^"]+)"/);
    if (match) links[match[2]] = match[1];
  }

  return {
    totalItems,
    totalPages: totalItems !== null ? Math.max(1, Math.ceil(totalItems / limit)) : null,
    nextUrl: links.next ?? null,
    prevUrl: links.prev ?? null,
  };
}`,
  },
  {
    id: 'ex-pagination-cursor-infinite',
    category: 'pagination',
    categoryLabel: 'Pagination & Calculs',
    title: 'Pagination par curseur + Infinite Scroll (IntersectionObserver + verrou anti-doublon)',
    summary:
      'Pour les flux temps réel où des éléments sont ajoutés pendant la lecture, la pagination par offset décale les lignes. Utiliser un curseur + un verrou isLoading + une déduplication par ID avec Map.',
    keyTakeaways: [
      'Verrou isLoading || !hasMore empêche d’envoyer 3 requêtes si l’utilisateur scrolle vite',
      'Map par item.id élimine les doublons si un nouvel élément décale le flux',
      'observer.disconnect() quand nextCursor devient null',
    ],
    code: `export function createInfiniteFeed({ endpoint, sentinelEl, onUpdate }) {
  const itemsById = new Map();
  let nextCursor = null;
  let hasMore = true;
  let isLoading = false;

  async function loadNextPage() {
    if (isLoading || !hasMore) return;
    isLoading = true;

    try {
      const url = new URL(endpoint, window.location.origin);
      url.searchParams.set('limit', '20');
      if (nextCursor) url.searchParams.set('cursor', nextCursor);

      const res = await fetch(url);
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      const data = await res.json();

      for (const item of data.items) {
        itemsById.set(item.id, item); // Déduplication garantie
      }

      nextCursor = data.nextCursor ?? null;
      hasMore = Boolean(nextCursor);
      onUpdate(Array.from(itemsById.values()), { hasMore });

      if (!hasMore) observer.disconnect();
    } finally {
      isLoading = false;
    }
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadNextPage();
      }
    },
    { rootMargin: '200px' }
  );

  observer.observe(sentinelEl);
  return { loadNextPage, destroy: () => observer.disconnect() };
}`,
  },
  {
    id: 'ex-pagination-client-slice',
    category: 'pagination',
    categoryLabel: 'Pagination & Calculs',
    title: 'Pagination locale côté client avec array.slice(offset, offset + limit)',
    summary:
      'Lorsque la liste complète tient en mémoire (ex: 300 pays ou catalogue local), appliquer d’abord filtre et tri, calculer computePaginationMeta(), puis découper exactement la tranche visible avec slice().',
    keyTakeaways: [
      'Toujours recalculer currentPage après un changement de filtre pour éviter une page vide',
      'slice(offset, offset + limit) ne modifie jamais le tableau filtré',
    ],
    code: `export function paginateLocalArray(items, { query = '', page = 1, limit = 10 }) {
  const normalized = query.trim().toLowerCase();
  const filtered = normalized
    ? items.filter((item) => item.name.toLowerCase().includes(normalized))
    : items;

  const meta = computePaginationMeta({
    page,
    limit,
    totalItems: filtered.length,
  });

  const visibleItems = filtered.slice(meta.offset, meta.offset + meta.limit);

  return {
    items: visibleItems,
    meta,
    pageNumbers: getPaginationRange(meta.currentPage, meta.totalPages),
  };
}`,
  },

  // =========================================================================
  // 8. FETCH AVANCE & ARCHITECTURE PRO
  // =========================================================================
  {
    id: 'ex-pro-abort-debounce-any',
    category: 'fetch-pro',
    categoryLabel: 'Fetch Pro & Architecture',
    title: 'Recherche temps réel : Debounce + AbortController + AbortSignal.any() + Timeout',
    summary:
      'Combiner un délai Debounce de 300ms, l’annulation immédiate de la requête précédente dès qu’une lettre change, et un timeout matériel de 5 secondes via AbortSignal.any().',
    keyTakeaways: [
      'clearTimeout(timer) annule les frappes intermédiaires avant même d’appeler fetch()',
      'AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]) combine annulation manuelle et délai max',
      'Ignorer AbortError mais afficher TimeoutError si les 5s expirent',
    ],
    code: `export function createSearchController(onResults, onError) {
  let debounceTimer = null;
  let activeController = null;

  return function search(query) {
    clearTimeout(debounceTimer);
    activeController?.abort();

    const trimmed = query.trim();
    if (!trimmed) {
      onResults([]);
      return;
    }

    debounceTimer = setTimeout(async () => {
      activeController = new AbortController();
      const combinedSignal = AbortSignal.any([
        activeController.signal,
        AbortSignal.timeout(5000),
      ]);

      try {
        const url = new URL('/api/search', window.location.origin);
        url.searchParams.set('q', trimmed);

        const res = await fetch(url, { signal: combinedSignal });
        if (!res.ok) throw new HttpError(res.status, getHttpErrorMessage(res.status));
        onResults(await res.json());
      } catch (err) {
        const info = classifyFetchError(err);
        if (!info.ignored) onError(info.message);
      }
    }, 300);
  };
}`,
  },
  {
    id: 'ex-pro-retry-backoff-jitter',
    category: 'fetch-pro',
    categoryLabel: 'Fetch Pro & Architecture',
    title: 'Retry résilient avec Exponential Backoff, Jitter aléatoire et header Retry-After',
    summary:
      'Ne réessayer que les méthodes idempotentes et les pannes temporaires (réseau, 408, 429, 5xx). Respecter Retry-After s’il est fourni par le serveur, sinon appliquer un backoff exponentiel avec jitter.',
    keyTakeaways: [
      'Ne jamais réessayer aveuglément un POST de paiement non idempotent ou un 400/404',
      'Jitter aléatoire évite que 1000 clients réessaient exactement à la même milliseconde',
      'Vérifier signal?.aborted avant et pendant l’attente pour stopper immédiatement',
    ],
    code: `function computeDelayMs(attempt, retryAfterHeader) {
  if (retryAfterHeader) {
    const seconds = Number(retryAfterHeader);
    if (!Number.isNaN(seconds)) return Math.min(seconds * 1000, 30_000);
  }
  const base = 400 * 2 ** (attempt - 1);
  const jitter = Math.floor(Math.random() * 200);
  return Math.min(base + jitter, 10_000);
}

export async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      const res = await fetch(url, options);
      const retryable = [408, 429, 500, 502, 503, 504].includes(res.status);
      if (res.ok || !retryable || attempt === maxRetries) {
        return res;
      }
      const waitMs = computeDelayMs(attempt, res.headers.get('Retry-After'));
      await new Promise((r) => setTimeout(r, waitMs));
    } catch (err) {
      if (err?.name === 'AbortError' || attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, computeDelayMs(attempt)));
    }
  }
}`,
  },
  {
    id: 'ex-pro-cache-etag-dedup',
    category: 'fetch-pro',
    categoryLabel: 'Fetch Pro & Architecture',
    title: 'Cache TTL + ETag (304 Not Modified) + Déduplication des requêtes en vol',
    summary:
      'Éviter d’envoyer 2 fois le même GET simultanément (inFlight Map), réutiliser les données fraîches sous TTL, et envoyer If-None-Match pour économiser la bande passante sur HTTP 304.',
    keyTakeaways: [
      'inFlight.get(key) partage la même Promise entre composants montés simultanément',
      'Sur HTTP 304 Not Modified, le corps est vide : retourner l’entrée déjà en cache',
      'Invalider le cache lors d’un POST/PATCH/DELETE sur la même ressource',
    ],
    code: `const responseCache = new Map(); // key -> { data, etag, expiresAt }
const inFlight = new Map();      // key -> Promise

export function invalidateCache(prefix) {
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key);
  }
}

export async function cachedGet(url, { ttlMs = 30_000 } = {}) {
  const cached = responseCache.get(url);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  if (inFlight.has(url)) {
    return inFlight.get(url);
  }

  const requestPromise = (async () => {
    const headers = new Headers({ Accept: 'application/json' });
    if (cached?.etag) headers.set('If-None-Match', cached.etag);

    const res = await fetch(url, { headers });
    if (res.status === 304 && cached) {
      cached.expiresAt = Date.now() + ttlMs;
      return cached.data;
    }
    if (!res.ok) throw new HttpError(res.status, getHttpErrorMessage(res.status));

    const data = await res.json();
    responseCache.set(url, {
      data,
      etag: res.headers.get('ETag'),
      expiresAt: Date.now() + ttlMs,
    });
    return data;
  })().finally(() => {
    inFlight.delete(url);
  });

  inFlight.set(url, requestPromise);
  return requestPromise;
}`,
  },
  {
    id: 'ex-pro-formdata-blob-keepalive',
    category: 'fetch-pro',
    categoryLabel: 'Fetch Pro & Architecture',
    title: 'FormData (upload multi-fichiers), Blob (téléchargement CSV/PDF) & keepalive',
    summary:
      'Envoyer des fichiers sans définir manuellement Content-Type (le navigateur génère le boundary), déclencher le téléchargement d’un Blob puis libérer la mémoire avec URL.revokeObjectURL(), et envoyer des métriques à la fermeture d’onglet.',
    keyTakeaways: [
      'Ne JAMAIS fixer Content-Type quand body est un FormData',
      'Attendre après link.click() (setTimeout) ou révoquer après le clic pour Blob',
      'keepalive: true permet au POST de finir après fermeture de page (max 64 Ko)',
    ],
    code: `// 1. Upload FormData (fichiers + JSON)
export async function uploadAttachments(files, folderName) {
  const fd = new FormData();
  fd.append('folder', folderName);
  for (const file of files) {
    fd.append('files[]', file);
  }
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  return parseResponseSafely(res);
}

// 2. Télécharger un Blob (PDF / CSV) en toute sécurité
export async function downloadReport(url, fallbackFilename = 'rapport.csv') {
  const res = await fetch(url);
  if (!res.ok) throw new HttpError(res.status, getHttpErrorMessage(res.status));

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fallbackFilename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

// 3. Télémétrie fiable à la fermeture d'onglet (keepalive < 64 Ko)
window.addEventListener('pagehide', () => {
  const payload = JSON.stringify({ event: 'session_end', at: Date.now() });
  if (payload.length < 60_000) {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  }
});`,
  },
];
