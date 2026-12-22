import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_4: GuidedFullProject[] = [
  {
    id: 'guided-keepalive',
    number: 20,
    title: 'Tracker Télémétrie (keepalive: true + visibilitychange)',
    subtitle:
      'Envoyer des métriques sans annulation à la fermeture d’onglet grâce à keepalive: true, validation taille < 64 Ko et tampon offline.',
    category: 'securite-pro',
    apiLabel: 'keepalive: true · visibilitychange · Validation payload · Buffer',
    htmlStructure: `<main class="container">
    <h1>Journal d'Événements</h1>
    <button id="btnTrack">Enregistrer action</button>
    <p id="bufferInfo">0 événement en attente</p>
    <ul id="eventList"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Tampon d’événements',
        analysisNote: 'Stockez les événements en attente pour les envoyer par lots plutôt qu’à chaque clic.',
        puzzle: {
          id: 'gp20-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Tampon local',
          instruction: 'Déclarez les sélecteurs et la file buffer.',
          concepts: ['querySelector()', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'btnTrack', '=', 'document.querySelector("#btnTrack");'] },
            { indent: 0, tokens: ['const', 'bufferInfo', '=', 'document.querySelector("#bufferInfo");'] },
            { indent: 0, tokens: ['const', 'eventList', '=', 'document.querySelector("#eventList");'] },
            { indent: 0, tokens: ['let', 'buffer', '=', 'JSON.parse(localStorage.getItem("telemetry_buf"))', '??', '[];'] },
          ],
          coachTip: 'Regrouper les événements en lots réduit drastiquement le nombre de requêtes HTTP.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Envoi keepalive: true & Validation < 64 Ko',
        analysisNote: 'Vérifiez la taille sérialisée (limite navigateur 64 Ko sur keepalive) et videz le buffer seulement si res.ok.',
        puzzle: {
          id: 'gp20-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Flush keepalive + visibilitychange',
          instruction: 'Écrivez flushEvents() avec keepalive: true et l’écouteur visibilitychange.',
          concepts: ['keepalive', 'JSON.stringify()', 'visibilitychange', 'Response.ok'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'flushEvents()', '{'] },
            { indent: 1, tokens: ['if (!buffer.length || !navigator.onLine)', 'return;'] },
            { indent: 1, tokens: ['const', 'body', '=', 'JSON.stringify({ events: buffer });'] },
            { indent: 1, tokens: ['if (body.length > 60_000)', 'return;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts",', '{', 'method:', '"POST",', 'headers:', '{ "Content-Type": "application/json" },', 'body,', 'keepalive:', 'true', '});'] },
            { indent: 2, tokens: ['if (res.ok)', '{', 'buffer = [];', 'localStorage.removeItem("telemetry_buf");', 'majBuffer();', '}'] },
            { indent: 1, tokens: ['}', 'catch', '{', 'localStorage.setItem("telemetry_buf", JSON.stringify(buffer));', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['document.addEventListener("visibilitychange",', '()', '=>', '{', 'if (document.visibilityState === "hidden") flushEvents();', '});'] },
          ],
          coachTip: 'visibilitychange === "hidden" est plus fiable sur mobile et desktop que beforeunload.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Ajouter au tampon & Mettre à jour l’UI',
        analysisNote: 'Ajoutez un événement horodaté au clic puis rafraîchissez le compteur et la liste.',
        puzzle: {
          id: 'gp20-s3',
          type: 'puzzle',
          xp: 35,
          title: '3. Track & Rendu UI',
          instruction: 'Complétez majBuffer() et le listener de #btnTrack.',
          concepts: ['textContent', 'addEventListener()'],
          lines: [
            { indent: 0, tokens: ['function', 'majBuffer()', '{', 'bufferInfo.textContent = `${buffer.length} événement(s) en attente`;', '}'] },
            { indent: 0, tokens: ['btnTrack.addEventListener("click",', '()', '=>', '{'] },
            { indent: 1, tokens: ['buffer.push({', 'type:', '"click",', 'ts:', 'Date.now()', '});'] },
            { indent: 1, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.textContent = `Action #${buffer.length}`;', 'eventList.append(li);'] },
            { indent: 1, tokens: ['majBuffer();'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['majBuffer();'] },
          ],
          coachTip: 'Si l’utilisateur quitte la page, flushEvents() envoie tout avec keepalive.',
        },
      },
    ],
  },
  {
    id: 'guided-safe-parser',
    number: 21,
    title: 'Lecteur API Externe Sécurisé (Content-Type + Anti-XSS)',
    subtitle:
      'Protéger contre les réponses HTML 502, valider chaque champ JSON reçu (type/longueur) et rendre uniquement via textContent.',
    category: 'securite-pro',
    apiLabel: 'Content-Type check · Runtime Validation · XSS-Safe · AbortSignal',
    htmlStructure: `<main class="container">
    <h1>Lecteur Flux Externe</h1>
    <button id="btnLoad">Charger le flux</button>
    <p id="alerte" aria-live="polite"></p>
    <ul id="flux"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Garde de validation runtime',
        analysisNote: 'Écrivez une fonction validerArticle(item) qui nettoie et vérifie les types avant d’accepter les données.',
        puzzle: {
          id: 'gp21-s1',
          type: 'puzzle',
          xp: 45,
          title: '1. DOM & Garde de validation',
          instruction: 'Sélectionnez le DOM et écrivez validerArticle(x).',
          concepts: ['Data Validation', 'typeof', 'Nullish coalescing (??)'],
          lines: [
            { indent: 0, tokens: ['const', 'btnLoad', '=', 'document.querySelector("#btnLoad");'] },
            { indent: 0, tokens: ['const', 'alerte', '=', 'document.querySelector("#alerte");'] },
            { indent: 0, tokens: ['const', 'flux', '=', 'document.querySelector("#flux");'] },
            { indent: 0, tokens: ['function', 'validerArticle(x)', '{'] },
            { indent: 1, tokens: ['if (!x || typeof x.title !== "string")', 'return', 'null;'] },
            { indent: 1, tokens: ['return', '{', 'id:', 'Number(x.id ?? 0),', 'title:', 'x.title.trim().slice(0, 120)', '};'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Valider et tronquer côté client protège votre UI contre des payloads corrompus ou géants.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Vérifier Content-Type, parser & filtrer les entrées invalides',
        analysisNote: 'Vérifiez res.ok puis res.headers.get("content-type"), mappez via validerArticle et éliminez les null via .filter(Boolean).',
        puzzle: {
          id: 'gp21-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Fetch sécurisé & Filtrage validation',
          instruction: 'Assemblez chargerFlux() avec vérification Content-Type et rendu XSS-safe.',
          concepts: ['Response.headers', 'JSON parsing', 'Array.filter(Boolean)', 'textContent'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerFlux()', '{'] },
            { indent: 1, tokens: ['alerte.textContent = "Chargement...";'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts?_limit=8",', '{', 'signal:', 'AbortSignal.timeout(4000)', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'ct', '=', 'res.headers.get("content-type")', '??', '"";'] },
            { indent: 2, tokens: ['if (!ct.includes("application/json"))', 'throw', 'new', 'Error("Réponse non-JSON reçue");'] },
            { indent: 2, tokens: ['const', 'raw', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['const', 'valides', '=', '(Array.isArray(raw) ? raw : []).map(validerArticle).filter(Boolean);'] },
            { indent: 2, tokens: ['flux.replaceChildren(...valides.map(a', '=>', '{', 'const li = document.createElement("li"); li.textContent = a.title; return li;', '}));'] },
            { indent: 2, tokens: ['alerte.textContent', '=', '`${valides.length} article(s) validé(s)`;'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'alerte.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnLoad.addEventListener("click",', 'chargerFlux);'] },
          ],
          coachTip: '.map(validerArticle).filter(Boolean) nettoie automatiquement tout item mal formé.',
        },
      },
    ],
  },
  {
    id: 'guided-request-config',
    number: 22,
    title: 'Config Avancée Fetch (Request, Headers, mode, cache, priority)',
    subtitle:
      'Construire des objets Request et Headers réutilisables avec mode: "cors", cache: "no-store", redirect: "follow" et priority: "high".',
    category: 'securite-pro',
    apiLabel: 'new Request · new Headers · mode · cache · redirect · priority',
    htmlStructure: `<main class="container">
    <h1>Inspecteur Request / Response</h1>
    <button id="btnInspect">Envoyer Request configurée</button>
    <p id="metaRes"></p>
    <pre id="jsonOut"></pre>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Fabrique Request / Headers',
        analysisNote: 'Créez une fabrique buildApiRequest(url) configurant Headers, mode, cache, redirect et priority.',
        puzzle: {
          id: 'gp22-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. DOM & Objets Request / Headers',
          instruction: 'Instanciez new Headers() et new Request() avec les options avancées.',
          concepts: ['Request', 'Headers', 'mode / cache / redirect', 'priority'],
          lines: [
            { indent: 0, tokens: ['const', 'btnInspect', '=', 'document.querySelector("#btnInspect");'] },
            { indent: 0, tokens: ['const', 'metaRes', '=', 'document.querySelector("#metaRes");'] },
            { indent: 0, tokens: ['const', 'jsonOut', '=', 'document.querySelector("#jsonOut");'] },
            { indent: 0, tokens: ['function', 'buildApiRequest(url,', 'signal)', '{'] },
            { indent: 1, tokens: ['const', 'headers', '=', 'new', 'Headers({', 'Accept:', '"application/json"', '});'] },
            { indent: 1, tokens: ['headers.append("X-Client",', '"FetchRing");'] },
            { indent: 1, tokens: ['return', 'new', 'Request(url,', '{'] },
            { indent: 2, tokens: ['method:', '"GET",', 'headers,', 'mode:', '"cors",', 'cache:', '"no-store",', 'redirect:', '"follow",', 'priority:', '"high",', 'signal'] },
            { indent: 1, tokens: ['});'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Encapsuler new Request() permet d’inspecter req.url, req.method et req.headers avant l’envoi.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Exécuter fetch(req), inspecter Response & Rendre',
        analysisNote: 'Inspectez res.status, res.statusText, res.redirected et res.url avant de sérialiser l’aperçu via JSON.stringify.',
        puzzle: {
          id: 'gp22-s2',
          type: 'puzzle',
          xp: 45,
          title: '2. Inspection Response & Rendu',
          instruction: 'Exécutez buildApiRequest() et affichez les métadonnées Response.',
          concepts: ['Response.status', 'Response.redirected', 'Response.url', 'JSON.stringify()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'runInspect()', '{'] },
            { indent: 1, tokens: ['const', 'req', '=', 'buildApiRequest("https://jsonplaceholder.typicode.com/users/1",', 'AbortSignal.timeout(4000));'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(req);'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['metaRes.textContent', '=', '`HTTP ${res.status} ${res.statusText} · redirected: ${res.redirected}`;'] },
            { indent: 1, tokens: ['const', 'data', '=', 'await', 'res.json();'] },
            { indent: 1, tokens: ['jsonOut.textContent', '=', 'JSON.stringify(data,', 'null,', '2);'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnInspect.addEventListener("click",', '()', '=>', 'runInspect().catch(e => { metaRes.textContent = e.message; }));'] },
          ],
          coachTip: 'JSON.stringify(data, null, 2) indente proprement le JSON dans un <pre> via textContent.',
        },
      },
    ],
  },
  {
    id: 'guided-autosave',
    number: 23,
    title: 'Éditeur Brouillon Auto-Save (Debounce + Abort + PATCH vs PUT)',
    subtitle:
      'Sauvegarde automatique debouncée pendant la saisie avec annulation AbortController du PATCH précédent et soumission finale PUT.',
    category: 'dom-crud',
    apiLabel: 'PATCH vs PUT · Debounce Auto-Save · AbortController · Validation',
    htmlStructure: `<main class="container">
    <h1>Éditeur d'Article</h1>
    <form id="articleForm">
        <input type="text" id="titre" placeholder="Titre de l'article" required>
        <textarea id="contenu" placeholder="Contenu..."></textarea>
        <button type="submit">Publier (PUT complet)</button>
    </form>
    <p id="saveState" aria-live="polite">Prêt</p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM, Timer & Contrôleur',
        analysisNote: 'Capturez le formulaire, #titre, #contenu, #saveState et préparez le timer + saveCtrl.',
        puzzle: {
          id: 'gp23-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & État auto-save',
          instruction: 'Déclarez les sélecteurs et les variables de contrôle.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#articleForm");'] },
            { indent: 0, tokens: ['const', 'titre', '=', 'document.querySelector("#titre");'] },
            { indent: 0, tokens: ['const', 'contenu', '=', 'document.querySelector("#contenu");'] },
            { indent: 0, tokens: ['const', 'saveState', '=', 'document.querySelector("#saveState");'] },
            { indent: 0, tokens: ['let', 'saveTimer', '=', 'null;', 'let', 'saveCtrl', '=', 'null;'] },
          ],
          coachTip: 'Coupler Debounce + AbortController évite de recevoir un vieux "Enregistré" après une modification plus récente.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Auto-Save PATCH partiel (Debounce 500ms + Abort)',
        analysisNote: 'Sur modification, envoyez uniquement le champ modifié en PATCH en annulant toute sauvegarde précédente.',
        puzzle: {
          id: 'gp23-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Auto-Save PATCH + Debounce + Abort',
          instruction: 'Implémentez autoSavePatch(patchData) et le debounce sur #titre et #contenu.',
          concepts: ['PATCH', 'Debounce', 'AbortController', 'AbortError'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'autoSavePatch(patchData)', '{'] },
            { indent: 1, tokens: ['saveCtrl?.abort();', 'saveCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['saveState.textContent = "Enregistrement brouillon...";'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1",', '{', 'method:', '"PATCH",', 'headers:', '{ "Content-Type": "application/json" },', 'body:', 'JSON.stringify(patchData),', 'signal:', 'saveCtrl.signal', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['saveState.textContent = "Brouillon sauvegardé (PATCH)";'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'if (err.name !== "AbortError") saveState.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['function', 'planifierSave()', '{', 'clearTimeout(saveTimer);', 'saveTimer = setTimeout(() => autoSavePatch({ title: titre.value, body: contenu.value }), 500);', '}'] },
            { indent: 0, tokens: ['titre.addEventListener("input",', 'planifierSave);', 'contenu.addEventListener("input",', 'planifierSave);'] },
          ],
          coachTip: 'PATCH est idéal pour les brouillons partiels pendant la frappe.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Publication finale PUT (ressource complète + validation)',
        analysisNote: 'Au submit, annulez le timer/PATCH en cours, validez titre + contenu et envoyez la ressource complète en PUT.',
        puzzle: {
          id: 'gp23-s3',
          type: 'puzzle',
          xp: 45,
          title: '3. Validation & PUT complet',
          instruction: 'Assemblez le submit final en PUT.',
          concepts: ['PUT', 'Form Validation', 'clearTimeout()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['form.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();', 'clearTimeout(saveTimer);', 'saveCtrl?.abort();'] },
            { indent: 1, tokens: ['const', 'title', '=', 'titre.value.trim();', 'const', 'body', '=', 'contenu.value.trim();'] },
            { indent: 1, tokens: ['if (title.length < 3 || !body)', '{', 'saveState.textContent = "Titre et contenu requis.";', 'return;', '}'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1",', '{', 'method:', '"PUT",', 'headers:', '{ "Content-Type": "application/json" },', 'body:', 'JSON.stringify({ id: 1, title, body, userId: 1 })', '});'] },
            { indent: 1, tokens: ['saveState.textContent', '=', 'res.ok ? "Article publié (PUT 200)" : `Erreur ${res.status}`;'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'PUT remplace toute la ressource et annule d’abord le timer de brouillon pour éviter un conflit d’ordre.',
        },
      },
    ],
  },
  {
    id: 'guided-testing',
    number: 24,
    title: 'Suite de Tests Fetch (Mock API, Unitaires & Intégration)',
    subtitle:
      'Tester un module DOM + Fetch complet : test unitaire avec vi.spyOn(fetch) et test d’intégration avec Mock API (MSW) vérifiant le DOM.',
    category: 'securite-pro',
    apiLabel: 'Mock API · Tests unitaires · Tests d’intégration · MSW',
    htmlStructure: `<main class="container">
    <h1>Module Testé : Liste Alertes</h1>
    <button id="btnCharger">Charger alertes</button>
    <p id="message" aria-live="polite"></p>
    <ul id="alertes"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Code applicatif à tester (Service + Vue DOM séparés)',
        analysisNote: 'Séparez fetchAlertes() (testable unitairement) de afficherAlertes() (testable en intégration).',
        puzzle: {
          id: 'gp24-s1',
          type: 'puzzle',
          xp: 45,
          title: '1. Module applicatif testable',
          instruction: 'Écrivez fetchAlertes() et afficherAlertes() avec gestion res.ok.',
          concepts: ['Séparation des responsabilités', 'Response.ok', 'replaceChildren()'],
          lines: [
            { indent: 0, tokens: ['export', 'async', 'function', 'fetchAlertes()', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("/api/alerts");'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['return', 'res.json();'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['export', 'async', 'function', 'afficherAlertes()', '{'] },
            { indent: 1, tokens: ['const', 'ul', '=', 'document.querySelector("#alertes");', 'const', 'msg', '=', 'document.querySelector("#message");'] },
            { indent: 1, tokens: ['try', '{', 'const list = await fetchAlertes(); ul.replaceChildren(...list.map(a => { const li = document.createElement("li"); li.textContent = a.label; return li; }));', '}'] },
            { indent: 1, tokens: ['catch', '(e)', '{', 'msg.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Exporter séparément fetchAlertes et afficherAlertes rend les deux niveaux de tests triviaux.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Test Unitaire : Mock globalThis.fetch (cas 200 & 500)',
        analysisNote: 'Vérifiez que fetchAlertes() retourne les données sur 200 et lève Error("HTTP 500") quand res.ok vaut false.',
        puzzle: {
          id: 'gp24-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Tests unitaires (200 OK & 500 Error)',
          instruction: 'Assemblez les deux tests unitaires avec vi.spyOn(globalThis, "fetch").',
          concepts: ['Tests unitaires', 'Mock API', 'expect().rejects'],
          lines: [
            { indent: 0, tokens: ['it("retourne les alertes sur 200",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['vi.spyOn(globalThis,', '"fetch").mockResolvedValueOnce({', 'ok:', 'true,', 'status:', '200,', 'json:', 'async () => [{ label: "Timeout" }]', '});'] },
            { indent: 1, tokens: ['const', 'data', '=', 'await', 'fetchAlertes();'] },
            { indent: 1, tokens: ['expect(data).toHaveLength(1);'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['it("rejette sur HTTP 500",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['vi.spyOn(globalThis,', '"fetch").mockResolvedValueOnce({', 'ok:', 'false,', 'status:', '500', '});'] },
            { indent: 1, tokens: ['await', 'expect(fetchAlertes()).rejects.toThrow("HTTP 500");'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Toujours tester AUSSI le chemin d’erreur (ok: false) dans vos tests unitaires Fetch !',
        },
      },
      {
        stepNumber: 3,
        title: "3. Test d'Intégration : Mock API (MSW) + Vérification DOM",
        analysisNote: 'Interceptez GET /api/alerts avec MSW, appelez afficherAlertes() et vérifiez le texte rendu dans #alertes.',
        puzzle: {
          id: 'gp24-s3',
          type: 'puzzle',
          xp: 55,
          title: "3. Test d'intégration MSW + DOM",
          instruction: 'Assemblez le handler MSW et l’assertion DOM sur #alertes.',
          concepts: ["Tests d'intégration", 'Mock API', 'MSW'],
          lines: [
            { indent: 0, tokens: ['server.use('] },
            { indent: 1, tokens: ['http.get("/api/alerts",', '()', '=>', 'HttpResponse.json([{', 'label:', '"Maintenance"', '}]))'] },
            { indent: 0, tokens: [');'] },
            { indent: 0, tokens: ['await', 'afficherAlertes();'] },
            { indent: 0, tokens: ['expect(document.querySelector("#alertes").textContent).toContain("Maintenance");'] },
          ],
          coachTip: 'Le test d’intégration valide toute la chaîne réelle : fetch → JSON → DOM.',
        },
      },
    ],
  },
];
