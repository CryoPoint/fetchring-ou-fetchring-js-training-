import { FullFreeProject } from '../types/training';

export const FULL_FREE_PROJECTS_3: FullFreeProject[] = [
  {
    id: 'ff-17-pagination-math',
    number: 17,
    title: 'Calculs Complets de Pagination (Offset, TotalPages, Bornes)',
    subtitle:
      'Calculez offset, totalPages (Math.ceil), plage affichée (start–end sur total), boutons Précédent/Suivant et lecture de X-Total-Count dans un seul script.',
    category: 'controle-optimisation',
    topics: ['offset = (page - 1) * limit', 'Math.ceil', 'X-Total-Count', 'Bornes X–Y'],
    htmlStructure: `<main class="container">
    <h1>Tableau Paginé</h1>
    <ul id="rows"></ul>
    <p id="pageMeta"></p>
    <button id="prev">Précédent</button>
    <button id="next">Suivant</button>
</main>`,
    puzzle: {
      id: 'ffp-17',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : Moteur & Calculs de Pagination',
      instruction: 'Assemblez tous les calculs de pagination et la navigation Précédent/Suivant.',
      concepts: ['Pagination', 'Math.ceil()', 'X-Total-Count', 'URLSearchParams'],
      targetSectionLabel: 'pagination-math.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'rowsEl', '=', 'document.querySelector("#rows");'] },
        { indent: 0, tokens: ['const', 'pageMeta', '=', 'document.querySelector("#pageMeta");'] },
        { indent: 0, tokens: ['const', 'prevBtn', '=', 'document.querySelector("#prev");'] },
        { indent: 0, tokens: ['const', 'nextBtn', '=', 'document.querySelector("#next");'] },
        { indent: 0, tokens: ['let', 'page', '=', '1;', 'const', 'limit', '=', '10;', 'let', 'totalPages', '=', '1;'] },
        { indent: 0, tokens: ['async', 'function', 'loadPage(targetPage)', '{'] },
        { indent: 1, tokens: ['page', '=', 'Math.max(1, targetPage);'] },
        { indent: 1, tokens: ['const', 'offset', '=', '(page - 1) * limit;'] },
        { indent: 1, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({ _start: String(offset), _limit: String(limit) });'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/posts?${qs}`);'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', 'totalItems', '=', 'Number(res.headers.get("X-Total-Count")', '??', '100);'] },
        { indent: 1, tokens: ['totalPages', '=', 'Math.max(1, Math.ceil(totalItems / limit));'] },
        { indent: 1, tokens: ['const', 'data', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['const', 'start', '=', 'totalItems === 0 ? 0 : offset + 1;'] },
        { indent: 1, tokens: ['const', 'end', '=', 'Math.min(offset + data.length, totalItems);'] },
        { indent: 1, tokens: ['pageMeta.textContent', '=', '`Page ${page}/${totalPages} · ${start} à ${end} sur ${totalItems}`;'] },
        { indent: 1, tokens: ['prevBtn.disabled', '=', 'page <= 1;', 'nextBtn.disabled', '=', 'page >= totalPages;'] },
        { indent: 1, tokens: ['rowsEl.replaceChildren(...data.map(p', '=>', '{ const li = document.createElement("li"); li.textContent = p.title; return li; }));'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['prevBtn.addEventListener("click",', '()', '=>', 'loadPage(page - 1));'] },
        { indent: 0, tokens: ['nextBtn.addEventListener("click",', '()', '=>', 'loadPage(page + 1));'] },
        { indent: 0, tokens: ['loadPage(1);'] },
      ],
      coachTip:
        'Retenez ces 4 formules clés : offset = (page - 1) * limit, totalPages = Math.ceil(total / limit), start = offset + 1 et end = Math.min(offset + items.length, total).',
    },
  },
  {
    id: 'ff-18-cursor-pagination',
    number: 18,
    title: 'Pagination par Curseur (Boucle while + Garde maxPages)',
    subtitle:
      'Collectez des pages liées par nextCursor avec boucle while, limite de sécurité maxPages, pause polie entre requêtes et mise à jour du curseur.',
    category: 'controle-optimisation',
    topics: ['Cursor Pagination', 'while loop', 'nextCursor', 'AbortController'],
    htmlStructure: `<main class="container">
    <h1>Synchronisation Curseur API</h1>
    <button id="btnSync">Tout synchroniser</button>
    <p id="syncCount"></p>
</main>`,
    puzzle: {
      id: 'ffp-18',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Collecteur Curseur (while + maxPages)',
      instruction: 'Reconstruisez la boucle while par curseur avec condition d’arrêt sûre.',
      concepts: ['while (cursor !== null)', 'Cursor Pagination', 'AbortController'],
      targetSectionLabel: 'cursor-sync.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnSync', '=', 'document.querySelector("#btnSync");'] },
        { indent: 0, tokens: ['const', 'syncCount', '=', 'document.querySelector("#syncCount");'] },
        { indent: 0, tokens: ['async', 'function', 'fetchAllByCursor(maxPages = 5)', '{'] },
        { indent: 1, tokens: ['let', 'cursor', '=', '"";', 'let', 'pages', '=', '0;', 'const', 'all', '=', '[];'] },
        { indent: 1, tokens: ['while', '(cursor !== null && pages < maxPages)', '{'] },
        { indent: 2, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({ cursor, limit: "20" });'] },
        { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`/api/events?${qs}`, { signal: AbortSignal.timeout(4000) });'] },
        { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 2, tokens: ['const', '{ items, nextCursor }', '=', 'await', 'res.json();'] },
        { indent: 2, tokens: ['all.push(...items);'] },
        { indent: 2, tokens: ['cursor', '=', 'nextCursor ?? null;', 'pages++;'] },
        { indent: 1, tokens: ['}'] },
        { indent: 1, tokens: ['return', 'all;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnSync.addEventListener("click",', 'async', '()', '=>', '{ try { const items = await fetchAllByCursor(); syncCount.textContent = `${items.length} items`; } catch (e) { syncCount.textContent = e.message; } });'] },
      ],
      coachTip:
        'Toujours borner une boucle while sur API avec maxPages pour éviter une boucle infinie si le serveur renvoie le même nextCursor en boucle.',
    },
  },
  {
    id: 'ff-19-async-loops',
    number: 19,
    title: 'Boucles JS & Asynchrones (for, for...of, for await...of)',
    subtitle:
      'Maîtrisez la différence entre boucle séquentielle (for...of + await), itération indexée (for), asynchrone itérable (for await...of) et exécution parallèle (Promise.all).',
    category: 'fondamentaux-async',
    topics: ['for...of séquentiel', 'for indexé', 'for await...of', 'Promise.all parallèle'],
    htmlStructure: `<main class="container">
    <h1>Labo Boucles Synchrones &amp; Asynchrones</h1>
    <button id="btnRunLoops">Exécuter séquentiel &amp; parallèle</button>
    <pre id="loopOut"></pre>
</main>`,
    puzzle: {
      id: 'ffp-19',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : Séquentiel vs Parallèle vs for await',
      instruction: 'Assemblez les 3 motifs de boucles asynchrones sans tomber dans le piège forEach.',
      concepts: ['for...of', 'for await...of', 'Promise.all', 'Async Generator'],
      targetSectionLabel: 'async-loops.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnRunLoops', '=', 'document.querySelector("#btnRunLoops");'] },
        { indent: 0, tokens: ['const', 'loopOut', '=', 'document.querySelector("#loopOut");'] },
        { indent: 0, tokens: ['async', 'function*', 'pageStream(ids)', '{'] },
        { indent: 1, tokens: ['for', '(const', 'id', 'of', 'ids)', '{', 'const r = await fetch(`https://jsonplaceholder.typicode.com/todos/${id}`); if (r.ok) yield await r.json();', '}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'runAllModes()', '{'] },
        { indent: 1, tokens: ['const', 'ids', '=', '[1, 2, 3];'] },
        { indent: 1, tokens: ['const', 'seqTitles', '=', '[];'] },
        { indent: 1, tokens: ['for', 'await', '(const', 'item', 'of', 'pageStream(ids))', '{', 'seqTitles.push(item.title);', '}'] },
        { indent: 1, tokens: ['const', 'parData', '=', 'await', 'Promise.all(ids.map(id', '=>', 'fetch(`https://jsonplaceholder.typicode.com/todos/${id}`).then(r => r.json())));'] },
        { indent: 1, tokens: ['for', '(let', 'i = 0;', 'i < parData.length;', 'i++)', '{', 'parData[i] = `${i + 1}. ${parData[i].title}`;', '}'] },
        { indent: 1, tokens: ['loopOut.textContent', '=', 'JSON.stringify({ seqTitles, parData }, null, 2);'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnRunLoops.addEventListener("click",', '()', '=>', 'runAllModes().catch(e => { loopOut.textContent = e.message; }));'] },
      ],
      coachTip:
        'Utilisez for...of / for await...of quand l’ordre strict ou la limite serveur compte ; utilisez Promise.all(ids.map(...)) quand les requêtes sont indépendantes et parallélisables.',
    },
  },
  {
    id: 'ff-20-objects-grouping',
    number: 20,
    title: 'Objets Avancés : Indexation, GroupBy & Object.fromEntries',
    subtitle:
      'Transformez les tableaux d’API en dictionnaires rapides, groupez par catégorie avec reduce(), fusionnez avec Object.assign et nettoyez avec Object.fromEntries.',
    category: 'fondamentaux-async',
    topics: ['Object.fromEntries', 'Object.keys / values', 'reduce() groupBy', 'Object.assign'],
    htmlStructure: `<main class="container">
    <h1>Transformateur d’Objets API</h1>
    <button id="btnTransform">Grouper &amp; Indexer</button>
    <pre id="objOut"></pre>
</main>`,
    puzzle: {
      id: 'ffp-20',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : GroupBy, Indexation & Object.fromEntries',
      instruction: 'Reconstruisez les transformations d’objets et tableaux depuis la réponse API.',
      concepts: ['Object.fromEntries()', 'Object.entries()', 'Array.reduce()', 'Object.assign()'],
      targetSectionLabel: 'objects-transform.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnTransform', '=', 'document.querySelector("#btnTransform");'] },
        { indent: 0, tokens: ['const', 'objOut', '=', 'document.querySelector("#objOut");'] },
        { indent: 0, tokens: ['async', 'function', 'buildIndexes()', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/todos?_limit=10");'] },
        { indent: 1, tokens: ['const', 'todos', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['const', 'byId', '=', 'Object.fromEntries(todos.map(t', '=>', '[t.id, t]));'] },
        { indent: 1, tokens: ['const', 'grouped', '=', 'todos.reduce((acc, t)', '=>', '{ const k = t.completed ? "done" : "todo"; (acc[k] ??= []).push(t.title); return acc; }, {});'] },
        { indent: 1, tokens: ['const', 'counts', '=', 'Object.fromEntries(Object.entries(grouped).map(([k, arr])', '=>', '[k, arr.length]));'] },
        { indent: 1, tokens: ['const', 'summary', '=', 'Object.assign({}, counts, { totalKeys: Object.keys(byId).length });'] },
        { indent: 1, tokens: ['objOut.textContent', '=', 'JSON.stringify({ summary, grouped }, null, 2);'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnTransform.addEventListener("click",', 'buildIndexes);'] },
      ],
      coachTip:
        'Object.fromEntries(arr.map(x => [x.id, x])) transforme une recherche O(n) en accès instantané O(1) par clé !',
    },
  },
  {
    id: 'ff-21-urlsearchparams-pro',
    number: 21,
    title: 'URLSearchParams Complet (Filtres Multiples, Delete & Sync URL)',
    subtitle:
      'Construisez des URLs dynamiques propres : ignorer les filtres vides, gérer les tags multiples (.append / .getAll), supprimer un paramètre et synchroniser window.location.search.',
    category: 'fetch-http',
    topics: ['URLSearchParams.append / getAll', 'set / delete', 'URL dynamique', 'window.location.search'],
    htmlStructure: `<main class="container">
    <h1>Constructeur URLSearchParams</h1>
    <form id="filterForm">
        <input id="q" placeholder="Mot-clé...">
        <select id="sort"><option value="recent">Récent</option><option value="top">Top</option></select>
        <button type="submit">Appliquer</button>
    </form>
    <p id="builtUrl"></p>
</main>`,
    puzzle: {
      id: 'ffp-21',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : URLSearchParams Multi-Filtres',
      instruction: 'Assemblez la construction et la lecture de query params propres.',
      concepts: ['URL', 'URLSearchParams', 'append() / getAll()', 'delete()'],
      targetSectionLabel: 'url-params.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#filterForm");'] },
        { indent: 0, tokens: ['const', 'qInput', '=', 'document.querySelector("#q");'] },
        { indent: 0, tokens: ['const', 'sortEl', '=', 'document.querySelector("#sort");'] },
        { indent: 0, tokens: ['const', 'builtUrl', '=', 'document.querySelector("#builtUrl");'] },
        { indent: 0, tokens: ['function', 'buildSearchUrl(filters, tags = [])', '{'] },
        { indent: 1, tokens: ['const', 'url', '=', 'new', 'URL("https://jsonplaceholder.typicode.com/posts");'] },
        { indent: 1, tokens: ['for', '(const [k, v]', 'of', 'Object.entries(filters))', '{'] },
        { indent: 2, tokens: ['if (v !== "" && v != null)', 'url.searchParams.set(k, String(v));'] },
        { indent: 2, tokens: ['else', 'url.searchParams.delete(k);'] },
        { indent: 1, tokens: ['}'] },
        { indent: 1, tokens: ['tags.forEach(tag', '=>', 'url.searchParams.append("tag", tag));'] },
        { indent: 1, tokens: ['return', 'url;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['form.addEventListener("submit",', 'e', '=>', '{'] },
        { indent: 1, tokens: ['e.preventDefault();'] },
        { indent: 1, tokens: ['const', 'u', '=', 'buildSearchUrl({ q: qInput.value.trim(), sort: sortEl.value }, ["fetch", "js"]);'] },
        { indent: 1, tokens: ['builtUrl.textContent', '=', '`${u.toString()} · tags=${u.searchParams.getAll("tag").join(",")}`;'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'URL.searchParams.set() remplace la clé tandis que .append() permet plusieurs valeurs (?tag=fetch&tag=js) lues ensuite via .getAll("tag").',
    },
  },
  {
    id: 'ff-22-all-error-messages',
    number: 22,
    title: 'Catalogue Complet des Messages d’Erreurs HTTP & Réseau',
    subtitle:
      'Traduisez chaque code (400, 401, 403, 404, 409, 422, 429, 5xx), TimeoutError, AbortError, TypeError réseau et SyntaxError JSON en messages utilisateur précis.',
    category: 'fetch-http',
    topics: ['400/401/403/404/409/422/429/5xx', 'TimeoutError / AbortError', 'SyntaxError', 'Messages UI'],
    htmlStructure: `<main class="container">
    <h1>Routeur d’Erreurs HTTP &amp; Réseau</h1>
    <button id="btnTestErr">Tester diagnostic erreur</button>
    <p id="humanMsg" aria-live="polite"></p>
</main>`,
    puzzle: {
      id: 'ffp-22',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : Traducteur Universel d’Erreurs Fetch',
      instruction: 'Assemblez le mappeur complet de codes HTTP + exceptions JS vers des messages clairs.',
      concepts: ['HttpError', 'Status Map', 'Error Handling', 'JSON Error'],
      targetSectionLabel: 'error-messages.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnTestErr', '=', 'document.querySelector("#btnTestErr");'] },
        { indent: 0, tokens: ['const', 'humanMsg', '=', 'document.querySelector("#humanMsg");'] },
        { indent: 0, tokens: ['const', 'HTTP_MESSAGES', '=', '{', '400: "Requête invalide.",', '401: "Connexion requise.",', '403: "Accès interdit.",', '404: "Ressource introuvable.",', '409: "Conflit de version.",', '422: "Champs du formulaire invalides.",', '429: "Trop de requêtes, patientez."', '};'] },
        { indent: 0, tokens: ['function', 'formatFetchError(err)', '{'] },
        { indent: 1, tokens: ['if (err.name === "AbortError")', 'return', '"Requête annulée.";'] },
        { indent: 1, tokens: ['if (err.name === "TimeoutError")', 'return', '"Le serveur met trop de temps à répondre.";'] },
        { indent: 1, tokens: ['if (err instanceof SyntaxError)', 'return', '"Réponse serveur non-JSON invalide.";'] },
        { indent: 1, tokens: ['if (err.status)', 'return', 'HTTP_MESSAGES[err.status] ?? (err.status >= 500 ? "Erreur serveur temporaire (5xx)." : `Erreur HTTP ${err.status}`);'] },
        { indent: 1, tokens: ['return', 'navigator.onLine ? "Erreur réseau ou CORS." : "Vous êtes hors ligne.";'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnTestErr.addEventListener("click",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['try', '{', 'const r = await fetch("https://jsonplaceholder.typicode.com/posts/999999"); if (!r.ok) throw Object.assign(new Error(), { status: r.status });', '}'] },
        { indent: 1, tokens: ['catch', '(e)', '{', 'humanMsg.textContent = formatFetchError(e);', '}'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'Avoir un formatFetchError(err) unique garantit que l’utilisateur ne voit jamais "Unexpected token < in JSON" mais un vrai message d’action.',
    },
  },
  {
    id: 'ff-23-table-dom-render',
    number: 23,
    title: 'Rendu DOM Avancé : Table, DocumentFragment & Délégation',
    subtitle:
      'Construisez un tableau HTML performant via DocumentFragment, tri de colonnes dynamique, surbrillance de ligne active et suppression déléguée XSS-safe.',
    category: 'fondamentaux-async',
    topics: ['DocumentFragment', 'Table <tr>/<td>', 'Event Delegation', 'classList.toggle'],
    htmlStructure: `<main class="container">
    <h1>Tableau DOM Performant</h1>
    <table><thead><tr><th>Titre</th><th>Action</th></tr></thead><tbody id="tbody"></tbody></table>
</main>`,
    puzzle: {
      id: 'ffp-23',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Rendu DocumentFragment & Délégation',
      instruction: 'Assemblez le rendu en lot par DocumentFragment et la délégation sur <tbody>.',
      concepts: ['DocumentFragment', 'createElement()', 'textContent', 'closest()'],
      targetSectionLabel: 'table-render.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'tbody', '=', 'document.querySelector("#tbody");'] },
        { indent: 0, tokens: ['let', 'rows', '=', '[];'] },
        { indent: 0, tokens: ['function', 'renderTable(items)', '{'] },
        { indent: 1, tokens: ['const', 'frag', '=', 'document.createDocumentFragment();'] },
        { indent: 1, tokens: ['for', '(const item', 'of', 'items)', '{'] },
        { indent: 2, tokens: ['const', 'tr', '=', 'document.createElement("tr");', 'tr.dataset.id = String(item.id);'] },
        { indent: 2, tokens: ['const', 'td1', '=', 'document.createElement("td");', 'td1.textContent = item.title;'] },
        { indent: 2, tokens: ['const', 'td2', '=', 'document.createElement("td");', 'const btn = document.createElement("button"); btn.textContent = "Retirer"; btn.dataset.action = "del"; td2.append(btn);'] },
        { indent: 2, tokens: ['tr.append(td1, td2);', 'frag.append(tr);'] },
        { indent: 1, tokens: ['}'] },
        { indent: 1, tokens: ['tbody.replaceChildren(frag);'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['tbody.addEventListener("click",', 'e', '=>', '{'] },
        { indent: 1, tokens: ['const', 'btn', '=', 'e.target.closest(\'[data-action="del"]\');', 'if (!btn) return;'] },
        { indent: 1, tokens: ['const', 'id', '=', 'Number(btn.closest("tr").dataset.id);'] },
        { indent: 1, tokens: ['rows = rows.filter(r => r.id !== id);', 'renderTable(rows);'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['fetch("https://jsonplaceholder.typicode.com/todos?_limit=5").then(r => r.json()).then(d => { rows = d; renderTable(rows); });'] },
      ],
      coachTip:
        'DocumentFragment regroupe toutes les insertions en mémoire avant un seul reflow DOM final via tbody.replaceChildren(frag).',
    },
  },
  {
    id: 'ff-24-jwt-full-lifecycle',
    number: 24,
    title: 'Cycle Complet JWT (Login, Décodage Exp, Refresh Dédupliqué, Logout)',
    subtitle:
      'Maîtrisez 100% du cycle JWT : login POST, décodage payload base64url (exp), refresh proactif/401 dédupliqué pour requêtes parallèles et logout.',
    category: 'binaire-securite-tests',
    topics: ['JWT Base64URL Decode', 'Expiration exp', 'Refresh Dédupliqué', 'Logout'],
    htmlStructure: `<main class="container">
    <h1>Cycle Complet JWT</h1>
    <button id="btnProfile">Appeler /api/me</button>
    <button id="btnLogout">Déconnexion</button>
    <p id="jwtState"></p>
</main>`,
    puzzle: {
      id: 'ffp-24',
      type: 'puzzle',
      xp: 95,
      title: 'Script complet : Cycle de vie complet JWT',
      instruction: 'Reconstruisez décodage JWT, vérification exp, refresh dédupliqué et logout.',
      concepts: ['JWT Decode', 'Refresh Deduplication', '401 vs 403', 'credentials: include'],
      targetSectionLabel: 'jwt-lifecycle.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'jwtState', '=', 'document.querySelector("#jwtState");'] },
        { indent: 0, tokens: ['let', 'accessToken', '=', 'null;', 'let', 'refreshPromise', '=', 'null;'] },
        { indent: 0, tokens: ['function', 'isExpired(token)', '{'] },
        { indent: 1, tokens: ['if (!token)', 'return', 'true;'] },
        { indent: 1, tokens: ['const', 'payload', '=', 'JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));'] },
        { indent: 1, tokens: ['return', 'Date.now() >= payload.exp * 1000 - 10_000;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'refreshOnce()', '{'] },
        { indent: 1, tokens: ['if (!refreshPromise)', '{'] },
        { indent: 2, tokens: ['refreshPromise = fetch("/api/auth/refresh", { method: "POST", credentials: "include" }).then(async r => { if (!r.ok) throw new Error("Session expirée"); const d = await r.json(); accessToken = d.accessToken; return accessToken; }).finally(() => { refreshPromise = null; });'] },
        { indent: 1, tokens: ['}'] },
        { indent: 1, tokens: ['return', 'refreshPromise;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'secureFetch(url, opts = {}, retried = false)', '{'] },
        { indent: 1, tokens: ['if (isExpired(accessToken))', 'await', 'refreshOnce();'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, { ...opts, credentials: "include", headers: { ...opts.headers, Authorization: `Bearer ${accessToken}` } });'] },
        { indent: 1, tokens: ['if (res.status === 401 && !retried)', '{', 'await refreshOnce();', 'return secureFetch(url, opts, true);', '}'] },
        { indent: 1, tokens: ['if (res.status === 403 || !res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['return', 'res.json();'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['document.querySelector("#btnLogout").addEventListener("click",', 'async', '()', '=>', '{ accessToken = null; await fetch("/api/auth/logout", { method: "POST", credentials: "include" }); jwtState.textContent = "Déconnecté"; });'] },
      ],
      coachTip:
        'Décoder exp avec une marge de 10s (refresh proactif) + dédupliquer refreshOnce() élimine presque tous les 401 visibles par l’utilisateur.',
    },
  },
];
