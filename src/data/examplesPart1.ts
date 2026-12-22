import { CodeExampleItem } from '../types/training';

export const EXAMPLES_PART_1: CodeExampleItem[] = [
  // =========================================================================
  // 1. JWT (TOUS LES CAS D'UTILISATION)
  // =========================================================================
  {
    id: 'ex-jwt-login-ram',
    category: 'jwt',
    categoryLabel: 'JWT · Authentification',
    title: 'Login + accessToken en RAM + refreshToken cookie HttpOnly',
    summary:
      'Architecture sécurisée : l’accessToken reste en mémoire JavaScript (jamais en localStorage contre le XSS), tandis que le refreshToken voyage uniquement dans un cookie HttpOnly via credentials: "include".',
    keyTakeaways: [
      'accessToken stocké en variable module (effacé automatiquement à la fermeture)',
      'credentials: "include" indispensable pour recevoir/envoyer le cookie HttpOnly',
      'Validation stricte de la réponse avant de stocker le jeton',
    ],
    code: `let accessToken = null;

export function getAccessToken() {
  return accessToken;
}

export function clearSession() {
  accessToken = null;
}

export async function login(email, password) {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include', // Reçoit le cookie Set-Cookie: refreshToken; HttpOnly; Secure
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ email: email.trim(), password }),
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(payload?.message ?? \`Échec de connexion (HTTP \${res.status})\`);
  }

  if (!payload?.accessToken) {
    throw new Error('Réponse invalide : accessToken absent.');
  }

  accessToken = payload.accessToken;
  return payload.user;
}`,
  },
  {
    id: 'ex-jwt-decode-exp',
    category: 'jwt',
    categoryLabel: 'JWT · Authentification',
    title: 'Décodage Payload Base64URL & vérification proactive d’expiration (exp)',
    summary:
      'Lire les claims (sub, role, exp) côté client sans librairie externe, en convertissant correctement le Base64URL (- et _) et les caractères UTF-8, puis anticiper l’expiration avant l’envoi réseau.',
    keyTakeaways: [
      'Un JWT contient 3 segments séparés par "." : header.payload.signature',
      'Le champ exp est en secondes UNIX : multiplier par 1000 pour comparer à Date.now()',
      'Marge de sécurité (leewayMs = 30000) pour éviter une expiration en plein vol réseau',
    ],
    code: `export function parseJwtPayload(token) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    // Base64URL -> Base64 standard + padding "="
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const jsonText = new TextDecoder().decode(bytes);
    return JSON.parse(jsonText);
  } catch {
    return null;
  }
}

export function isJwtExpired(token, leewayMs = 30_000) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') return true;
  const expiresAtMs = payload.exp * 1000;
  return Date.now() >= expiresAtMs - leewayMs;
}

// Exemple d'utilisation :
const claims = parseJwtPayload(accessToken);
const userRole = claims?.role ?? 'guest';
const needsRefresh = isJwtExpired(accessToken);`,
  },
  {
    id: 'ex-jwt-interceptor-dedup',
    category: 'jwt',
    categoryLabel: 'JWT · Authentification',
    title: 'Intercepteur authFetch avec refresh dédupliqué et retry unique sur 401',
    summary:
      'Si 5 composants appellent authFetch() au même moment avec un jeton expiré, un seul appel /auth/refresh part sur le réseau : les 4 autres attendent la même promesse partagée puis réessaient une seule fois.',
    keyTakeaways: [
      'refreshPromise partagée : évite le bug critique de double rotation du refreshToken',
      'finally { refreshPromise = null; } libère le verrou après succès ou échec',
      'Un seul retry (_retried) sur 401 pour empêcher toute boucle infinie',
    ],
    code: `let accessToken = null;
let refreshPromise = null;

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        accessToken = null;
        throw new Error('Session expirée : reconnexion requise.');
      }
      const data = await res.json();
      accessToken = data.accessToken;
      return accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function authFetch(url, options = {}, _retried = false) {
  const headers = new Headers(options.headers);
  if (accessToken) {
    headers.set('Authorization', \`Bearer \${accessToken}\`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (res.status === 401 && !_retried) {
    await refreshAccessToken();
    return authFetch(url, options, true);
  }

  return res;
}`,
  },
  {
    id: 'ex-jwt-401-vs-403-logout',
    category: 'jwt',
    categoryLabel: 'JWT · Authentification',
    title: 'Distinction 401 vs 403, contrôle de rôle RBAC & Logout propre',
    summary:
      '401 signifie "identité manquante ou jeton expiré" (on peut tenter un refresh). 403 signifie "tu es bien connecté, mais ton rôle ne t’autorise pas" (on ne rafraîchit PAS, on affiche un refus d’accès).',
    keyTakeaways: [
      '401 Unauthorized -> refresh ou redirection vers /login',
      '403 Forbidden -> message "Droits insuffisants", aucun retry',
      'Logout : révoquer le refreshToken côté serveur + vider la RAM + nettoyer l’UI',
    ],
    code: `async function callAdminEndpoint(url, token) {
  const res = await authFetch(url);

  if (res.status === 401) {
    // Le refresh a aussi échoué : session terminée
    clearSession();
    window.location.assign('/login?reason=expired');
    return null;
  }

  if (res.status === 403) {
    // Jeton valide mais rôle insuffisant (ex: "member" au lieu de "admin")
    throw new Error("Accès refusé : droits administrateur requis (403).");
  }

  if (!res.ok) {
    throw new Error(\`Erreur serveur (\${res.status})\`);
  }

  return res.json();
}

export async function logout() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
      keepalive: true,
    });
  } finally {
    accessToken = null;
  }
}`,
  },

  // =========================================================================
  // 2. ERREURS & TOUS LES MESSAGES D'ERREUR
  // =========================================================================
  {
    id: 'ex-err-http-table',
    category: 'erreurs',
    categoryLabel: 'Erreurs & Messages',
    title: 'Classe HttpError + table complète des messages par code statut (4xx / 5xx)',
    summary:
      'fetch() ne rejette pas sur 404 ou 500. Encapsuler statut, code serveur et détails dans une classe HttpError dédiée et traduire chaque code HTTP en message clair pour l’utilisateur final.',
    keyTakeaways: [
      '400/422 : données invalides · 401/403 : auth/droits · 404/409 : ressource/conflit',
      '429 : trop de requêtes (lire Retry-After) · 500/502/503/504 : incident serveur',
      'Toujours conserver status et serverCode pour le diagnostic technique',
    ],
    code: `export class HttpError extends Error {
  constructor(status, message, { serverCode = null, details = null, retryAfter = null } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.serverCode = serverCode;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}

export const HTTP_ERROR_MESSAGES = {
  400: 'Requête invalide : vérifiez les informations saisies.',
  401: 'Session expirée ou manquante. Veuillez vous reconnecter.',
  403: 'Accès refusé : vous n’avez pas la permission pour cette action.',
  404: 'Ressource introuvable ou déjà supprimée.',
  408: 'Le serveur a mis trop de temps à répondre (408).',
  409: 'Conflit : cette ressource existe déjà ou a été modifiée ailleurs.',
  413: 'Fichier ou payload trop volumineux pour le serveur.',
  415: 'Format de fichier ou Content-Type non supporté.',
  422: 'Certains champs du formulaire sont invalides.',
  429: 'Trop de requêtes envoyées. Patientez quelques secondes.',
  500: 'Erreur interne du serveur. Réessayez dans un instant.',
  502: 'Passerelle invalide (502) : service amont injoignable.',
  503: 'Service temporairement indisponible pour maintenance.',
  504: 'Délai dépassé sur le serveur amont (504 Gateway Timeout).',
};

export function getHttpErrorMessage(status, fallbackServerMsg) {
  return fallbackServerMsg || HTTP_ERROR_MESSAGES[status] || \`Erreur réseau inattendue (HTTP \${status}).\`;
}`,
  },
  {
    id: 'ex-err-network-abort-json',
    category: 'erreurs',
    categoryLabel: 'Erreurs & Messages',
    title: 'Distinguer Panne Réseau, AbortError, TimeoutError et SyntaxError JSON',
    summary:
      'Toutes les exceptions dans un bloc catch(err) ne sont pas des erreurs à afficher ! Annuler une ancienne recherche (AbortError) doit rester silencieux, alors qu’un TimeoutError ou une coupure Wi-Fi mérite un message précis.',
    keyTakeaways: [
      'err.name === "AbortError" -> annulation volontaire, retourner sans message rouge',
      'err.name === "TimeoutError" -> AbortSignal.timeout() déclenché, informer du délai',
      'err instanceof TypeError -> coupure réseau, DNS impossible, ou blocage CORS',
      'err instanceof SyntaxError -> corps vide (204) ou page HTML 502 parsée en JSON',
    ],
    code: `export function classifyFetchError(err) {
  if (err?.name === 'AbortError') {
    return { ignored: true, message: '' };
  }

  if (err?.name === 'TimeoutError') {
    return {
      ignored: false,
      kind: 'timeout',
      message: 'La requête a expiré (délai dépassé). Vérifiez votre connexion et réessayez.',
    };
  }

  if (err instanceof HttpError) {
    if (err.status === 429 && err.retryAfter) {
      return {
        ignored: false,
        kind: 'rate-limit',
        message: \`Trop de requêtes. Réessayez dans \${err.retryAfter} secondes.\`,
      };
    }
    return { ignored: false, kind: 'http', message: err.message };
  }

  if (err instanceof SyntaxError) {
    return {
      ignored: false,
      kind: 'parse',
      message: 'Réponse serveur illisible (format JSON invalide ou page HTML reçue).',
    };
  }

  if (err instanceof TypeError) {
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    return {
      ignored: false,
      kind: 'network',
      message: offline
        ? 'Vous êtes hors ligne. Reconnectez-vous à Internet.'
        : 'Impossible de joindre le serveur (réseau coupé ou erreur CORS).',
    };
  }

  return {
    ignored: false,
    kind: 'unknown',
    message: err?.message ?? 'Une erreur imprévue est survenue.',
  };
}`,
  },
  {
    id: 'ex-err-safe-parse-204',
    category: 'erreurs',
    categoryLabel: 'Erreurs & Messages',
    title: 'Parser une réponse HTTP en toute sécurité (204 No Content, HTML 502, texte brut)',
    summary:
      'Appeler response.json() directement plante avec SyntaxError sur un DELETE 204 No Content ou sur une page HTML de proxy 502. Vérifier le statut, Content-Length et Content-Type avant de parser.',
    keyTakeaways: [
      '204 / 205 / Content-Length === "0" -> retourner null sans appeler .json()',
      'Lire response.text() d’abord ou inspecter content-type application/json',
      'Extraire Retry-After sur les réponses 429 ou 503',
    ],
    code: `export async function parseResponseSafely(res) {
  if (res.status === 204 || res.status === 205) {
    return null;
  }

  const contentType = res.headers.get('content-type') ?? '';
  const rawText = await res.text();

  if (!rawText.trim()) {
    if (!res.ok) {
      throw new HttpError(res.status, getHttpErrorMessage(res.status));
    }
    return null;
  }

  let data = rawText;
  if (contentType.includes('application/json')) {
    data = JSON.parse(rawText); // Lève SyntaxError uniquement si JSON vraiment corrompu
  }

  if (!res.ok) {
    const serverMsg = typeof data === 'object' ? data?.message || data?.error : null;
    const retryAfter = res.headers.get('Retry-After');
    throw new HttpError(res.status, getHttpErrorMessage(res.status, serverMsg), {
      serverCode: data?.code ?? null,
      details: data?.errors ?? null,
      retryAfter,
    });
  }

  return data;
}`,
  },
  {
    id: 'ex-err-422-field-errors',
    category: 'erreurs',
    categoryLabel: 'Erreurs & Messages',
    title: 'Validation formulaire HTTP 422 : afficher les erreurs champ par champ + finally',
    summary:
      'Quand une API renvoie 422 Unprocessable Entity avec { errors: { email: "...", password: "..." } }, mapper chaque message sur l’élément DOM associé et garantir l’arrêt du spinner dans finally.',
    keyTakeaways: [
      'Nettoyer les anciens messages d’erreur avant chaque nouvelle soumission',
      'Cibler les emplacements [data-error-for="nomDuChamp"] avec textContent',
      'Le bloc finally réactive toujours le bouton submit même après throw',
    ],
    code: `function renderFormErrors(formEl, fieldErrors = {}, globalMsg = '') {
  formEl.querySelectorAll('[data-error-for]').forEach((el) => {
    el.textContent = '';
  });
  const globalBox = formEl.querySelector('#formGlobalError');
  if (globalBox) globalBox.textContent = globalMsg;

  for (const [field, message] of Object.entries(fieldErrors)) {
    const slot = formEl.querySelector(\`[data-error-for="\${CSS.escape(field)}"]\`);
    if (slot) {
      slot.textContent = Array.isArray(message) ? message[0] : String(message);
    }
  }
}

async function handleSignupSubmit(formEl, submitBtn) {
  submitBtn.disabled = true;
  renderFormErrors(formEl);

  try {
    const body = Object.fromEntries(new FormData(formEl));
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return await parseResponseSafely(res);
  } catch (err) {
    if (err instanceof HttpError && err.status === 422 && err.details) {
      renderFormErrors(formEl, err.details, 'Veuillez corriger les champs signalés.');
      return null;
    }
    const info = classifyFetchError(err);
    if (!info.ignored) {
      renderFormErrors(formEl, {}, info.message);
    }
    return null;
  } finally {
    submitBtn.disabled = false;
  }
}`,
  },

  // =========================================================================
  // 3. RENDER & DOM (TOUS LES CAS DE RENDU)
  // =========================================================================
  {
    id: 'ex-render-states-xss',
    category: 'render',
    categoryLabel: 'Render & DOM',
    title: 'Rendu complet Loading / Error / Empty / Liste sécurisée anti-XSS',
    summary:
      'Ne jamais injecter de données API dans innerHTML. Construire chaque carte avec createElement() + textContent et vider la liste proprement avec replaceChildren().',
    keyTakeaways: [
      'textContent neutralise automatiquement tout script <img onerror=...> venu de l’API',
      'replaceChildren(...nodes) remplace tout le contenu en une seule opération DOM',
      'Toujours gérer 4 états visibles : chargement, erreur, liste vide, données prêtes',
    ],
    code: `function renderUsersList(container, state) {
  // 1. État chargement
  if (state.loading) {
    const p = document.createElement('p');
    p.className = 'status-loading';
    p.textContent = 'Chargement des membres en cours...';
    container.replaceChildren(p);
    return;
  }

  // 2. État erreur
  if (state.error) {
    const box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.textContent = state.error;
    container.replaceChildren(box);
    return;
  }

  // 3. État vide (aucun résultat)
  if (!state.items || state.items.length === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'Aucun membre ne correspond à votre recherche.';
    container.replaceChildren(empty);
    return;
  }

  // 4. État nominal : construction sécurisée sans innerHTML
  const cards = state.items.map((user) => {
    const li = document.createElement('li');
    li.dataset.id = String(user.id);

    const nameEl = document.createElement('strong');
    nameEl.textContent = user.name;

    const roleEl = document.createElement('span');
    roleEl.textContent = \` — \${user.role}\`;

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.dataset.action = 'delete';
    delBtn.textContent = 'Supprimer';

    li.append(nameEl, roleEl, delBtn);
    return li;
  });

  container.replaceChildren(...cards);
}`,
  },
  {
    id: 'ex-render-table-fragment',
    category: 'render',
    categoryLabel: 'Render & DOM',
    title: 'Rendu tableau HTML (<table>) haute performance via DocumentFragment',
    summary:
      'Pour afficher 200 ou 500 lignes de résultats API dans un <tbody>, regrouper tous les <tr> dans un DocumentFragment hors-DOM puis insérer en une seule passe pour éviter 500 recalculs de mise en page (reflow).',
    keyTakeaways: [
      'DocumentFragment regroupe les nœuds en mémoire avant un unique repaint',
      'Intl.NumberFormat / Intl.DateTimeFormat formate prix et dates proprement',
      'Attribut data-id sur <tr> pour retrouver la ligne instantanément au clic',
    ],
    code: `const euroFmt = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
});

export function renderOrdersTable(tbodyEl, orders) {
  if (orders.length === 0) {
    const emptyRow = document.createElement('tr');
    const cell = document.createElement('td');
    cell.colSpan = 4;
    cell.textContent = 'Aucune commande trouvée.';
    emptyRow.appendChild(cell);
    tbodyEl.replaceChildren(emptyRow);
    return;
  }

  const fragment = document.createDocumentFragment();

  for (const order of orders) {
    const tr = document.createElement('tr');
    tr.dataset.orderId = String(order.id);
    tr.classList.toggle('is-paid', order.status === 'paid');

    const tdRef = document.createElement('td');
    tdRef.textContent = \`#\${order.reference}\`;

    const tdClient = document.createElement('td');
    tdClient.textContent = order.customerName;

    const tdTotal = document.createElement('td');
    tdTotal.textContent = euroFmt.format(order.amountCents / 100);

    const tdAction = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.action = 'inspect';
    btn.textContent = 'Détails';
    tdAction.appendChild(btn);

    tr.append(tdRef, tdClient, tdTotal, tdAction);
    fragment.appendChild(tr);
  }

  tbodyEl.replaceChildren(fragment);
}`,
  },
  {
    id: 'ex-render-delegation-select',
    category: 'render',
    categoryLabel: 'Render & DOM',
    title: 'Délégation d’événements (closest), mise à jour partielle DOM & <select>',
    summary:
      'Attacher un seul listener sur la liste parente au lieu d’un listener par bouton, mettre à jour une seule ligne sans tout re-rendre, et peupler un <select> avec new Option().',
    keyTakeaways: [
      'e.target.closest("button[data-action]") fonctionne même si le bouton contient un icône',
      'Mise à jour partielle via [data-id="..."] et classList.toggle() après PATCH',
      'new Option(label, value, defaultSelected, selected) pour remplir un <select>',
    ],
    code: `// 1. Délégation d'événements sur un conteneur unique
listEl.addEventListener('click', async (event) => {
  const btn = event.target.closest('button[data-action]');
  if (!btn || !listEl.contains(btn)) return;

  const row = btn.closest('[data-id]');
  const id = row?.dataset.id;
  const action = btn.dataset.action;
  if (!id) return;

  if (action === 'toggle') {
    const nextDone = !row.classList.contains('is-done');
    row.classList.toggle('is-done', nextDone); // UI optimiste ciblée
    btn.disabled = true;
    try {
      await patchTodoStatus(id, nextDone);
    } catch {
      row.classList.toggle('is-done', !nextDone); // Rollback si échec API
    } finally {
      btn.disabled = false;
    }
  }
});

// 2. Remplir un <select> depuis une réponse JSON
function populateCategorySelect(selectEl, categories, currentVal = '') {
  const opts = [new Option('Toutes les catégories', '', false, currentVal === '')];
  for (const cat of categories) {
    opts.push(new Option(cat.label, cat.slug, false, cat.slug === currentVal));
  }
  selectEl.replaceChildren(...opts);
}`,
  },

  // =========================================================================
  // 4. BOUCLES (SYNC & ASYNC)
  // =========================================================================
  {
    id: 'ex-loops-seq-vs-parallel',
    category: 'boucles',
    categoryLabel: 'Boucles Sync & Async',
    title: 'for...of séquentiel vs Promise.all / allSettled (et pourquoi bannir forEach)',
    summary:
      'array.forEach(async ...) n’attend PAS les promesses ! Choisir for...of quand l’ordre compte, Promise.all() pour la vitesse maximale, et Promise.allSettled() quand une erreur isolée ne doit pas annuler le lot.',
    keyTakeaways: [
      'forEach(async fn) lance tout sans attendre la fin : jamais d’await fiable dedans',
      'for (const id of ids) await ... exécute 1 par 1 (utile contre les rate-limits)',
      'Promise.allSettled() retourne { status: "fulfilled" | "rejected" } pour chaque item',
    ],
    code: `// 1. Séquentiel strict (1 requête à la fois, ordre garanti)
export async function syncItemsSequentially(items) {
  const saved = [];
  for (const item of items) {
    const res = await fetch(\`/api/items/\${item.id}\`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error(\`Échec sur l'item \${item.id}\`);
    saved.push(await res.json());
  }
  return saved;
}

// 2. Parallèle tolérant aux pannes partielles (Promise.allSettled)
export async function fetchProfilesBatch(ids) {
  const results = await Promise.allSettled(
    ids.map((id) => fetch(\`/api/users/\${id}\`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))))
  );

  const loaded = [];
  const failedIds = [];

  for (let i = 0; i < results.length; i += 1) {
    const entry = results[i];
    if (entry.status === 'fulfilled') {
      loaded.push(entry.value);
    } else {
      failedIds.push(ids[i]);
    }
  }
  return { loaded, failedIds };
}`,
  },
  {
    id: 'ex-loops-while-cursor-stream',
    category: 'boucles',
    categoryLabel: 'Boucles Sync & Async',
    title: 'Boucles while : pagination par curseur & lecture ReadableStream (streaming)',
    summary:
      'while est la boucle naturelle quand on ignore à l’avance le nombre d’itérations : drainer toutes les pages d’une API à curseur ou lire un flux réseau chunk par chunk avec getReader().',
    keyTakeaways: [
      'Toujours protéger une boucle while de pagination avec une limite maxPages anti-boucle infinie',
      'Dans un ReadableStream, sortir avec break dès que done === true',
      'Utiliser TextDecoder({ stream: true }) pour ne pas casser les accents multi-octets',
    ],
    code: `// 1. Collecter toutes les pages avec curseur (do / while ou while)
export async function fetchAllByCursor(baseUrl, maxPages = 50) {
  const allItems = [];
  let cursor = null;
  let pageCount = 0;

  while (pageCount < maxPages) {
    const url = new URL(baseUrl, window.location.origin);
    if (cursor) url.searchParams.set('cursor', cursor);

    const res = await fetch(url);
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    const data = await res.json();

    allItems.push(...data.items);
    pageCount += 1;

    if (!data.nextCursor || data.nextCursor === cursor) {
      break; // Fin des données ou protection anti-boucle si curseur identique
    }
    cursor = data.nextCursor;
  }
  return allItems;
}

// 2. Lecture progressive d'un stream NDJSON / SSE
export async function readTextStream(url, onChunk) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error('Stream indisponible');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    onChunk(decoder.decode(value, { stream: true }));
  }
}`,
  },
  {
    id: 'ex-loops-retry-generator-entries',
    category: 'boucles',
    categoryLabel: 'Boucles Sync & Async',
    title: 'Boucle for avec break/continue, générateur async (for await) & Object.entries()',
    summary:
      'Boucle for classique pour contrôler un nombre exact de tentatives (retry), async function* + for await...of pour consommer des pages à la demande, et Object.entries() au lieu de for...in.',
    keyTakeaways: [
      'Ne pas réessayer les 4xx (sauf 408/429) : throw immédiat sans continuer la boucle',
      'for await (const page of paginateUsers()) permet d’arrêter le téléchargement dès qu’on a trouvé',
      'Object.entries(obj) itère uniquement les clés propres, contrairement à for...in',
    ],
    code: `// 1. Boucle for de retry contrôlée
async function fetchWithAttempts(url, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        throw new HttpError(res.status, 'Erreur client non réessayable');
      }
      lastError = new Error(\`HTTP \${res.status}\`);
    } catch (err) {
      if (err instanceof HttpError) throw err;
      lastError = err;
    }
    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, 300 * 2 ** (attempt - 1)));
    }
  }
  throw lastError;
}

// 2. Générateur asynchrone paresseux
async function* iteratePages(endpoint) {
  let page = 1;
  while (true) {
    const res = await fetch(\`\${endpoint}?page=\${page}\`);
    const data = await res.json();
    if (data.items.length === 0) return;
    yield data.items;
    page += 1;
  }
}

for await (const batch of iteratePages('/api/logs')) {
  const critical = batch.find((log) => log.level === 'FATAL');
  if (critical) break; // Stoppe immédiatement les requêtes suivantes !
}`,
  },
];
