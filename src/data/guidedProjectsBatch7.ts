import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_7: GuidedFullProject[] = [
  {
    id: 'guided-rate-limit-429',
    number: 36,
    title: 'Gestionnaire 429 Too Many Requests (Header Retry-After)',
    subtitle:
      'Respecter strictement le délai serveur Retry-After (secondes ou date HTTP) avec compteur à rebours UI et annulation possible.',
    category: 'resilience-cache',
    apiLabel: '429 Retry-After · Countdown UI · AbortController',
    htmlStructure: `<main class="container">
    <h1>Client Respectueux Quota 429</h1>
    <button id="btnQuota">Appeler API limitée</button>
    <p id="quotaMsg"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Calculateur Retry-After',
        analysisNote: 'Parsez l’en-tête Retry-After (nombre de secondes ou timestamp HTTP Date) en millisecondes.',
        puzzle: {
          id: 'gp36-s1',
          type: 'puzzle',
          xp: 45,
          title: '1. DOM & Parseur Retry-After',
          instruction: 'Capturez le DOM et écrivez parseRetryAfter(headerVal).',
          concepts: ['Response.headers', 'Date.parse()', 'Number()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnQuota', '=', 'document.querySelector("#btnQuota");'] },
            { indent: 0, tokens: ['const', 'quotaMsg', '=', 'document.querySelector("#quotaMsg");'] },
            { indent: 0, tokens: ['function', 'parseRetryAfter(val)', '{'] },
            { indent: 1, tokens: ['if (!val)', 'return', '2000;'] },
            { indent: 1, tokens: ['const', 'secs', '=', 'Number(val);'] },
            { indent: 1, tokens: ['if (!Number.isNaN(secs))', 'return', 'Math.max(0, secs * 1000);'] },
            { indent: 1, tokens: ['const', 'ts', '=', 'Date.parse(val);'] },
            { indent: 1, tokens: ['return', 'Number.isNaN(ts) ? 2000 : Math.max(0, ts - Date.now());'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'RFC 9110 autorise Retry-After en entier (secondes) ou en date HTTP RFC 1123.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Boucle Fetch 429 avec attente respectueuse',
        analysisNote: 'Si status === 429, affichez l’attente dans #quotaMsg, patientez puis retentez une fois.',
        puzzle: {
          id: 'gp36-s2',
          type: 'puzzle',
          xp: 50,
          title: '2. Retry sur 429 + Désactivation bouton',
          instruction: 'Assemblez callWithQuota() avec try/finally.',
          concepts: ['429', 'Retry-After', 'finally'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'callWithQuota(url)', '{'] },
            { indent: 1, tokens: ['btnQuota.disabled = true;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['let', 'res', '=', 'await', 'fetch(url, { signal: AbortSignal.timeout(4000) });'] },
            { indent: 2, tokens: ['if (res.status === 429)', '{', 'const ms = parseRetryAfter(res.headers.get("Retry-After")); quotaMsg.textContent = `Quota atteint, attente ${Math.ceil(ms / 1000)}s...`; await new Promise(r => setTimeout(r, ms)); res = await fetch(url);', '}'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['quotaMsg.textContent', '=', '`Succès (${res.status})`;'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'quotaMsg.textContent = e.message;', '}'] },
            { indent: 1, tokens: ['finally', '{', 'btnQuota.disabled = false;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnQuota.addEventListener("click",', '()', '=>', 'callWithQuota("https://jsonplaceholder.typicode.com/todos/1"));'] },
          ],
          coachTip: 'Désactiver le bouton pendant l’attente empêche l’utilisateur d’aggraver le rate-limit.',
        },
      },
    ],
  },
  {
    id: 'guided-debounce-typeahead-cache',
    number: 37,
    title: 'Recherche Typeahead (Debounce + Abort + Cache LRU Map)',
    subtitle:
      'Combiner les 3 armes de la recherche instantanée : Cache Map par requête, Debounce 250ms et AbortController sur frappe.',
    category: 'recherche-abort',
    apiLabel: 'Cache Map · Debounce · AbortController · Highlight XSS-safe',
    htmlStructure: `<main class="container">
    <h1>Typeahead Ultra-Rapide</h1>
    <input type="search" id="q" placeholder="Rechercher produit...">
    <p id="sourceInfo"></p>
    <ul id="hits"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM, Cache & Contrôleurs',
        analysisNote: 'Initialisez le DOM, une Map cache limitée à 30 entrées, timer et ctrl.',
        puzzle: {
          id: 'gp37-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Cache Map',
          instruction: 'Déclarez les sélecteurs et les variables de contrôle.',
          concepts: ['querySelector()', 'Map', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'qInput', '=', 'document.querySelector("#q");'] },
            { indent: 0, tokens: ['const', 'sourceInfo', '=', 'document.querySelector("#sourceInfo");'] },
            { indent: 0, tokens: ['const', 'hits', '=', 'document.querySelector("#hits");'] },
            { indent: 0, tokens: ['const', 'cache', '=', 'new', 'Map();', 'let', 'timer', '=', 'null;', 'let', 'ctrl', '=', 'null;'] },
          ],
          coachTip: 'Associer cache Map + Debounce réduit les appels réseau de plus de 80 %.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Recherche Cache-First puis Fetch annulable',
        analysisNote: 'Nettoyez la saisie, consultez cache.has(q), sinon lancez Fetch avec AbortController et bornez la taille du cache.',
        puzzle: {
          id: 'gp37-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Lookup Cache + Debounce + Abort',
          instruction: 'Assemblez searchProducts(q) et le listener input.',
          concepts: ['Cache Map', 'Debounce', 'AbortController', 'URLSearchParams'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'searchProducts(q)', '{'] },
            { indent: 1, tokens: ['if (!q)', '{', 'hits.replaceChildren(); sourceInfo.textContent = ""; return;', '}'] },
            { indent: 1, tokens: ['if (cache.has(q))', '{', 'sourceInfo.textContent = "Depuis cache"; renderHits(cache.get(q)); return;', '}'] },
            { indent: 1, tokens: ['ctrl?.abort();', 'ctrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://dummyjson.com/products/search?${new URLSearchParams({ q, limit: "5" })}`, { signal: ctrl.signal });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', '{ products }', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['if (cache.size >= 30)', 'cache.delete(cache.keys().next().value);'] },
            { indent: 2, tokens: ['cache.set(q, products);', 'sourceInfo.textContent = "Depuis API";', 'renderHits(products);'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name !== "AbortError") sourceInfo.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['function', 'renderHits(list)', '{', 'hits.replaceChildren(...list.map(p => { const li = document.createElement("li"); li.textContent = p.title; return li; }));', '}'] },
            { indent: 0, tokens: ['qInput.addEventListener("input",', 'e', '=>', '{ clearTimeout(timer); const v = e.target.value.trim().toLowerCase(); timer = setTimeout(() => searchProducts(v), 250); });'] },
          ],
          coachTip: 'cache.keys().next().value supprime la plus vieille clé quand le cache atteint 30 termes.',
        },
      },
    ],
  },
  {
    id: 'guided-csrf-double-submit',
    number: 38,
    title: 'Client CSRF Double-Submit & Same-Origin Sécurisé',
    subtitle:
      'Lire le jeton CSRF depuis une balise meta, l’injecter dans X-CSRF-Token sur toute mutation POST/PATCH/DELETE avec credentials: "same-origin".',
    category: 'securite-pro',
    apiLabel: 'CSRF · X-CSRF-Token · credentials: same-origin · Mutation Wrapper',
    htmlStructure: `<main class="container">
    <meta name="csrf-token" content="demo-csrf-9f8a">
    <h1>Profil Sécurisé CSRF</h1>
    <form id="profileForm">
        <input id="bio" placeholder="Nouvelle bio..." required>
        <button type="submit">Mettre à jour</button>
    </form>
    <p id="csrfMsg"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Lecture Token CSRF',
        analysisNote: 'Lisez le jeton CSRF depuis la balise <meta name="csrf-token">.',
        puzzle: {
          id: 'gp38-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Extraction CSRF',
          instruction: 'Capturez le formulaire, les champs et le jeton CSRF.',
          concepts: ['querySelector()', 'getAttribute()', '??'],
          lines: [
            { indent: 0, tokens: ['const', 'profileForm', '=', 'document.querySelector("#profileForm");'] },
            { indent: 0, tokens: ['const', 'bioInput', '=', 'document.querySelector("#bio");'] },
            { indent: 0, tokens: ['const', 'csrfMsg', '=', 'document.querySelector("#csrfMsg");'] },
            { indent: 0, tokens: ['const', 'getCsrf', '=', '()', '=>', 'document.querySelector(\'meta[name="csrf-token"]\')?.getAttribute("content") ?? "";'] },
          ],
          coachTip: 'Ne jamais envoyer de requête mutante (POST/PUT/PATCH/DELETE) sans son jeton anti-CSRF.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Mutation Fetch protégée + Validation',
        analysisNote: 'Validez bio >= 3 caractères, envoyez PATCH avec credentials: "same-origin" et X-CSRF-Token.',
        puzzle: {
          id: 'gp38-s2',
          type: 'puzzle',
          xp: 50,
          title: '2. PATCH avec X-CSRF-Token',
          instruction: 'Assemblez la soumission sécurisée contre les attaques CSRF.',
          concepts: ['CSRF', 'credentials: same-origin', 'PATCH', 'Form Validation'],
          lines: [
            { indent: 0, tokens: ['profileForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();', 'const', 'bio', '=', 'bioInput.value.trim();'] },
            { indent: 1, tokens: ['if (bio.length < 3)', '{', 'csrfMsg.textContent = "Bio trop courte.";', 'return;', '}'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("/api/profile", { method: "PATCH", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRF-Token": getCsrf() }, body: JSON.stringify({ bio }), signal: AbortSignal.timeout(4000) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['csrfMsg.textContent = "Bio mise à jour en sécurité";'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'csrfMsg.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Un site malveillant ne peut pas lire votre balise <meta> ni forger l’en-tête personnalisé X-CSRF-Token.',
        },
      },
    ],
  },
  {
    id: 'guided-fetch-interceptor',
    number: 39,
    title: 'Pipeline Intercepteurs Fetch (Hooks Request / Response / Error)',
    subtitle:
      'Construire un mini-axios maison autour de fetch() : tableau d’intercepteurs beforeRequest, afterResponse et onError.',
    category: 'securite-pro',
    apiLabel: 'Interceptors · Request Hooks · Central Error Handler · Service',
    htmlStructure: `<main class="container">
    <h1>Client Fetch à Intercepteurs</h1>
    <button id="btnCall">Tester Pipeline</button>
    <pre id="pipeLog"></pre>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Registre d’intercepteurs',
        analysisNote: 'Déclarez les tableaux beforeRequest et afterResponse ainsi que la fabrique apiWithHooks().',
        puzzle: {
          id: 'gp39-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Hooks & Exécution Pipeline',
          instruction: 'Assemblez requestWithHooks(url, init) exécutant les hooks avant et après fetch.',
          concepts: ['Architecture', 'Hooks', 'Response.ok', 'for...of'],
          lines: [
            { indent: 0, tokens: ['const', 'btnCall', '=', 'document.querySelector("#btnCall");'] },
            { indent: 0, tokens: ['const', 'pipeLog', '=', 'document.querySelector("#pipeLog");'] },
            { indent: 0, tokens: ['const', 'beforeHooks', '=', '[cfg => ({ ...cfg, headers: { ...cfg.headers, "X-Trace-Id": crypto.randomUUID() } })];'] },
            { indent: 0, tokens: ['async', 'function', 'requestWithHooks(url, init = {})', '{'] },
            { indent: 1, tokens: ['let', 'cfg', '=', '{ ...init, signal: init.signal ?? AbortSignal.timeout(5000) };'] },
            { indent: 1, tokens: ['for', '(const hook', 'of', 'beforeHooks)', 'cfg', '=', 'await', 'hook(cfg);'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, cfg);'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['return', 'res.json();'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Ce motif d’intercepteurs reproduit exactement la souplesse d’Axios avec zéro dépendance externe.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Branchement & Affichage Trace',
        analysisNote: 'Appelez requestWithHooks() au clic et affichez le résultat formaté.',
        puzzle: {
          id: 'gp39-s2',
          type: 'puzzle',
          xp: 30,
          title: '2. Appel & Rendu JSON',
          instruction: 'Connectez #btnCall à requestWithHooks().',
          concepts: ['JSON.stringify()', 'catch()'],
          lines: [
            { indent: 0, tokens: ['btnCall.addEventListener("click",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['try', '{', 'const data = await requestWithHooks("https://jsonplaceholder.typicode.com/todos/1"); pipeLog.textContent = JSON.stringify(data, null, 2);', '}'] },
            { indent: 1, tokens: ['catch', '(e)', '{', 'pipeLog.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Ajouter X-Trace-Id automatiquement facilite le corrélation des logs côté serveur.',
        },
      },
    ],
  },
  {
    id: 'guided-prefetch-hover',
    number: 40,
    title: 'Préchargement au Survol (Prefetch + Cache Map + priority: "low")',
    subtitle:
      'Anticiper le clic utilisateur en préchargeant la fiche détaillée au mouseenter avec priority: "low" et mise en cache.',
    category: 'recherche-abort',
    apiLabel: 'Prefetch · mouseenter · priority: low · Map Cache · AbortController',
    htmlStructure: `<main class="container">
    <h1>Préchargement Fiches Produits</h1>
    <ul id="links">
        <li><button data-id="1">Article #1</button></li>
        <li><button data-id="2">Article #2</button></li>
    </ul>
    <article id="detail"></article>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Cache de préchargement',
        analysisNote: 'Capturez #links, #detail et créez detailCache + inFlight.',
        puzzle: {
          id: 'gp40-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Cache Prefetch',
          instruction: 'Déclarez les sélecteurs et les Maps de cache/déduplication.',
          concepts: ['querySelector()', 'Map', 'Request Deduplication'],
          lines: [
            { indent: 0, tokens: ['const', 'links', '=', 'document.querySelector("#links");'] },
            { indent: 0, tokens: ['const', 'detail', '=', 'document.querySelector("#detail");'] },
            { indent: 0, tokens: ['const', 'detailCache', '=', 'new', 'Map();', 'const', 'inFlight', '=', 'new', 'Map();'] },
          ],
          coachTip: 'Dédupliquer évite de relancer la requête au clic si le mouseenter l’a déjà démarrée !',
        },
      },
      {
        stepNumber: 2,
        title: '2. Prefetch low-priority + Affichage instantané au clic',
        analysisNote: 'Chargez avec priority: "low" au survol (sans bloquer l’UI) et réutilisez la même Promise au clic.',
        puzzle: {
          id: 'gp40-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Prefetch + Click Instantané',
          instruction: 'Assemblez loadArticle(id, isPrefetch) et les listeners mouseover/click.',
          concepts: ['priority', 'Deduplication', 'Event Delegation', 'closest()'],
          lines: [
            { indent: 0, tokens: ['function', 'loadArticle(id, isPrefetch = false)', '{'] },
            { indent: 1, tokens: ['if (detailCache.has(id))', 'return', 'Promise.resolve(detailCache.get(id));'] },
            { indent: 1, tokens: ['if (inFlight.has(id))', 'return', 'inFlight.get(id);'] },
            { indent: 1, tokens: ['const', 'p', '=', 'fetch(`https://jsonplaceholder.typicode.com/posts/${id}`, { priority: isPrefetch ? "low" : "high" }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).then(d => { detailCache.set(id, d); return d; }).finally(() => inFlight.delete(id));'] },
            { indent: 1, tokens: ['inFlight.set(id, p);', 'return', 'p;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['links.addEventListener("mouseover",', 'e', '=>', '{ const b = e.target.closest("[data-id]"); if (b) loadArticle(b.dataset.id, true).catch(() => {}); });'] },
            { indent: 0, tokens: ['links.addEventListener("click",', 'async', 'e', '=>', '{ const b = e.target.closest("[data-id]"); if (!b) return; const d = await loadArticle(b.dataset.id, false); detail.textContent = `${d.title} — ${d.body}`; });'] },
          ],
          coachTip: 'La différence priority: "low" au survol vs "high" au clic préserve la bande passante critique.',
        },
      },
    ],
  },
  {
    id: 'guided-file-validation-sha',
    number: 41,
    title: 'Validation Binaire + Hachage SHA-256 (arrayBuffer + crypto.subtle)',
    subtitle:
      'Calculer le hash SHA-256 d’un fichier ou d’une réponse binaire avant upload pour vérifier son intégrité ou dédoublonner côté serveur.',
    category: 'securite-pro',
    apiLabel: 'Response.arrayBuffer() · crypto.subtle.digest · SHA-256 · POST',
    htmlStructure: `<main class="container">
    <h1>Empreinte SHA-256 &amp; Upload</h1>
    <input type="file" id="fileInput">
    <button id="btnHash">Calculer SHA-256 &amp; Envoyer</button>
    <p id="hashOut"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Calculateur SHA-256',
        analysisNote: 'Convertissez un ArrayBuffer en chaîne hexadécimale via crypto.subtle.digest("SHA-256", buf).',
        puzzle: {
          id: 'gp41-s1',
          type: 'puzzle',
          xp: 50,
          title: '1. DOM & Digest SHA-256',
          instruction: 'Capturez le DOM et écrivez sha256Hex(buffer).',
          concepts: ['ArrayBuffer', 'Uint8Array', 'crypto.subtle.digest'],
          lines: [
            { indent: 0, tokens: ['const', 'fileInput', '=', 'document.querySelector("#fileInput");'] },
            { indent: 0, tokens: ['const', 'btnHash', '=', 'document.querySelector("#btnHash");'] },
            { indent: 0, tokens: ['const', 'hashOut', '=', 'document.querySelector("#hashOut");'] },
            { indent: 0, tokens: ['async', 'function', 'sha256Hex(buffer)', '{'] },
            { indent: 1, tokens: ['const', 'digest', '=', 'await', 'crypto.subtle.digest("SHA-256", buffer);'] },
            { indent: 1, tokens: ['return', 'Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Web Crypto API travaille nativement sur les ArrayBuffer.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Vérifier fichier, calculer empreinte & envoyer FormData',
        analysisNote: 'Validez la présence du fichier, lisez file.arrayBuffer(), calculez le hash et envoyez-le dans X-File-Sha256.',
        puzzle: {
          id: 'gp41-s2',
          type: 'puzzle',
          xp: 50,
          title: '2. Upload avec Empreinte SHA-256',
          instruction: 'Assemblez le clic d’envoi avec vérification et FormData.',
          concepts: ['FormData', 'Headers', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['btnHash.addEventListener("click",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['const', 'file', '=', 'fileInput.files?.[0];', 'if (!file) { hashOut.textContent = "Sélectionnez un fichier."; return; }'] },
            { indent: 1, tokens: ['const', 'hash', '=', 'await', 'sha256Hex(await file.arrayBuffer());'] },
            { indent: 1, tokens: ['const', 'fd', '=', 'new', 'FormData();', 'fd.append("file", file);'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://httpbin.org/post", { method: "POST", headers: { "X-File-Sha256": hash }, body: fd, signal: AbortSignal.timeout(8000) });'] },
            { indent: 1, tokens: ['hashOut.textContent', '=', 'res.ok ? `SHA-256: ${hash.slice(0, 16)}... (OK)` : `Erreur ${res.status}`;'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Envoyer le hash permet au serveur de vérifier que l’upload n’a subi aucune corruption.',
        },
      },
    ],
  },
  {
    id: 'guided-abort-race-tabs',
    number: 42,
    title: 'Onglets Concurrents sans Race Condition (AbortController)',
    subtitle:
      'Quand l’utilisateur clique rapidement sur Onglet A → Onglet B → Onglet C, garantir que seul le dernier onglet sélectionné mette à jour le panneau.',
    category: 'recherche-abort',
    apiLabel: 'Race Condition · AbortController · Event Delegation · Cache',
    htmlStructure: `<main class="container">
    <h1>Onglets API sans Race Condition</h1>
    <nav id="tabs">
        <button data-tab="posts">Posts</button>
        <button data-tab="comments">Commentaires</button>
        <button data-tab="todos">Tâches</button>
    </nav>
    <p id="tabStatus"></p>
    <ul id="panel"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Contrôleur d’onglet',
        analysisNote: 'Capturez #tabs, #tabStatus, #panel et déclarez tabCtrl = null.',
        puzzle: {
          id: 'gp42-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & tabCtrl',
          instruction: 'Initialisez les références et le contrôleur.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'tabs', '=', 'document.querySelector("#tabs");'] },
            { indent: 0, tokens: ['const', 'tabStatus', '=', 'document.querySelector("#tabStatus");'] },
            { indent: 0, tokens: ['const', 'panel', '=', 'document.querySelector("#panel");'] },
            { indent: 0, tokens: ['let', 'tabCtrl', '=', 'null;'] },
          ],
          coachTip: 'Un AbortController partagé par la barre d’onglets annule tout chargement devenu obsolète.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Chargement annulable par onglet & Rendu délégué',
        analysisNote: 'Annulez tabCtrl, combinez avec AbortSignal.timeout(4000) et ignorez AbortError.',
        puzzle: {
          id: 'gp42-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Switch d’onglets sans Race Condition',
          instruction: 'Assemblez switchTab(resource) et l’écouteur sur #tabs.',
          concepts: ['AbortSignal.any()', 'AbortError', 'closest()', 'replaceChildren()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'switchTab(resource)', '{'] },
            { indent: 1, tokens: ['tabCtrl?.abort();', 'tabCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['tabStatus.textContent = `Chargement ${resource}...`;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/${resource}?_limit=5`, { signal: AbortSignal.any([tabCtrl.signal, AbortSignal.timeout(4000)]) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'data', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['panel.replaceChildren(...data.map(x', '=>', '{ const li = document.createElement("li"); li.textContent = x.title ?? x.name; return li; }));'] },
            { indent: 2, tokens: ['tabStatus.textContent = `${resource} (${data.length})`;'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name !== "AbortError") tabStatus.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['tabs.addEventListener("click",', 'e', '=>', '{ const b = e.target.closest("[data-tab]"); if (b) switchTab(b.dataset.tab); });'] },
            { indent: 0, tokens: ['switchTab("posts");'] },
          ],
          coachTip: 'Même si "posts" met 3 secondes et "todos" 100 ms, "posts" est annulé et ne réécrira jamais par-dessus "todos".',
        },
      },
    ],
  },
];
