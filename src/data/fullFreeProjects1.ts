import { FullFreeProject } from '../types/training';

export const FULL_FREE_PROJECTS_1: FullFreeProject[] = [
  {
    id: 'ff-01-js-arrays',
    number: 1,
    title: 'Fondamentaux JS & Tableaux Immutables',
    subtitle:
      'Reconstruisez le script complet d’un coup : const/let, destructuring, spread, rest, ?., ??, structuredClone, filter, map, reduce, sort, slice, some, every et Object.entries.',
    category: 'fondamentaux-async',
    topics: [
      'const/let',
      'Destructuring & Rest',
      '?. & ??',
      'structuredClone',
      'filter/map/reduce/sort',
      'Object.entries',
    ],
    htmlStructure: `<main class="container">
    <h1>Analyste Tableau JS</h1>
    <button id="btnRun">Analyser le roster</button>
    <p id="summary"></p>
    <ul id="list"></ul>
</main>`,
    puzzle: {
      id: 'ffp-01',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Fondamentaux JS & Tableaux',
      instruction:
        'Assemblez tout le programme librement (tous les blocs du fichier sont mélangés ensemble).',
      concepts: ['ES6+', 'Tableaux Immutables', 'Object.entries()', 'structuredClone()'],
      targetSectionLabel: 'app.js (projet complet sans étapes)',
      lines: [
        { indent: 0, tokens: ['const', 'btn', '=', 'document.querySelector("#btnRun");'] },
        { indent: 0, tokens: ['const', 'summary', '=', 'document.querySelector("#summary");'] },
        { indent: 0, tokens: ['const', 'list', '=', 'document.querySelector("#list");'] },
        { indent: 0, tokens: ['function', 'analyzeRoster(raw,', '{ minScore = 50 } = {},', '...tags)', '{'] },
        { indent: 1, tokens: ['const', 'clone', '=', 'structuredClone(raw);'] },
        { indent: 1, tokens: ['const', 'valid', '=', 'clone.filter(u', '=>', '(u.score ?? 0) >= minScore);'] },
        { indent: 1, tokens: ['const', 'sorted', '=', 'valid.slice().sort((a, b)', '=>', 'b.score - a.score);'] },
        { indent: 1, tokens: ['const', 'total', '=', 'sorted.reduce((acc, u)', '=>', 'acc + u.score, 0);'] },
        { indent: 1, tokens: ['const', 'hasPro', '=', 'sorted.some(u', '=>', 'u.pro === true);'] },
        { indent: 1, tokens: ['const', 'allNamed', '=', 'sorted.every(u', '=>', 'Boolean(u?.name));'] },
        { indent: 1, tokens: ['const', 'meta', '=', 'Object.entries({ total, hasPro, allNamed, tags });'] },
        { indent: 1, tokens: ['return', '{', 'sorted,', 'meta', '};'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btn.addEventListener("click",', '()', '=>', '{'] },
        { indent: 1, tokens: ['const', '{ sorted, meta }', '=', 'analyzeRoster([{ name: "Ali", score: 85, pro: true }], { minScore: 60 }, "boxe");'] },
        { indent: 1, tokens: ['summary.textContent', '=', 'meta.map(([k, v]) => `${k}: ${v}`).join(" · ");'] },
        { indent: 1, tokens: ['list.replaceChildren(...sorted.map(u', '=>', '{ const li = document.createElement("li"); li.textContent = u.name; return li; }));'] },
        { indent: 0, tokens: ['});'] },
      ],
      distractors: ['var', 'raw.sort('],
      coachTip:
        'Ce script complet condense destructuring, rest/spread, nullish ??, structuredClone, filter/slice/sort/reduce/some/every et Object.entries sans muter les données sources.',
    },
  },
  {
    id: 'ff-02-event-loop',
    number: 2,
    title: 'Event Loop, Microtasks & Agrégateurs Promises',
    subtitle:
      'Synchrones vs asynchrones, setTimeout (Task Queue), Promise.resolve (Microtask Queue), async/await, Promise.all, Promise.allSettled, Promise.race et Promise.any.',
    category: 'fondamentaux-async',
    topics: [
      'Event Loop',
      'Task vs Microtask Queue',
      'setTimeout / clearTimeout',
      'Promise.all / allSettled',
      'Promise.race / any',
    ],
    htmlStructure: `<main class="container">
    <h1>Moniteur Event Loop &amp; Promises</h1>
    <button id="btnLoop">Tester ordre &amp; Promises</button>
    <p id="winner"></p>
    <ul id="trace"></ul>
</main>`,
    puzzle: {
      id: 'ffp-02',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : Event Loop & Combinateurs Promise',
      instruction: 'Reconstruisez tout le script Event Loop + Promise.allSettled/race/any.',
      concepts: ['Event Loop', 'Microtasks', 'Promise.allSettled', 'Promise.race / any'],
      targetSectionLabel: 'event-loop.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnLoop', '=', 'document.querySelector("#btnLoop");'] },
        { indent: 0, tokens: ['const', 'winner', '=', 'document.querySelector("#winner");'] },
        { indent: 0, tokens: ['const', 'trace', '=', 'document.querySelector("#trace");'] },
        { indent: 0, tokens: ['function', 'logStep(label)', '{', 'const li = document.createElement("li"); li.textContent = label; trace.append(li);', '}'] },
        { indent: 0, tokens: ['async', 'function', 'runLab()', '{'] },
        { indent: 1, tokens: ['trace.replaceChildren();', 'logStep("1. Sync (Call Stack)");'] },
        { indent: 1, tokens: ['const', 'tId', '=', 'setTimeout(()', '=>', 'logStep("4. Macrotask (Task Queue)"), 0);'] },
        { indent: 1, tokens: ['Promise.resolve().then(()', '=>', 'logStep("2. Microtask Promise"));'] },
        { indent: 1, tokens: ['try', '{'] },
        { indent: 2, tokens: ['const', 'settled', '=', 'await', 'Promise.allSettled([fetch("https://jsonplaceholder.typicode.com/todos/1"), Promise.reject("KO")]);'] },
        { indent: 2, tokens: ['const', 'firstOk', '=', 'await', 'Promise.any([Promise.reject("err"), Promise.resolve("Mirror-B")]);'] },
        { indent: 2, tokens: ['const', 'fastest', '=', 'await', 'Promise.race([Promise.resolve("Fast"), new Promise(r => setTimeout(r, 100))]);'] },
        { indent: 2, tokens: ['winner.textContent', '=', '`allSettled: ${settled.length} · any: ${firstOk} · race: ${fastest}`;'] },
        { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'clearTimeout(tId);', 'winner.textContent = err.message;', '}'] },
        { indent: 1, tokens: ['finally', '{', 'logStep("3. Finally async terminé");', '}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnLoop.addEventListener("click",', 'runLab);'] },
      ],
      distractors: ['Promise.all(['],
      coachTip:
        'Les Microtasks (Promise.then / await) vident toujours la file AVANT la prochaine Macrotask (setTimeout). Promise.allSettled garde tous les résultats même si l’un échoue.',
    },
  },
  {
    id: 'ff-03-request-response-url',
    number: 3,
    title: 'Request, Response, Headers & URLSearchParams',
    subtitle:
      'Construisez une requête propre avec new URL(), URLSearchParams, new Headers(), new Request(), et inspectez ok, status, statusText, headers, redirected, url, text() et json().',
    category: 'fetch-http',
    topics: [
      'URL & URLSearchParams',
      'new Headers()',
      'new Request()',
      'Response.ok / status / redirected / url',
      'Response.text() / json()',
    ],
    htmlStructure: `<main class="container">
    <h1>Inspecteur URL &amp; Request/Response</h1>
    <input id="q" placeholder="Mot-clé...">
    <button id="btnSend">Inspecter</button>
    <p id="meta"></p>
    <pre id="out"></pre>
</main>`,
    puzzle: {
      id: 'ffp-03',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : URL, Request, Headers & Response',
      instruction: 'Assemblez tout le module d’inspection Request/Response.',
      concepts: ['URL', 'URLSearchParams', 'Request', 'Response'],
      targetSectionLabel: 'inspector.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'qInput', '=', 'document.querySelector("#q");'] },
        { indent: 0, tokens: ['const', 'btnSend', '=', 'document.querySelector("#btnSend");'] },
        { indent: 0, tokens: ['const', 'meta', '=', 'document.querySelector("#meta");'] },
        { indent: 0, tokens: ['const', 'out', '=', 'document.querySelector("#out");'] },
        { indent: 0, tokens: ['async', 'function', 'inspectRequest()', '{'] },
        { indent: 1, tokens: ['const', 'url', '=', 'new', 'URL("https://jsonplaceholder.typicode.com/posts");'] },
        { indent: 1, tokens: ['url.search', '=', 'new', 'URLSearchParams({ userId: "1", q: qInput.value.trim() }).toString();'] },
        { indent: 1, tokens: ['const', 'headers', '=', 'new', 'Headers({ Accept: "application/json" });'] },
        { indent: 1, tokens: ['const', 'req', '=', 'new', 'Request(url, { method: "GET", headers });'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(req);'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status} ${res.statusText}`);'] },
        { indent: 1, tokens: ['meta.textContent', '=', '`${res.status} · redirected=${res.redirected} · ${res.url} · ${res.headers.get("content-type")}`;'] },
        { indent: 1, tokens: ['const', 'rawText', '=', 'await', 'res.text();'] },
        { indent: 1, tokens: ['out.textContent', '=', 'JSON.stringify(JSON.parse(rawText), null, 2);'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnSend.addEventListener("click",', '()', '=>', 'inspectRequest().catch(e => { meta.textContent = e.message; }));'] },
      ],
      coachTip:
        'Passer un objet URL + URLSearchParams garantit l’encodage automatique des caractères spéciaux sans concaténation fragile.',
    },
  },
  {
    id: 'ff-04-http-methods',
    number: 4,
    title: 'Toutes les Méthodes HTTP (GET, POST, PUT, PATCH, DELETE)',
    subtitle:
      'Maîtrisez les 5 verbes REST dans un seul fichier : GET, POST (201), PUT (remplacement), PATCH (partiel) et DELETE (gestion 204 No Content).',
    category: 'fetch-http',
    topics: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', '204 No Content', 'JSON.stringify()'],
    htmlStructure: `<main class="container">
    <h1>Console CRUD REST</h1>
    <button data-method="GET">GET</button>
    <button data-method="POST">POST</button>
    <button data-method="PUT">PUT</button>
    <button data-method="PATCH">PATCH</button>
    <button data-method="DELETE">DELETE</button>
    <pre id="result"></pre>
</main>`,
    puzzle: {
      id: 'ffp-04',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : CRUD REST (5 méthodes HTTP)',
      instruction: 'Reconstruisez le client REST complet gérant GET/POST/PUT/PATCH/DELETE et 204.',
      concepts: ['GET/POST/PUT/PATCH/DELETE', '204 No Content', 'Event Delegation'],
      targetSectionLabel: 'crud-rest.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'result', '=', 'document.querySelector("#result");'] },
        { indent: 0, tokens: ['const', 'BASE', '=', '"https://jsonplaceholder.typicode.com/posts";'] },
        { indent: 0, tokens: ['async', 'function', 'sendRest(method)', '{'] },
        { indent: 1, tokens: ['const', 'url', '=', 'method === "GET" || method === "POST" ? BASE : `${BASE}/1`;'] },
        { indent: 1, tokens: ['const', 'hasBody', '=', '["POST", "PUT", "PATCH"].includes(method);'] },
        { indent: 1, tokens: ['const', 'body', '=', 'method === "PATCH" ? { title: "Maj partielle" } : { id: 1, title: "Titre complet", userId: 1 };'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, {'] },
        { indent: 2, tokens: ['method,', 'headers:', '{ Accept: "application/json", "Content-Type": "application/json" },'] },
        { indent: 2, tokens: ['body:', 'hasBody ? JSON.stringify(body) : undefined'] },
        { indent: 1, tokens: ['});'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', 'data', '=', 'res.status === 204 ? { deleted: true } : await res.json();'] },
        { indent: 1, tokens: ['result.textContent', '=', 'JSON.stringify({ method, status: res.status, data }, null, 2);'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['document.addEventListener("click",', 'e', '=>', '{'] },
        { indent: 1, tokens: ['const', 'btn', '=', 'e.target.closest("[data-method]");'] },
        { indent: 1, tokens: ['if (btn)', 'sendRest(btn.dataset.method).catch(err => { result.textContent = err.message; });'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'GET/DELETE n’envoient pas de body ; PATCH modifie un sous-ensemble de champs ; PUT remplace la ressource entière ; DELETE renvoie souvent 204 sans corps JSON.',
    },
  },
  {
    id: 'ff-05-error-handling',
    number: 5,
    title: 'Gestion d’Erreurs Réseau, HTTP 4xx/5xx & JSON',
    subtitle:
      'Distinguer panne réseau, HttpError personnalisée (4xx vs 5xx), vérification Content-Type avant res.json() et validation de schéma.',
    category: 'fetch-http',
    topics: ['Custom HttpError', 'Network vs HTTP Errors', '4xx / 5xx', 'Content-Type guard', 'Data Validation'],
    htmlStructure: `<main class="container">
    <h1>Bouclier Erreurs Fetch</h1>
    <input id="endpoint" value="https://jsonplaceholder.typicode.com/posts/1">
    <button id="btnFetch">Tester requête</button>
    <p id="errBanner" aria-live="polite"></p>
</main>`,
    puzzle: {
      id: 'ffp-05',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : HttpError & Validation Réponse',
      instruction: 'Assemblez la classe HttpError et le pipeline try/catch/finally complet.',
      concepts: ['Custom Error', 'Response.ok', 'JSON Error Handling', '4xx / 5xx'],
      targetSectionLabel: 'error-shield.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'endpoint', '=', 'document.querySelector("#endpoint");'] },
        { indent: 0, tokens: ['const', 'btnFetch', '=', 'document.querySelector("#btnFetch");'] },
        { indent: 0, tokens: ['const', 'errBanner', '=', 'document.querySelector("#errBanner");'] },
        { indent: 0, tokens: ['class', 'HttpError', 'extends', 'Error', '{'] },
        { indent: 1, tokens: ['constructor(status, message) {', 'super(message);', 'this.name = "HttpError";', 'this.status = status;', '}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'safeFetch(url)', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url);'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'HttpError(res.status, `Serveur ${res.status} (${res.status >= 500 ? "5xx" : "4xx"})`);'] },
        { indent: 1, tokens: ['const', 'ct', '=', 'res.headers.get("content-type")', '??', '"";'] },
        { indent: 1, tokens: ['if (!ct.includes("application/json"))', 'throw', 'new', 'TypeError("JSON attendu");'] },
        { indent: 1, tokens: ['const', 'data', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['if (!data || typeof data !== "object")', 'throw', 'new', 'Error("Payload invalide");'] },
        { indent: 1, tokens: ['return', 'data;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnFetch.addEventListener("click",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['btnFetch.disabled = true;'] },
        { indent: 1, tokens: ['try', '{', 'const d = await safeFetch(endpoint.value); errBanner.textContent = `OK: #${d.id}`;', '}'] },
        { indent: 1, tokens: ['catch', '(e)', '{', 'errBanner.textContent = e instanceof HttpError ? `[HTTP ${e.status}] ${e.message}` : `Réseau/JSON: ${e.message}`;', '}'] },
        { indent: 1, tokens: ['finally', '{', 'btnFetch.disabled = false;', '}'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'Un try/catch/finally bien structuré sépare les pannes réseau (TypeError), les erreurs HTTP (HttpError 4xx/5xx) et les réponses non-JSON tout en réactivant le bouton dans finally.',
    },
  },
  {
    id: 'ff-06-abort-signals',
    number: 6,
    title: 'AbortController, AbortSignal.timeout & AbortSignal.any',
    subtitle:
      'Combinez annulation manuelle, remplacement automatique d’une requête concurrente, timeout natif et distinction AbortError vs TimeoutError.',
    category: 'controle-optimisation',
    topics: ['AbortController', 'AbortSignal.timeout()', 'AbortSignal.any()', 'AbortError vs TimeoutError'],
    htmlStructure: `<main class="container">
    <h1>Contrôle &amp; Annulation Signaux</h1>
    <button id="btnGo">Charger (timeout 3s)</button>
    <button id="btnCancel">Annuler manuellement</button>
    <p id="status"></p>
</main>`,
    puzzle: {
      id: 'ffp-06',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : AbortController + timeout + any',
      instruction: 'Reconstruisez toute la logique de contrôle d’annulation et timeout.',
      concepts: ['AbortController', 'AbortSignal.timeout()', 'AbortSignal.any()'],
      targetSectionLabel: 'abort-control.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnGo', '=', 'document.querySelector("#btnGo");'] },
        { indent: 0, tokens: ['const', 'btnCancel', '=', 'document.querySelector("#btnCancel");'] },
        { indent: 0, tokens: ['const', 'status', '=', 'document.querySelector("#status");'] },
        { indent: 0, tokens: ['let', 'activeCtrl', '=', 'null;'] },
        { indent: 0, tokens: ['async', 'function', 'loadWithSignals()', '{'] },
        { indent: 1, tokens: ['activeCtrl?.abort();'] },
        { indent: 1, tokens: ['activeCtrl', '=', 'new', 'AbortController();'] },
        { indent: 1, tokens: ['const', 'signal', '=', 'AbortSignal.any([activeCtrl.signal, AbortSignal.timeout(3000)]);'] },
        { indent: 1, tokens: ['status.textContent = "Requête en cours...";'] },
        { indent: 1, tokens: ['try', '{'] },
        { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1", { signal });'] },
        { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 2, tokens: ['const', 'item', '=', 'await', 'res.json();'] },
        { indent: 2, tokens: ['status.textContent = `Reçu: ${item.title}`;'] },
        { indent: 1, tokens: ['}', 'catch', '(err)', '{'] },
        { indent: 2, tokens: ['if (err.name === "TimeoutError")', 'status.textContent = "Délai dépassé (3s)";'] },
        { indent: 2, tokens: ['else if (err.name === "AbortError")', 'status.textContent = "Annulé par l’utilisateur";'] },
        { indent: 2, tokens: ['else', 'status.textContent = err.message;'] },
        { indent: 1, tokens: ['}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnGo.addEventListener("click",', 'loadWithSignals);'] },
        { indent: 0, tokens: ['btnCancel.addEventListener("click",', '()', '=>', 'activeCtrl?.abort());'] },
      ],
      coachTip:
        'AbortSignal.any([manuel, timeout]) déclenche soit AbortError si vous cliquez Annuler, soit TimeoutError si le serveur met plus de 3 secondes.',
    },
  },
  {
    id: 'ff-07-debounce-search',
    number: 7,
    title: 'Debounce + AbortController (Recherche Optimisée)',
    subtitle:
      'Évitez les rafales réseau et les race conditions : temporisez 300 ms via clearTimeout, annulez l’appel précédent et rendez sans XSS.',
    category: 'controle-optimisation',
    topics: ['Debounce', 'setTimeout / clearTimeout', 'Abort with Debounce', 'XSS-safe DOM'],
    htmlStructure: `<main class="container">
    <h1>Recherche Live Optimisée</h1>
    <input type="search" id="search" placeholder="Chercher un produit...">
    <p id="info"></p>
    <ul id="results"></ul>
</main>`,
    puzzle: {
      id: 'ffp-07',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Debounce + Abort Search',
      instruction: 'Assemblez le champ de recherche debouncé et annulable de bout en bout.',
      concepts: ['Debounce', 'AbortController', 'URLSearchParams', 'replaceChildren()'],
      targetSectionLabel: 'search-debounce.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'search', '=', 'document.querySelector("#search");'] },
        { indent: 0, tokens: ['const', 'info', '=', 'document.querySelector("#info");'] },
        { indent: 0, tokens: ['const', 'results', '=', 'document.querySelector("#results");'] },
        { indent: 0, tokens: ['let', 'timer', '=', 'null;', 'let', 'ctrl', '=', 'null;'] },
        { indent: 0, tokens: ['async', 'function', 'runSearch(q)', '{'] },
        { indent: 1, tokens: ['ctrl?.abort();', 'ctrl', '=', 'new', 'AbortController();'] },
        { indent: 1, tokens: ['if (!q)', '{', 'results.replaceChildren();', 'return;', '}'] },
        { indent: 1, tokens: ['try', '{'] },
        { indent: 2, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({ q, limit: "6" });'] },
        { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://dummyjson.com/products/search?${qs}`, { signal: ctrl.signal });'] },
        { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 2, tokens: ['const', '{ products }', '=', 'await', 'res.json();'] },
        { indent: 2, tokens: ['results.replaceChildren(...products.map(p', '=>', '{ const li = document.createElement("li"); li.textContent = p.title; return li; }));'] },
        { indent: 2, tokens: ['info.textContent = `${products.length} résultat(s)`;'] },
        { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name !== "AbortError") info.textContent = e.message;', '}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['search.addEventListener("input",', 'e', '=>', '{', 'clearTimeout(timer);', 'const v = e.target.value.trim();', 'timer = setTimeout(() => runSearch(v), 300);', '});'] },
      ],
      coachTip:
        'Debounce économise les requêtes avant l’envoi ; AbortController garantit qu’une vieille réponse lente n’écrase jamais une recherche plus récente.',
    },
  },
  {
    id: 'ff-08-throttle-pagination',
    number: 8,
    title: 'Throttle, Pagination & Infinite Scroll',
    subtitle:
      'Limitez les événements scroll avec throttle(), bloquez les doublons avec isLoading et paginez proprement via page & limit.',
    category: 'controle-optimisation',
    topics: ['Throttle', 'Pagination', 'Infinite Scroll', 'Lazy Loading', 'isLoading Lock'],
    htmlStructure: `<main class="container">
    <h1>Flux Paginé &amp; Infinite Scroll</h1>
    <ul id="feed"></ul>
    <button id="btnMore">Charger page suivante</button>
    <p id="pagerState"></p>
</main>`,
    puzzle: {
      id: 'ffp-08',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Throttle + Pagination + Verrou',
      instruction: 'Assemblez le throttle, la pagination et la garde isLoading.',
      concepts: ['Throttle', 'Pagination', 'Infinite Scroll', 'finally'],
      targetSectionLabel: 'feed-scroll.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'feed', '=', 'document.querySelector("#feed");'] },
        { indent: 0, tokens: ['const', 'btnMore', '=', 'document.querySelector("#btnMore");'] },
        { indent: 0, tokens: ['const', 'pagerState', '=', 'document.querySelector("#pagerState");'] },
        { indent: 0, tokens: ['let', 'page', '=', '1;', 'let', 'isLoading', '=', 'false;', 'let', 'hasMore', '=', 'true;'] },
        { indent: 0, tokens: ['function', 'throttle(fn, limit = 250)', '{', 'let wait = false;'] },
        { indent: 1, tokens: ['return', '(...args)', '=>', '{', 'if (wait) return; fn(...args); wait = true; setTimeout(() => { wait = false; }, limit);', '};'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'loadNextPage()', '{'] },
        { indent: 1, tokens: ['if (isLoading || !hasMore)', 'return;', 'isLoading = true;'] },
        { indent: 1, tokens: ['try', '{'] },
        { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=5`);'] },
        { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 2, tokens: ['const', 'rows', '=', 'await', 'res.json();'] },
        { indent: 2, tokens: ['if (rows.length < 5)', 'hasMore = false;'] },
        { indent: 2, tokens: ['rows.forEach(r', '=>', '{ const li = document.createElement("li"); li.textContent = `#${r.id} ${r.title}`; feed.append(li); });'] },
        { indent: 2, tokens: ['pagerState.textContent = `Page ${page++} chargée`;'] },
        { indent: 1, tokens: ['}', 'finally', '{', 'isLoading = false;', '}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnMore.addEventListener("click",', 'loadNextPage);'] },
        { indent: 0, tokens: ['window.addEventListener("scroll",', 'throttle(() => { if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 150) loadNextPage(); }, 250));'] },
      ],
      coachTip:
        'isLoading + finally empêchent tout double appel concurrent, et throttle limite la fréquence d’évaluation du scroll.',
    },
  },
];
