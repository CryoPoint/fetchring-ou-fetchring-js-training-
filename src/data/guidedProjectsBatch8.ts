import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_8: GuidedFullProject[] = [
  {
    id: 'guided-sortable-table',
    number: 43,
    title: 'Tableau API Triable par Colonne (DocumentFragment + Abort)',
    subtitle:
      'Charger des utilisateurs via Fetch avec timeout, trier par colonne cliquée (asc/desc sans muter) et rendre en lot via DocumentFragment.',
    category: 'dom-crud',
    apiLabel: 'Table DOM · DocumentFragment · Immutable Sort · AbortSignal',
    htmlStructure: `<main class="container">
    <h1>Annuaire Triable</h1>
    <table>
        <thead><tr id="headRow">
            <th><button data-col="name">Nom</button></th>
            <th><button data-col="email">Email</button></th>
        </tr></thead>
        <tbody id="tbody"></tbody>
    </table>
    <p id="tblMsg"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & État de tri',
        analysisNote: 'Capturez #headRow, #tbody, #tblMsg et initialisez rows, sortCol et sortDir.',
        puzzle: {
          id: 'gp43-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & State Tri',
          instruction: 'Déclarez les sélecteurs et l’état de tri.',
          concepts: ['querySelector()', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'headRow', '=', 'document.querySelector("#headRow");'] },
            { indent: 0, tokens: ['const', 'tbody', '=', 'document.querySelector("#tbody");'] },
            { indent: 0, tokens: ['const', 'tblMsg', '=', 'document.querySelector("#tblMsg");'] },
            { indent: 0, tokens: ['const', 'state', '=', '{', 'rows:', '[],', 'col:', '"name",', 'asc:', 'true', '};'] },
          ],
          coachTip: 'Stocker col et asc dans state permet d’inverser le sens au 2e clic sur la même colonne.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Chargement Fetch validé + Rendu DocumentFragment trié',
        analysisNote: 'Chargez les données avec AbortSignal.timeout(4000), triez via .slice().sort() et insérez en un seul coup.',
        puzzle: {
          id: 'gp43-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Fetch, Tri Immutable & Table Render',
          instruction: 'Assemblez renderRows(), le clic de tri et chargerUsers().',
          concepts: ['DocumentFragment', 'slice().sort()', 'localeCompare()', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['function', 'renderRows()', '{'] },
            { indent: 1, tokens: ['const', 'sorted', '=', 'state.rows.slice().sort((a, b)', '=>', '{ const cmp = String(a[state.col]).localeCompare(String(b[state.col])); return state.asc ? cmp : -cmp; });'] },
            { indent: 1, tokens: ['const', 'frag', '=', 'document.createDocumentFragment();'] },
            { indent: 1, tokens: ['for', '(const u', 'of', 'sorted)', '{', 'const tr = document.createElement("tr"); const td1 = document.createElement("td"); td1.textContent = u.name; const td2 = document.createElement("td"); td2.textContent = u.email; tr.append(td1, td2); frag.append(tr);', '}'] },
            { indent: 1, tokens: ['tbody.replaceChildren(frag);'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['headRow.addEventListener("click",', 'e', '=>', '{ const b = e.target.closest("[data-col]"); if (!b) return; state.asc = state.col === b.dataset.col ? !state.asc : true; state.col = b.dataset.col; renderRows(); });'] },
            { indent: 0, tokens: ['fetch("https://jsonplaceholder.typicode.com/users", { signal: AbortSignal.timeout(4000) }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }).then(d => { state.rows = d; renderRows(); }).catch(e => { tblMsg.textContent = e.message; });'] },
          ],
          coachTip: 'DocumentFragment garantit un seul calcul de layout même sur 500 lignes.',
        },
      },
    ],
  },
  {
    id: 'guided-validation-422',
    number: 44,
    title: 'Formulaire Multi-Champs & Gestion Erreurs Champs 422',
    subtitle:
      'Valider email, nom et âge côté client, envoyer en PATCH et mapper les erreurs de validation serveur (HTTP 422) sous chaque champ.',
    category: 'dom-crud',
    apiLabel: 'Validation Formulaire · HTTP 422 · Field Errors · PATCH',
    htmlStructure: `<main class="container">
    <h1>Mise à jour Compte</h1>
    <form id="accForm">
        <input id="fullName" placeholder="Nom complet" required>
        <input id="email" type="email" placeholder="Email" required>
        <button type="submit">Enregistrer</button>
    </form>
    <p id="formFeedback" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Validateur Client',
        analysisNote: 'Capturez les champs et écrivez validerFormulaire(name, email) retournant un message d’erreur ou null.',
        puzzle: {
          id: 'gp44-s1',
          type: 'puzzle',
          xp: 40,
          title: '1. DOM & Validation Multi-Champs',
          instruction: 'Sélectionnez le DOM et implémentez validerFormulaire().',
          concepts: ['querySelector()', 'Form Validation', 'RegExp'],
          lines: [
            { indent: 0, tokens: ['const', 'accForm', '=', 'document.querySelector("#accForm");'] },
            { indent: 0, tokens: ['const', 'fullName', '=', 'document.querySelector("#fullName");'] },
            { indent: 0, tokens: ['const', 'emailEl', '=', 'document.querySelector("#email");'] },
            { indent: 0, tokens: ['const', 'feedback', '=', 'document.querySelector("#formFeedback");'] },
            { indent: 0, tokens: ['function', 'validerFormulaire(name, email)', '{'] },
            { indent: 1, tokens: ['if (name.length < 2)', 'return', '"Nom trop court.";'] },
            { indent: 1, tokens: ['if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email))', 'return', '"Format email invalide.";'] },
            { indent: 1, tokens: ['return', 'null;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Valider côté client évite des allers-retours réseau inutiles tout en gardant la gestion 422 serveur.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Submit PATCH & Traitement HTTP 422 / 409',
        analysisNote: 'Empêchez le double submit (btn.disabled), lisez le JSON d’erreur sur 422/409 et affichez les messages.',
        puzzle: {
          id: 'gp44-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. PATCH + Mapping 422',
          instruction: 'Assemblez le submit avec gestion détaillée de 422 et 409.',
          concepts: ['PATCH', '422 Unprocessable', '409 Conflict', 'finally'],
          lines: [
            { indent: 0, tokens: ['accForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();', 'const', 'name', '=', 'fullName.value.trim();', 'const', 'email', '=', 'emailEl.value.trim();'] },
            { indent: 1, tokens: ['const', 'errMsg', '=', 'validerFormulaire(name, email);', 'if (errMsg) { feedback.textContent = errMsg; return; }'] },
            { indent: 1, tokens: ['const', 'btn', '=', 'accForm.querySelector("button");', 'btn.disabled = true;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/users/1", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email }), signal: AbortSignal.timeout(4000) });'] },
            { indent: 2, tokens: ['if (res.status === 422 || res.status === 409)', '{', 'const body = await res.json().catch(() => ({})); throw new Error(body.message ?? `Validation (${res.status})`);', '}'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['feedback.textContent = "Profil enregistré !";'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'feedback.textContent = err.message;', '}'] },
            { indent: 1, tokens: ['finally', '{', 'btn.disabled = false;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'await res.json().catch(() => ({})) extrait les messages champ par champ sans jamais crasher si le corps est vide.',
        },
      },
    ],
  },
  {
    id: 'guided-jwt-proactive-refresh',
    number: 45,
    title: 'JWT Avancé (Décodage Payload Base64URL + Refresh Proactif)',
    subtitle:
      'Décoder le claim exp d’un JWT côté client pour anticiper le refresh 10 secondes avant expiration et dédupliquer les refresh concurrents.',
    category: 'securite-pro',
    apiLabel: 'JWT Decode · Proactive Refresh · Deduplication · 401/403',
    htmlStructure: `<main class="container">
    <h1>Client JWT Proactif</h1>
    <button id="btnSecure">Appeler Endpoint Sécurisé</button>
    <p id="authInfo"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Décodeur Base64URL & Vérificateur d’expiration exp',
        analysisNote: 'Capturez les éléments et écrivez isTokenExpiring(token) avec une marge de sécurité de 10 secondes.',
        puzzle: {
          id: 'gp45-s1',
          type: 'puzzle',
          xp: 50,
          title: '1. Décodage JWT & Vérification exp',
          instruction: 'Écrivez parseJwtExp() et isTokenExpiring().',
          concepts: ['atob()', 'Base64URL', 'JWT exp'],
          lines: [
            { indent: 0, tokens: ['const', 'btnSecure', '=', 'document.querySelector("#btnSecure");'] },
            { indent: 0, tokens: ['const', 'authInfo', '=', 'document.querySelector("#authInfo");'] },
            { indent: 0, tokens: ['let', 'accessToken', '=', 'null;', 'let', 'refreshInFlight', '=', 'null;'] },
            { indent: 0, tokens: ['function', 'isTokenExpiring(token)', '{'] },
            { indent: 1, tokens: ['if (!token)', 'return', 'true;'] },
            { indent: 1, tokens: ['const', 'b64', '=', 'token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");'] },
            { indent: 1, tokens: ['const', '{ exp }', '=', 'JSON.parse(atob(b64));'] },
            { indent: 1, tokens: ['return', 'Date.now() >= exp * 1000 - 10_000;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Le format JWT utilise Base64URL (- et _ au lieu de + et /) et exp est exprimé en secondes UNIX.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Refresh dédupliqué + Intercepteur 401/403',
        analysisNote: 'Dédupliquez POST /auth/refresh (credentials: "include") et réessayez une seule fois si 401.',
        puzzle: {
          id: 'gp45-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Refresh Dédupliqué & secureCall()',
          instruction: 'Assemblez ensureFreshToken() et secureCall().',
          concepts: ['Token Refresh', 'Request Deduplication', '401 vs 403', 'credentials: include'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'ensureFreshToken()', '{'] },
            { indent: 1, tokens: ['if (!refreshInFlight)', '{', 'refreshInFlight = fetch("/api/auth/refresh", { method: "POST", credentials: "include" }).then(async r => { if (!r.ok) throw new Error("Reconnexion requise"); const d = await r.json(); accessToken = d.accessToken; return accessToken; }).finally(() => { refreshInFlight = null; });', '}'] },
            { indent: 1, tokens: ['return', 'refreshInFlight;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['async', 'function', 'secureCall(url, opts = {}, retried = false)', '{'] },
            { indent: 1, tokens: ['if (isTokenExpiring(accessToken))', 'await', 'ensureFreshToken();'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, { ...opts, credentials: "include", headers: { ...opts.headers, Authorization: `Bearer ${accessToken}` } });'] },
            { indent: 1, tokens: ['if (res.status === 401 && !retried)', '{', 'await ensureFreshToken();', 'return secureCall(url, opts, true);', '}'] },
            { indent: 1, tokens: ['if (res.status === 403 || !res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['return', 'res.json();'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnSecure.addEventListener("click",', '()', '=>', 'secureCall("/api/me").then(u => { authInfo.textContent = u.name; }).catch(e => { authInfo.textContent = e.message; }));'] },
          ],
          coachTip: 'Dédupliquer le refresh empêche l’invalidation mutuelle des tokens rotatifs lors des appels parallèles.',
        },
      },
    ],
  },
  {
    id: 'guided-circuit-breaker',
    number: 46,
    title: 'Circuit Breaker Fetch (Ouvert / Fermé / Cooldown 10s)',
    subtitle:
      'Protéger votre interface lorsqu’une API est en panne prolongée : ouvrir le circuit après 3 échecs consécutifs et bloquer les appels pendant 10 secondes.',
    category: 'resilience-cache',
    apiLabel: 'Circuit Breaker · Fail-Fast · Cooldown · Timeout',
    htmlStructure: `<main class="container">
    <h1>Disjoncteur API (Circuit Breaker)</h1>
    <button id="btnApi">Appeler API fragile</button>
    <p id="cbState">Circuit : CLOSED</p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & État du disjoncteur',
        analysisNote: 'Capturez les éléments et initialisez failures = 0 et openUntil = 0.',
        puzzle: {
          id: 'gp46-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & State Circuit Breaker',
          instruction: 'Déclarez les compteurs d’échecs et le timestamp d’ouverture.',
          concepts: ['querySelector()', 'State', 'Date.now()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnApi', '=', 'document.querySelector("#btnApi");'] },
            { indent: 0, tokens: ['const', 'cbState', '=', 'document.querySelector("#cbState");'] },
            { indent: 0, tokens: ['let', 'failures', '=', '0;', 'let', 'openUntil', '=', '0;'] },
          ],
          coachTip: 'Un circuit breaker protège à la fois le serveur en panne et l’expérience utilisateur.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Garde Circuit Ouvert + Réinitialisation sur succès',
        analysisNote: 'Si Date.now() < openUntil, rejetez immédiatement sans appeler fetch(). Après 3 échecs (5xx/réseau), ouvrez pendant 10s.',
        puzzle: {
          id: 'gp46-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Logique Circuit Breaker',
          instruction: 'Assemblez resilientCall(url) avec ouverture après 3 échecs.',
          concepts: ['Circuit Breaker', 'AbortSignal.timeout()', 'Fail-Fast'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'resilientCall(url)', '{'] },
            { indent: 1, tokens: ['if (Date.now() < openUntil)', 'throw', 'new', 'Error("Circuit OPEN : réessayez dans quelques secondes");'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(url, { signal: AbortSignal.timeout(3000) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['failures', '=', '0;', 'cbState.textContent = "Circuit : CLOSED (OK)";'] },
            { indent: 2, tokens: ['return', 'await', 'res.json();'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{'] },
            { indent: 2, tokens: ['failures++;'] },
            { indent: 2, tokens: ['if (failures >= 3)', '{', 'openUntil = Date.now() + 10_000;', 'cbState.textContent = "Circuit : OPEN (10s)";', '}'] },
            { indent: 2, tokens: ['throw', 'err;'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnApi.addEventListener("click",', '()', '=>', 'resilientCall("https://jsonplaceholder.typicode.com/todos/1").catch(e => { cbState.textContent = e.message; }));'] },
          ],
          coachTip: 'Au bout de 10s (openUntil expiré), un appel tente de refermer le circuit (état HALF-OPEN).',
        },
      },
    ],
  },
  {
    id: 'guided-swr-cache',
    number: 47,
    title: 'Patron Stale-While-Revalidate (Cache Immédiat + Refresh Fond)',
    subtitle:
      'Afficher instantanément la donnée en cache (même périmée) puis revalider en arrière-plan via Fetch et mettre à jour le DOM si changé.',
    category: 'resilience-cache',
    apiLabel: 'Stale-While-Revalidate · Map Cache · Background Revalidation',
    htmlStructure: `<main class="container">
    <h1>Lecteur SWR Instantané</h1>
    <button id="btnLoad">Charger Articles</button>
    <p id="swrBadge"></p>
    <ul id="articles"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Cache SWR',
        analysisNote: 'Capturez les éléments et créez swrCache = new Map().',
        puzzle: {
          id: 'gp47-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & Map SWR',
          instruction: 'Initialisez les constantes DOM et la Map.',
          concepts: ['querySelector()', 'Map'],
          lines: [
            { indent: 0, tokens: ['const', 'btnLoad', '=', 'document.querySelector("#btnLoad");'] },
            { indent: 0, tokens: ['const', 'swrBadge', '=', 'document.querySelector("#swrBadge");'] },
            { indent: 0, tokens: ['const', 'articles', '=', 'document.querySelector("#articles");'] },
            { indent: 0, tokens: ['const', 'swrCache', '=', 'new', 'Map();'] },
          ],
          coachTip: 'SWR donne une impression de vitesse instantanée tout en garantissant des données fraîches.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Rendu Cache immédiat + Revalidation Fetch silencieuse',
        analysisNote: 'Si le cache existe, appelez onData(cached, "cache") tout de suite, puis lancez fetch() et mettez à jour onData(fresh, "réseau").',
        puzzle: {
          id: 'gp47-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Pipeline Stale-While-Revalidate',
          instruction: 'Assemblez fetchSWR(url, onData) et le rendu DOM.',
          concepts: ['SWR', 'Map Cache', 'AbortSignal.timeout()', 'replaceChildren()'],
          lines: [
            { indent: 0, tokens: ['function', 'renderArticles(list, source)', '{'] },
            { indent: 1, tokens: ['swrBadge.textContent = `Source : ${source}`;'] },
            { indent: 1, tokens: ['articles.replaceChildren(...list.map(a', '=>', '{ const li = document.createElement("li"); li.textContent = a.title; return li; }));'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['async', 'function', 'fetchSWR(url)', '{'] },
            { indent: 1, tokens: ['if (swrCache.has(url))', 'renderArticles(swrCache.get(url), "cache instantané");'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, { signal: AbortSignal.timeout(4000) });'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['const', 'fresh', '=', 'await', 'res.json();'] },
            { indent: 1, tokens: ['swrCache.set(url, fresh);', 'renderArticles(fresh, "réseau à jour");'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnLoad.addEventListener("click",', '()', '=>', 'fetchSWR("https://jsonplaceholder.typicode.com/posts?_limit=5").catch(e => { swrBadge.textContent = e.message; }));'] },
          ],
          coachTip: 'C’est le cœur des bibliothèques modernes comme React Query / SWR en moins de 15 lignes natives.',
        },
      },
    ],
  },
  {
    id: 'guided-request-batching',
    number: 48,
    title: 'Regroupement de Requêtes (Batching 50ms → 1 seul POST)',
    subtitle:
      'Collecter plusieurs demandes individuelles pendant une fenêtre de 50 ms et les fusionner en un seul appel HTTP POST /batch.',
    category: 'resilience-cache',
    apiLabel: 'Request Batching · setTimeout 50ms · Promise Map',
    htmlStructure: `<main class="container">
    <h1>Batching Automatique</h1>
    <button id="btnTrigger">Demander IDs 1, 2, 3 en même temps</button>
    <pre id="batchOut"></pre>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. File de batch & Timer fenêtre 50ms',
        analysisNote: 'Stockez les { id, resolve, reject } dans pendingQueue et planifiez flushBatch() via setTimeout(..., 50).',
        puzzle: {
          id: 'gp48-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Collecteur & Flush Batch',
          instruction: 'Assemblez loadUserBatched(id) et flushBatch().',
          concepts: ['Batching', 'setTimeout()', 'Promise', 'POST'],
          lines: [
            { indent: 0, tokens: ['const', 'btnTrigger', '=', 'document.querySelector("#btnTrigger");'] },
            { indent: 0, tokens: ['const', 'batchOut', '=', 'document.querySelector("#batchOut");'] },
            { indent: 0, tokens: ['let', 'pending', '=', '[];', 'let', 'batchTimer', '=', 'null;'] },
            { indent: 0, tokens: ['async', 'function', 'flushBatch()', '{'] },
            { indent: 1, tokens: ['const', 'batch', '=', 'pending;', 'pending = [];', 'batchTimer = null;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("/api/users/batch", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids: batch.map(b => b.id) }) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'map', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['batch.forEach(b', '=>', 'b.resolve(map[b.id] ?? null));'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'batch.forEach(b => b.reject(e));', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Transformer 15 micro-requêtes simultanées en 1 seul appel /batch soulage énormément le backend.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fonction loadUserBatched(id) & Déclenchement parallèle',
        analysisNote: 'Enveloppez chaque appel dans une Promise ajoutée à pending et déclenchez flushBatch() au bout de 50 ms.',
        puzzle: {
          id: 'gp48-s2',
          type: 'puzzle',
          xp: 45,
          title: '2. Enqueue & Promise.all',
          instruction: 'Complétez loadUserBatched(id) et le listener.',
          concepts: ['new Promise()', 'Promise.all()'],
          lines: [
            { indent: 0, tokens: ['function', 'loadUserBatched(id)', '{'] },
            { indent: 1, tokens: ['return', 'new', 'Promise((resolve, reject)', '=>', '{'] },
            { indent: 2, tokens: ['pending.push({ id, resolve, reject });'] },
            { indent: 2, tokens: ['if (!batchTimer)', 'batchTimer = setTimeout(flushBatch, 50);'] },
            { indent: 1, tokens: ['});'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnTrigger.addEventListener("click",', 'async', '()', '=>', '{', 'try { const r = await Promise.all([1, 2, 3].map(loadUserBatched)); batchOut.textContent = JSON.stringify(r); } catch (e) { batchOut.textContent = e.message; }', '});'] },
          ],
          coachTip: 'Chaque composant croit faire son propre appel unitaire alors qu’un seul fetch() part sur le réseau.',
        },
      },
    ],
  },
  {
    id: 'guided-redirect-headers',
    number: 49,
    title: 'Inspecteur Redirections & Headers (`redirect: "manual"`, `Headers.entries`)',
    subtitle:
      'Contrôler les redirections (follow vs error vs manual), détecter res.redirected et itérer sur tous les en-têtes de réponse.',
    category: 'securite-pro',
    apiLabel: 'redirect: follow/error/manual · res.redirected · Headers.entries()',
    htmlStructure: `<main class="container">
    <h1>Inspecteur Redirections &amp; Headers</h1>
    <select id="redirMode">
        <option value="follow">redirect: "follow"</option>
        <option value="error">redirect: "error"</option>
        <option value="manual">redirect: "manual"</option>
    </select>
    <button id="btnInspect">Tester Fetch</button>
    <p id="redirInfo"></p>
    <ul id="hdrList"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Fetch avec redirect configurable',
        analysisNote: 'Passez redirect: redirMode.value, inspectez res.redirected, res.type et itérez sur res.headers.entries().',
        puzzle: {
          id: 'gp49-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Redirect Mode & Headers.entries()',
          instruction: 'Assemblez inspectHeaders() affichant redirected, url et tous les headers.',
          concepts: ['redirect', 'Response.redirected', 'Response.headers', 'for...of'],
          lines: [
            { indent: 0, tokens: ['const', 'redirMode', '=', 'document.querySelector("#redirMode");'] },
            { indent: 0, tokens: ['const', 'btnInspect', '=', 'document.querySelector("#btnInspect");'] },
            { indent: 0, tokens: ['const', 'redirInfo', '=', 'document.querySelector("#redirInfo");'] },
            { indent: 0, tokens: ['const', 'hdrList', '=', 'document.querySelector("#hdrList");'] },
            { indent: 0, tokens: ['async', 'function', 'inspectHeaders()', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/todos/1", { redirect: redirMode.value, signal: AbortSignal.timeout(4000) });'] },
            { indent: 1, tokens: ['redirInfo.textContent', '=', '`HTTP ${res.status} · type=${res.type} · redirected=${res.redirected} · url=${res.url}`;'] },
            { indent: 1, tokens: ['const', 'items', '=', '[];'] },
            { indent: 1, tokens: ['for', '(const [k, v]', 'of', 'res.headers.entries())', '{', 'const li = document.createElement("li"); li.textContent = `${k}: ${v}`; items.push(li);', '}'] },
            { indent: 1, tokens: ['hdrList.replaceChildren(...items);'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnInspect.addEventListener("click",', '()', '=>', 'inspectHeaders().catch(e => { redirInfo.textContent = e.message; }));'] },
          ],
          coachTip: 'redirect: "error" protège vos appels API sensibles contre toute redirection inattendue vers un domaine tiers.',
        },
      },
    ],
  },
];
