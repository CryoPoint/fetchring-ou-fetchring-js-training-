import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_9: GuidedFullProject[] = [
  {
    id: 'guided-cascade-selects',
    number: 50,
    title: 'Sélecteurs en Cascade (Pays → Régions → Villes + Abort + Cache)',
    subtitle:
      'Charger un second <select> dépendant du premier en annulant toute requête précédente et en mettant en cache les choix déjà visités.',
    category: 'recherche-abort',
    apiLabel: 'Cascade Selects · AbortController · Map Cache · Option DOM',
    htmlStructure: `<main class="container">
    <h1>Sélecteurs Dépendants</h1>
    <select id="country"><option value="FR">France</option><option value="MA">Maroc</option></select>
    <select id="city" disabled><option>Choisir une ville...</option></select>
    <p id="geoStatus"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM, Cache & Contrôleur',
        analysisNote: 'Capturez #country, #city, #geoStatus et préparez cityCache + cityCtrl.',
        puzzle: {
          id: 'gp50-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & Cache Cascade',
          instruction: 'Initialisez les constantes et la Map.',
          concepts: ['querySelector()', 'Map', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'countryEl', '=', 'document.querySelector("#country");'] },
            { indent: 0, tokens: ['const', 'cityEl', '=', 'document.querySelector("#city");'] },
            { indent: 0, tokens: ['const', 'geoStatus', '=', 'document.querySelector("#geoStatus");'] },
            { indent: 0, tokens: ['const', 'cityCache', '=', 'new', 'Map();', 'let', 'cityCtrl', '=', 'null;'] },
          ],
          coachTip: 'Le cache rend le retour vers un pays déjà sélectionné immédiat.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Chargement annulable & Remplissage <option> XSS-safe',
        analysisNote: 'Désactivez #city pendant le fetch, annulez cityCtrl, puis remplissez via new Option(label, value).',
        puzzle: {
          id: 'gp50-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Fetch Cascade + new Option()',
          instruction: 'Assemblez loadCities(code) et le listener change sur #country.',
          concepts: ['AbortController', 'AbortError', 'replaceChildren()', 'new Option()'],
          lines: [
            { indent: 0, tokens: ['function', 'fillCities(list)', '{', 'cityEl.replaceChildren(...list.map(c => new Option(c.name, c.id))); cityEl.disabled = false;', '}'] },
            { indent: 0, tokens: ['async', 'function', 'loadCities(code)', '{'] },
            { indent: 1, tokens: ['if (cityCache.has(code))', '{', 'fillCities(cityCache.get(code)); return;', '}'] },
            { indent: 1, tokens: ['cityCtrl?.abort();', 'cityCtrl', '=', 'new', 'AbortController();', 'cityEl.disabled = true;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`/api/cities?country=${encodeURIComponent(code)}`, { signal: cityCtrl.signal });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'cities', '=', 'await', 'res.json();', 'cityCache.set(code, cities);', 'fillCities(cities);'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name !== "AbortError") geoStatus.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['countryEl.addEventListener("change",', 'e', '=>', 'loadCities(e.target.value));'] },
          ],
          coachTip: 'new Option(text, value) crée une balise <option> proprement sans innerHTML.',
        },
      },
    ],
  },
  {
    id: 'guided-protected-images',
    number: 51,
    title: 'Images Privées via Fetch (Bearer + res.blob() + revokeObjectURL)',
    subtitle:
      'Charger une image protégée par Authorization: Bearer (impossible via <img src> direct) en utilisant fetch() + Response.blob().',
    category: 'securite-pro',
    apiLabel: 'Authorization Bearer · Response.blob() · img.onload revokeObjectURL',
    htmlStructure: `<main class="container">
    <h1>Visionneuse Document Privé</h1>
    <button id="btnImg">Charger document privé</button>
    <img id="previewImg" alt="Aperçu sécurisé">
    <p id="imgMsg"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Fetch authentifié Blob & Nettoyage ObjectURL au onload',
        analysisNote: 'Passez Authorization: Bearer, vérifiez res.ok et content-type image/, convertissez via res.blob() et libérez dans img.onload.',
        puzzle: {
          id: 'gp51-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Image Privée Bearer + Blob',
          instruction: 'Assemblez loadProtectedImage(url, token) avec nettoyage mémoire.',
          concepts: ['Authorization', 'Response.blob()', 'URL.createObjectURL()', 'URL.revokeObjectURL()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnImg', '=', 'document.querySelector("#btnImg");'] },
            { indent: 0, tokens: ['const', 'previewImg', '=', 'document.querySelector("#previewImg");'] },
            { indent: 0, tokens: ['const', 'imgMsg', '=', 'document.querySelector("#imgMsg");'] },
            { indent: 0, tokens: ['async', 'function', 'loadProtectedImage(url, token)', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(6000) });'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['const', 'blob', '=', 'await', 'res.blob();'] },
            { indent: 1, tokens: ['const', 'objUrl', '=', 'URL.createObjectURL(blob);'] },
            { indent: 1, tokens: ['previewImg.onload', '=', '()', '=>', 'URL.revokeObjectURL(objUrl);'] },
            { indent: 1, tokens: ['previewImg.src', '=', 'objUrl;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnImg.addEventListener("click",', '()', '=>', 'loadProtectedImage("/api/private/scan.png", "jwt-token").catch(e => { imgMsg.textContent = e.message; }));'] },
          ],
          coachTip: 'Une balise <img> ne peut pas envoyer d’en-tête Authorization : passer par fetch + res.blob() résout ce besoin.',
        },
      },
    ],
  },
  {
    id: 'guided-json-import-validator',
    number: 52,
    title: 'Importateur Fichier JSON Local + Sync API Bulk POST',
    subtitle:
      'Lire un fichier .json choisi par l’utilisateur (file.text()), valider son schéma JSON.parse + filtres et envoyer le lot validé via Fetch.',
    category: 'dom-crud',
    apiLabel: 'file.text() · JSON Validation · POST Bulk · Error Handling',
    htmlStructure: `<main class="container">
    <h1>Import JSON &amp; Synchronisation</h1>
    <input type="file" id="jsonFile" accept=".json">
    <button id="btnImport">Valider &amp; Importer</button>
    <p id="impStatus"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Lecture file.text(), Validation Schéma & POST Bulk',
        analysisNote: 'Vérifiez l’extension/taille, parsez dans try/catch, validez chaque entrée et envoyez en POST JSON.',
        puzzle: {
          id: 'gp52-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Parse, Validate & POST Bulk',
          instruction: 'Assemblez l’importateur JSON sécurisé.',
          concepts: ['file.text()', 'JSON.parse()', 'Data Validation', 'POST'],
          lines: [
            { indent: 0, tokens: ['const', 'jsonFile', '=', 'document.querySelector("#jsonFile");'] },
            { indent: 0, tokens: ['const', 'btnImport', '=', 'document.querySelector("#btnImport");'] },
            { indent: 0, tokens: ['const', 'impStatus', '=', 'document.querySelector("#impStatus");'] },
            { indent: 0, tokens: ['btnImport.addEventListener("click",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['const', 'f', '=', 'jsonFile.files?.[0];', 'if (!f || f.size > 1_000_000) { impStatus.textContent = "Fichier JSON <= 1 Mo requis."; return; }'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'parsed', '=', 'JSON.parse(await f.text());'] },
            { indent: 2, tokens: ['const', 'clean', '=', '(Array.isArray(parsed) ? parsed : []).filter(x => x && typeof x.title === "string");'] },
            { indent: 2, tokens: ['if (!clean.length)', 'throw', 'new', 'Error("Aucune entrée valide trouvée.");'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items: clean }) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['impStatus.textContent', '=', '`${clean.length} éléments importés !`;'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'impStatus.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Valider le JSON en local avant le POST empêche d’envoyer des données corrompues au serveur.',
        },
      },
    ],
  },
  {
    id: 'guided-broadcast-cache-sync',
    number: 53,
    title: 'Synchronisation Cache Multi-Onglets (BroadcastChannel + Fetch)',
    subtitle:
      'Notifier les autres onglets ouverts dès qu’une mutation POST réussit afin qu’ils invalident leur cache et rechargent automatiquement.',
    category: 'resilience-cache',
    apiLabel: 'BroadcastChannel · Cache Invalidation · POST + GET Refresh',
    htmlStructure: `<main class="container">
    <h1>Sync Multi-Onglets</h1>
    <button id="btnMutate">Créer &amp; Diffuser</button>
    <p id="bcMsg"></p>
    <ul id="bcList"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Canal BroadcastChannel + Invalidation Cache & Reload',
        analysisNote: 'Créez new BroadcastChannel("tasks_sync"), diffusez postMessage("refresh") après POST et rechargez à la réception.',
        puzzle: {
          id: 'gp53-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. BroadcastChannel + Cache Invalidation',
          instruction: 'Assemblez loadList(), la mutation POST et l’écouteur BroadcastChannel.',
          concepts: ['BroadcastChannel', 'Cache Invalidation', 'POST', 'GET'],
          lines: [
            { indent: 0, tokens: ['const', 'btnMutate', '=', 'document.querySelector("#btnMutate");'] },
            { indent: 0, tokens: ['const', 'bcMsg', '=', 'document.querySelector("#bcMsg");'] },
            { indent: 0, tokens: ['const', 'bcList', '=', 'document.querySelector("#bcList");'] },
            { indent: 0, tokens: ['const', 'channel', '=', 'new', 'BroadcastChannel("tasks_sync");', 'let', 'cached', '=', 'null;'] },
            { indent: 0, tokens: ['async', 'function', 'loadList(force = false)', '{'] },
            { indent: 1, tokens: ['if (cached && !force)', 'return', 'cached;'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/todos?_limit=4");'] },
            { indent: 1, tokens: ['cached', '=', 'await', 'res.json();', 'bcList.replaceChildren(...cached.map(t => { const li = document.createElement("li"); li.textContent = t.title; return li; }));'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['channel.addEventListener("message",', 'e', '=>', '{ if (e.data === "refresh") { cached = null; bcMsg.textContent = "Sync autre onglet"; loadList(true); } });'] },
            { indent: 0, tokens: ['btnMutate.addEventListener("click",', 'async', '()', '=>', '{ await fetch("https://jsonplaceholder.typicode.com/todos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "Nouvelle" }) }); cached = null; channel.postMessage("refresh"); loadList(true); });'] },
            { indent: 0, tokens: ['loadList();'] },
          ],
          coachTip: 'BroadcastChannel synchronise instantanément tous les onglets d’un même navigateur sans WebSocket.',
        },
      },
    ],
  },
  {
    id: 'guided-worker-pool',
    number: 54,
    title: 'Pool de Workers Fetch Borné (Concurrence Max 3 + Promise.all)',
    subtitle:
      'Traiter 20 URLs avec au maximum 3 requêtes Fetch simultanées grâce à un pool de workers asynchrones partagé.',
    category: 'recherche-abort',
    apiLabel: 'Concurrency Pool · Max 3 Workers · Promise.all · AbortSignal',
    htmlStructure: `<main class="container">
    <h1>Pool Parallèle Borné (Max 3)</h1>
    <button id="btnPool">Lancer 9 requêtes (3 workers)</button>
    <p id="poolStatus"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Implémenter runPool(urls, concurrency)',
        analysisNote: 'Créez N workers qui consomment un index partagé idx++ jusqu’à épuisement du tableau.',
        puzzle: {
          id: 'gp54-s1',
          type: 'puzzle',
          xp: 60,
          title: '1. Pool de Concurrence Fetch',
          instruction: 'Assemblez runPool(urls, limit) et le bouton de lancement.',
          concepts: ['Worker Pool', 'Promise.all()', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnPool', '=', 'document.querySelector("#btnPool");'] },
            { indent: 0, tokens: ['const', 'poolStatus', '=', 'document.querySelector("#poolStatus");'] },
            { indent: 0, tokens: ['async', 'function', 'runPool(urls, limit = 3)', '{'] },
            { indent: 1, tokens: ['const', 'results', '=', 'new', 'Array(urls.length);', 'let', 'idx', '=', '0;'] },
            { indent: 1, tokens: ['async', 'function', 'worker()', '{'] },
            { indent: 2, tokens: ['while (idx < urls.length)', '{', 'const cur = idx++; const res = await fetch(urls[cur], { signal: AbortSignal.timeout(4000) }); results[cur] = res.ok ? await res.json() : null;', '}'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['await', 'Promise.all(Array.from({ length: Math.min(limit, urls.length) }, worker));'] },
            { indent: 1, tokens: ['return', 'results;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnPool.addEventListener("click",', 'async', '()', '=>', '{ const urls = Array.from({ length: 9 }, (_, i) => `https://jsonplaceholder.typicode.com/todos/${i + 1}`); const data = await runPool(urls, 3); poolStatus.textContent = `${data.filter(Boolean).length}/9 terminées`; });'] },
          ],
          coachTip: 'Ce patron à 8 lignes remplace p-limit sans aucune dépendance et préserve l’ordre exact dans results[cur].',
        },
      },
    ],
  },
  {
    id: 'guided-chained-geo-weather',
    number: 55,
    title: 'Chaînage Séquentiel + Parallèle (Géocodage → Météo & Pays)',
    subtitle:
      'Taper une ville : valider → Géocodage séquentiel (URLSearchParams + AbortController) → puis appel parallèle Promise.allSettled Météo + Infos Pays.',
    category: 'recherche-abort',
    apiLabel: 'Sequential + Parallel · Open-Meteo · REST Countries · AbortController',
    htmlStructure: `<main class="container">
    <h1>Météo &amp; Pays Chaînés</h1>
    <form id="cityForm"><input id="cityName" placeholder="Ex: Lyon" required><button type="submit">Chercher</button></form>
    <p id="weatherOut"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Contrôleur',
        analysisNote: 'Capturez le formulaire, #cityName, #weatherOut et déclarez geoCtrl.',
        puzzle: {
          id: 'gp55-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & AbortController',
          instruction: 'Initialisez les références DOM et geoCtrl.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'cityForm', '=', 'document.querySelector("#cityForm");'] },
            { indent: 0, tokens: ['const', 'cityInput', '=', 'document.querySelector("#cityName");'] },
            { indent: 0, tokens: ['const', 'weatherOut', '=', 'document.querySelector("#weatherOut");'] },
            { indent: 0, tokens: ['let', 'geoCtrl', '=', 'null;'] },
          ],
          coachTip: 'Une nouvelle recherche de ville annulera tout le pipeline (géocodage + météo).',
        },
      },
      {
        stepNumber: 2,
        title: '2. Étape A (Géocodage) → Étape B (Promise.allSettled)',
        analysisNote: 'Validez la ville, cherchez lat/lon via Open-Meteo Geocoding, puis lancez météo + pays en parallèle.',
        puzzle: {
          id: 'gp55-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Pipeline Séquentiel puis Parallèle',
          instruction: 'Assemblez searchCityWeather(city) avec URLSearchParams et Promise.allSettled.',
          concepts: ['Sequential + Parallel', 'Promise.allSettled()', 'URLSearchParams', 'AbortSignal.any()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'searchCityWeather(city)', '{'] },
            { indent: 1, tokens: ['geoCtrl?.abort();', 'geoCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['const', 'signal', '=', 'AbortSignal.any([geoCtrl.signal, AbortSignal.timeout(5000)]);'] },
            { indent: 1, tokens: ['const', 'geoRes', '=', 'await', 'fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: city, count: "1" })}`, { signal });'] },
            { indent: 1, tokens: ['const', '{ results }', '=', 'await', 'geoRes.json();', 'const', 'hit', '=', 'results?.[0];', 'if (!hit) throw new Error("Ville introuvable");'] },
            { indent: 1, tokens: ['const', '[wRes, cRes]', '=', 'await', 'Promise.allSettled(['] },
            { indent: 2, tokens: ['fetch(`https://api.open-meteo.com/v1/forecast?latitude=${hit.latitude}&longitude=${hit.longitude}&current_weather=true`, { signal }).then(r => r.json()),'] },
            { indent: 2, tokens: ['fetch(`https://restcountries.com/v3.1/alpha/${hit.country_code}`, { signal }).then(r => r.json())'] },
            { indent: 1, tokens: [']);'] },
            { indent: 1, tokens: ['const', 'temp', '=', 'wRes.status === "fulfilled" ? `${wRes.value.current_weather?.temperature}°C` : "?";'] },
            { indent: 1, tokens: ['weatherOut.textContent', '=', '`${hit.name} (${hit.country}) · ${temp}`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['cityForm.addEventListener("submit",', 'e', '=>', '{ e.preventDefault(); const c = cityInput.value.trim(); if (c.length >= 2) searchCityWeather(c).catch(err => { if (err.name !== "AbortError") weatherOut.textContent = err.message; }); });'] },
          ],
          coachTip: 'Partager le même signal AbortSignal.any() entre les requêtes séquentielles et parallèles garantit une annulation propre.',
        },
      },
    ],
  },
  {
    id: 'guided-testing-complete-suite',
    number: 56,
    title: 'Harnais Tests Pro (AbortError, Retry 503 & MSW Network Error)',
    subtitle:
      'Écrire une suite de tests complète vérifiant l’annulation AbortController, la reprise après HTTP 503 et une coupure réseau MSW.',
    category: 'securite-pro',
    apiLabel: 'Tests Unitaires · AbortError · Retry 503 · MSW HttpResponse.error()',
    htmlStructure: `<main class="container">
    <h1>Suite Tests Résilience</h1>
    <p id="suiteOut"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Test Unitaire AbortController & Retry 503',
        analysisNote: 'Vérifiez avec vi.spyOn(fetch) que le client propage AbortError et réessaie sur 503.',
        puzzle: {
          id: 'gp56-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Tests Unitaires Abort & Retry',
          instruction: 'Assemblez les deux assertions unitaires sur AbortError et retry 503.',
          concepts: ['vi.spyOn()', 'AbortError', 'Retry'],
          lines: [
            { indent: 0, tokens: ['it("propage AbortError",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['const', 'ctrl', '=', 'new', 'AbortController();', 'ctrl.abort();'] },
            { indent: 1, tokens: ['await', 'expect(fetch("/api/data", { signal: ctrl.signal })).rejects.toMatchObject({ name: "AbortError" });'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['it("réessaye après 503",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({ ok: false, status: 503 }).mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: 1 }) });'] },
            { indent: 1, tokens: ['expect(await fetchWithRetry("/api/data", 1)).toEqual({ ok: 1 });'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'mockResolvedValueOnce chaîné simule exactement une panne transitoire suivie d’une guérison.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Test Intégration MSW : Coupure Réseau & 429',
        analysisNote: 'Utilisez HttpResponse.error() de MSW pour vérifier le comportement de votre UI hors-ligne.',
        puzzle: {
          id: 'gp56-s2',
          type: 'puzzle',
          xp: 50,
          title: '2. Test MSW Coupure Réseau',
          instruction: 'Assemblez le test MSW avec HttpResponse.error() et assertion DOM.',
          concepts: ['MSW', 'HttpResponse.error()', "Tests d'intégration"],
          lines: [
            { indent: 0, tokens: ['it("affiche erreur réseau via MSW",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['server.use(http.get("/api/data", ()', '=>', 'HttpResponse.error()));'] },
            { indent: 1, tokens: ['await', 'loadWidget();'] },
            { indent: 1, tokens: ['expect(document.querySelector("#suiteOut").textContent).toContain("réseau");'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Félicitations ! Vous avez couvert les 56 projets HTML → JS de fond en comble.',
        },
      },
    ],
  },
];
