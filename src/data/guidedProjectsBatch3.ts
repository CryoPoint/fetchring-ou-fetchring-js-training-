import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_3: GuidedFullProject[] = [
  {
    id: 'guided-cache-dedup',
    number: 15,
    title: 'Moniteur Devises (Cache TTL + Request Deduplication)',
    subtitle:
      'Éviter les appels redondants avec inFlight Map (Deduplication) et Cache à expiration TTL, plus AbortSignal.timeout.',
    category: 'resilience-cache',
    apiLabel: 'Request Deduplication · Cache TTL · AbortSignal.timeout · Map',
    htmlStructure: `<main class="container">
    <h1>Taux de Change</h1>
    <button id="btnRefresh">Actualiser EUR/USD</button>
    <button id="btnClearCache">Vider le cache</button>
    <p id="sourceInfo"></p>
    <ul id="tauxListe"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM, Cache TTL & Map inFlight',
        analysisNote: 'Séparez le cache de données (avec expiresAt) de la Map des promesses en vol (inFlight).',
        puzzle: {
          id: 'gp15-s1',
          type: 'puzzle',
          xp: 40,
          title: '1. DOM, Cache TTL & inFlight Map',
          instruction: 'Déclarez les deux Maps et la constante TTL_MS = 30000.',
          concepts: ['Map', 'Request Caching', 'Request Deduplication'],
          lines: [
            { indent: 0, tokens: ['const', 'btnRefresh', '=', 'document.querySelector("#btnRefresh");'] },
            { indent: 0, tokens: ['const', 'btnClear', '=', 'document.querySelector("#btnClearCache");'] },
            { indent: 0, tokens: ['const', 'sourceInfo', '=', 'document.querySelector("#sourceInfo");'] },
            { indent: 0, tokens: ['const', 'tauxListe', '=', 'document.querySelector("#tauxListe");'] },
            { indent: 0, tokens: ['const', 'cache', '=', 'new', 'Map();', 'const', 'inFlight', '=', 'new', 'Map();'] },
            { indent: 0, tokens: ['const', 'TTL_MS', '=', '30_000;'] },
          ],
          coachTip: 'cache stocke { data, expiresAt }, tandis que inFlight stocke la Promise en cours.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fonction dedupCachedFetch(url)',
        analysisNote: 'Vérifiez d’abord la fraîcheur du cache, puis inFlight, puis fetch() avec cleanup dans finally().',
        puzzle: {
          id: 'gp15-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Cache TTL + Deduplication',
          instruction: 'Implémentez dedupCachedFetch(url) avec Date.now() < entry.expiresAt.',
          concepts: ['Request Deduplication', 'Cache Invalidation', 'AbortSignal.timeout()', 'finally()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'dedupCachedFetch(url)', '{'] },
            { indent: 1, tokens: ['const', 'hit', '=', 'cache.get(url);'] },
            { indent: 1, tokens: ['if (hit && Date.now() < hit.expiresAt)', '{', 'sourceInfo.textContent = "CACHE HIT";', 'return', 'hit.data;', '}'] },
            { indent: 1, tokens: ['if (inFlight.has(url))', 'return', 'inFlight.get(url);'] },
            { indent: 1, tokens: ['const', 'req', '=', 'fetch(url,', '{', 'signal:', 'AbortSignal.timeout(4000)', '})'] },
            { indent: 2, tokens: ['.then(r', '=>', '{', 'if (!r.ok) throw new Error(`HTTP ${r.status}`);', 'return', 'r.json();', '})'] },
            { indent: 2, tokens: ['.then(data', '=>', '{', 'cache.set(url, { data, expiresAt: Date.now() + TTL_MS });', 'sourceInfo.textContent = "NETWORK FETCH";', 'return', 'data;', '})'] },
            { indent: 2, tokens: ['.finally(()', '=>', 'inFlight.delete(url));'] },
            { indent: 1, tokens: ['inFlight.set(url,', 'req);', 'return', 'req;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Même si 5 composants appellent dedupCachedFetch() à la même milliseconde, 1 seul appel réseau part.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Rendu Object.entries() & Invalidation cache',
        analysisNote: 'Transformez les taux en paires [devise, valeur] via Object.entries() et branchez Vider Cache.',
        puzzle: {
          id: 'gp15-s3',
          type: 'puzzle',
          xp: 40,
          title: '3. Rendu & Cache Invalidation',
          instruction: 'Affichez les devises et reliez les deux boutons.',
          concepts: ['Object.entries()', 'replaceChildren()', 'Cache Invalidation'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerTaux()', '{'] },
            { indent: 1, tokens: ['const', 'data', '=', 'await', 'dedupCachedFetch("https://open.er-api.com/v6/latest/EUR");'] },
            { indent: 1, tokens: ['tauxListe.replaceChildren();'] },
            { indent: 1, tokens: ['for', '(const', '[code, val]', 'of', 'Object.entries(data?.rates ?? {}).slice(0, 6))', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.textContent = `1 EUR = ${val} ${code}`;', 'tauxListe.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnRefresh.addEventListener("click",', 'chargerTaux);'] },
            { indent: 0, tokens: ['btnClear.addEventListener("click",', '()', '=>', '{', 'cache.clear();', 'sourceInfo.textContent = "Cache vidé";', '});'] },
            { indent: 0, tokens: ['chargerTaux();'] },
          ],
          coachTip: 'Object.entries(...).slice(0, 6) permet d’extraire proprement un sous-ensemble d’un dictionnaire JSON.',
        },
      },
    ],
  },
  {
    id: 'guided-retry-backoff',
    number: 16,
    title: 'Passerelle Réservation (Retry + Exponential Backoff)',
    subtitle:
      'Distinguer 4xx (jamais retry) de 5xx (retry exponentiel 2 ** i), AbortSignal.timeout et Idempotency-Key.',
    category: 'resilience-cache',
    apiLabel: 'Retry · Exponential Backoff · 4xx vs 5xx · Idempotency-Key',
    htmlStructure: `<main class="container">
    <h1>Réserver un Créneau</h1>
    <form id="bookingForm">
        <input type="text" id="creneau" placeholder="Ex: Lundi 18h" required>
        <button type="submit" id="btnBook">Confirmer</button>
    </form>
    <p id="journal" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Validation stricte',
        analysisNote: 'Récupérez les éléments DOM et définissez le helper sleep(ms).',
        puzzle: {
          id: 'gp16-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Helper sleep',
          instruction: 'Initialisez les nœuds et le helper asynchrone sleep(ms).',
          concepts: ['querySelector()', 'Promise', 'setTimeout()'],
          lines: [
            { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#bookingForm");'] },
            { indent: 0, tokens: ['const', 'creneauInput', '=', 'document.querySelector("#creneau");'] },
            { indent: 0, tokens: ['const', 'btnBook', '=', 'document.querySelector("#btnBook");'] },
            { indent: 0, tokens: ['const', 'journal', '=', 'document.querySelector("#journal");'] },
            { indent: 0, tokens: ['const', 'sleep', '=', '(ms)', '=>', 'new', 'Promise(r', '=>', 'setTimeout(r, ms));'] },
          ],
          coachTip: 'Préparer sleep(ms) rend la boucle de retry parfaitement lisible.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fonction postWithBackoff (4xx stop vs 5xx retry)',
        analysisNote: 'Si status >= 400 && status < 500 (sauf 429), levez immédiatement sans retry ; sinon attendez 500 * 2 ** i.',
        puzzle: {
          id: 'gp16-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Exponential Backoff intelligent',
          instruction: 'Écrivez postWithBackoff(url, payload, maxRetries).',
          concepts: ['Retry', 'Exponential Backoff', '4xx vs 5xx', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'postWithBackoff(url,', 'payload,', 'maxRetries', '=', '3)', '{'] },
            { indent: 1, tokens: ['const', 'idemKey', '=', 'crypto.randomUUID();'] },
            { indent: 1, tokens: ['for', '(let', 'i = 0;', 'i < maxRetries;', 'i++)', '{'] },
            { indent: 2, tokens: ['try', '{'] },
            { indent: 3, tokens: ['const', 'res', '=', 'await', 'fetch(url,', '{', 'method:', '"POST",', 'headers:', '{ "Content-Type": "application/json", "Idempotency-Key": idemKey },', 'body:', 'JSON.stringify(payload),', 'signal:', 'AbortSignal.timeout(3000)', '});'] },
            { indent: 3, tokens: ['if (res.status >= 400 && res.status < 500 && res.status !== 429)', 'throw', 'new', 'Error(`Erreur client ${res.status}`);'] },
            { indent: 3, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`Erreur serveur ${res.status}`);'] },
            { indent: 3, tokens: ['return', 'res.json();'] },
            { indent: 2, tokens: ['}', 'catch', '(err)', '{'] },
            { indent: 3, tokens: ['if (i === maxRetries - 1 || err.message.startsWith("Erreur client"))', 'throw', 'err;'] },
            { indent: 3, tokens: ['await', 'sleep(500', '*', '2 ** i);'] },
            { indent: 2, tokens: ['}'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Générer idemKey AVANT la boucle garantit que toutes les tentatives portent la même clé d’idempotence.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Soumission avec verrou & retour utilisateur',
        analysisNote: 'Validez la saisie, verrouillez #btnBook et affichez le résultat ou l’erreur finale.',
        puzzle: {
          id: 'gp16-s3',
          type: 'puzzle',
          xp: 40,
          title: '3. Handler submit sécurisé',
          instruction: 'Reliez le formulaire à postWithBackoff().',
          concepts: ['Form Validation', 'finally()', 'textContent'],
          lines: [
            { indent: 0, tokens: ['form.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'slot', '=', 'creneauInput.value.trim();'] },
            { indent: 1, tokens: ['if (!slot)', 'return;'] },
            { indent: 1, tokens: ['btnBook.disabled = true;', 'journal.textContent = "Envoi sécurisé...";'] },
            { indent: 1, tokens: ['try', '{', 'await postWithBackoff("https://jsonplaceholder.typicode.com/posts", { slot });', 'journal.textContent = `Confirmé : ${slot}`;', 'form.reset();', '}'] },
            { indent: 1, tokens: ['catch', '(err)', '{', 'journal.textContent = err.message;', '}', 'finally', '{', 'btnBook.disabled = false;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'finally réactive toujours le bouton, même après échec définitif.',
        },
      },
    ],
  },
  {
    id: 'guided-etag-offline',
    number: 17,
    title: 'Synchroniseur Hors-Ligne (ETag 304 + Network Status)',
    subtitle:
      'Requêtes conditionnelles If-None-Match (304 Not Modified), cache persistant localStorage et détection online/offline.',
    category: 'resilience-cache',
    apiLabel: 'ETag · 304 Not Modified · Conditional Requests · Offline',
    htmlStructure: `<main class="container">
    <h1>Lecteur Offline-First</h1>
    <p id="etatReseau">En ligne</p>
    <button id="btnSync">Synchroniser (ETag)</button>
    <p id="syncLog" aria-live="polite"></p>
    <ul id="items"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & State persistant ETag',
        analysisNote: 'Chargez l’ETag et les dernières données depuis localStorage pour pouvoir afficher immédiatement hors-ligne.',
        puzzle: {
          id: 'gp17-s1',
          type: 'puzzle',
          xp: 40,
          title: '1. DOM & State ETag',
          instruction: 'Initialisez le state avec ETag mémorisé et état réseau navigator.onLine.',
          concepts: ['localStorage', 'navigator.onLine', 'ETag'],
          lines: [
            { indent: 0, tokens: ['const', 'etatReseau', '=', 'document.querySelector("#etatReseau");'] },
            { indent: 0, tokens: ['const', 'btnSync', '=', 'document.querySelector("#btnSync");'] },
            { indent: 0, tokens: ['const', 'syncLog', '=', 'document.querySelector("#syncLog");'] },
            { indent: 0, tokens: ['const', 'itemsEl', '=', 'document.querySelector("#items");'] },
            { indent: 0, tokens: ['let', 'cachedEtag', '=', 'localStorage.getItem("etag")', '??', '"";'] },
            { indent: 0, tokens: ['let', 'cachedItems', '=', 'JSON.parse(localStorage.getItem("offline_items"))', '??', '[];'] },
          ],
          coachTip: 'Avoir cachedItems au démarrage permet un affichage instantané même sans connexion.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Requête conditionnelle If-None-Match & Gestion 304',
        analysisNote: 'Si !navigator.onLine, servez le cache. Sinon envoyez If-None-Match et traitez 304 avant !res.ok.',
        puzzle: {
          id: 'gp17-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Conditional Request & 304 Not Modified',
          instruction: 'Écrivez syncWithEtag() gérant offline, 304 et mise à jour du cache.',
          concepts: ['If-None-Match', 'HTTP 304', 'Response.headers', 'JSON.stringify()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'syncWithEtag()', '{'] },
            { indent: 1, tokens: ['if (!navigator.onLine)', '{', 'syncLog.textContent = "Hors-ligne : cache local affiché.";', 'render(cachedItems);', 'return;', '}'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/todos?_limit=5",', '{', 'headers:', 'cachedEtag ? { "If-None-Match": cachedEtag } : {},', 'signal:', 'AbortSignal.timeout(4000)', '});'] },
            { indent: 1, tokens: ['if (res.status === 304)', '{', 'syncLog.textContent = "304 Not Modified · Cache à jour";', 'render(cachedItems);', 'return;', '}'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['cachedEtag', '=', 'res.headers.get("ETag")', '??', '"";'] },
            { indent: 1, tokens: ['cachedItems', '=', 'await', 'res.json();'] },
            { indent: 1, tokens: ['localStorage.setItem("etag", cachedEtag);'] },
            { indent: 1, tokens: ['localStorage.setItem("offline_items", JSON.stringify(cachedItems));'] },
            { indent: 1, tokens: ['syncLog.textContent = "200 OK · Données rafraîchies";', 'render(cachedItems);'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Attention : res.ok est false pour 304 ! Testez toujours res.status === 304 AVANT if (!res.ok).',
        },
      },
      {
        stepNumber: 3,
        title: '3. Écouteurs online/offline, Rendu DOM & Init',
        analysisNote: 'Mettez à jour #etatReseau en temps réel sur window.online/offline et déclenchez une resynchronisation.',
        puzzle: {
          id: 'gp17-s3',
          type: 'puzzle',
          xp: 40,
          title: '3. Événements réseau & Rendu',
          instruction: 'Rendez les items et branchez les événements online/offline.',
          concepts: ['online / offline events', 'replaceChildren()', 'textContent'],
          lines: [
            { indent: 0, tokens: ['function', 'render(list)', '{', 'itemsEl.replaceChildren(); for (const x of list) { const li = document.createElement("li"); li.textContent = x.title; itemsEl.append(li); }', '}'] },
            { indent: 0, tokens: ['window.addEventListener("online",', '()', '=>', '{', 'etatReseau.textContent = "En ligne";', 'syncWithEtag();', '});'] },
            { indent: 0, tokens: ['window.addEventListener("offline",', '()', '=>', '{', 'etatReseau.textContent = "Hors-ligne";', '});'] },
            { indent: 0, tokens: ['btnSync.addEventListener("click",', 'syncWithEtag);'] },
            { indent: 0, tokens: ['render(cachedItems);', 'syncWithEtag();'] },
          ],
          coachTip: 'Le rendu immédiat du cache + sync en arrière-plan offre une UX ultra fluide.',
        },
      },
    ],
  },
  {
    id: 'guided-queue',
    number: 18,
    title: 'Importateur Batch à Concurrence Bornée (Request Queue)',
    subtitle:
      'Traiter 20 tâches sans saturer le réseau : file d’attente max 3 workers en parallèle, gestion 429 Retry-After et bouton Annuler tout.',
    category: 'resilience-cache',
    apiLabel: 'Request Queue · Rate Limiting (429) · AbortController · Progression',
    htmlStructure: `<main class="container">
    <h1>Importateur Batch</h1>
    <button id="btnLancer">Importer 12 fiches</button>
    <button id="btnAbortAll">Tout annuler</button>
    <p id="progLabel">0 / 12 terminées</p>
    <ul id="logs"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM, Queue & AbortController global',
        analysisNote: 'Préparez la liste d’IDs à importer, le compteur terminé et le contrôleur partagé.',
        puzzle: {
          id: 'gp18-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & File de tâches',
          instruction: 'Déclarez les sélecteurs et la file des 12 IDs.',
          concepts: ['querySelector()', 'Array.from()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'btnLancer', '=', 'document.querySelector("#btnLancer");'] },
            { indent: 0, tokens: ['const', 'btnAbort', '=', 'document.querySelector("#btnAbortAll");'] },
            { indent: 0, tokens: ['const', 'progLabel', '=', 'document.querySelector("#progLabel");'] },
            { indent: 0, tokens: ['const', 'logs', '=', 'document.querySelector("#logs");'] },
            { indent: 0, tokens: ['let', 'queueCtrl', '=', 'null;'] },
          ],
          coachTip: 'Un seul AbortController partagé par les 3 workers permet de couper tout le batch d’un coup.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Worker asynchrone avec gestion 429 Retry-After',
        analysisNote: 'Chaque worker dépile queue.shift(), appelle fetch(signal) et respecte le header Retry-After si status === 429.',
        puzzle: {
          id: 'gp18-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Worker de file d’attente + 429',
          instruction: 'Assemblez le worker de traitement concurrent borné.',
          concepts: ['Request Queue', 'Rate Limiting', 'HTTP 429', 'Response.headers'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'runWorker(queue,', 'signal,', 'onDone)', '{'] },
            { indent: 1, tokens: ['while', '(queue.length > 0 && !signal.aborted)', '{'] },
            { indent: 2, tokens: ['const', 'id', '=', 'queue.shift();'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/posts/${id}`,', '{', 'signal', '});'] },
            { indent: 2, tokens: ['if (res.status === 429)', '{', 'const waitSec = Number(res.headers.get("Retry-After") ?? 1);', 'await new Promise(r => setTimeout(r, waitSec * 1000));', 'queue.unshift(id);', 'continue;', '}'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'item', '=', 'await', 'res.json();', 'onDone(item);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'queue.shift() est sûr en JS mono-thread : deux workers ne prennent jamais le même élément.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Lancer 3 workers via Promise.all & Mise à jour DOM',
        analysisNote: 'Créez 3 workers avec Array.from({ length: 3 }) et attendez-les avec Promise.all().',
        puzzle: {
          id: 'gp18-s3',
          type: 'puzzle',
          xp: 45,
          title: '3. Orchestration 3 workers & Événements',
          instruction: 'Lancez le pool de 3 workers et mettez à jour la progression.',
          concepts: ['Promise.all()', 'Array.from()', 'AbortController.abort()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'startImport()', '{'] },
            { indent: 1, tokens: ['queueCtrl?.abort();', 'queueCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['logs.replaceChildren();', 'let done = 0;'] },
            { indent: 1, tokens: ['const', 'queue', '=', 'Array.from({ length: 12 },', '(_, i)', '=>', 'i + 1);'] },
            { indent: 1, tokens: ['const', 'onDone', '=', '(item)', '=>', '{', 'done++;', 'progLabel.textContent = `${done} / 12 terminées`;', 'const li = document.createElement("li"); li.textContent = item.title; logs.append(li);', '};'] },
            { indent: 1, tokens: ['const', 'workers', '=', 'Array.from({ length: 3 },', '()', '=>', 'runWorker(queue, queueCtrl.signal, onDone));'] },
            { indent: 1, tokens: ['await', 'Promise.all(workers).catch(e', '=>', '{', 'if (e.name !== "AbortError") progLabel.textContent = e.message;', '});'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnLancer.addEventListener("click",', 'startImport);'] },
            { indent: 0, tokens: ['btnAbort.addEventListener("click",', '()', '=>', 'queueCtrl?.abort());'] },
          ],
          coachTip: '3 workers en parallèle maximisent le débit tout en évitant les blocages 429.',
        },
      },
    ],
  },
  {
    id: 'guided-blob',
    number: 19,
    title: 'Téléchargeur de Rapports Binaire (Response.blob + Abort)',
    subtitle:
      'Télécharger un fichier binaire avec Response.blob(), vérifier res.ok & content-type, annuler avec AbortController et nettoyer Blob URL.',
    category: 'resilience-cache',
    apiLabel: 'Response.blob() · URL.createObjectURL · AbortController · Cleanup',
    htmlStructure: `<main class="container">
    <h1>Export & Aperçu Binaire</h1>
    <button id="btnDownload">Télécharger document</button>
    <button id="btnCancel">Annuler</button>
    <p id="status" aria-live="polite"></p>
    <a id="downloadLink" hidden>Enregistrer le fichier</a>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Contrôleur',
        analysisNote: 'Capturez les boutons, #status et #downloadLink puis préparez blobUrl et dlCtrl.',
        puzzle: {
          id: 'gp19-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Références Blob',
          instruction: 'Déclarez les constantes DOM et variables d’état.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'btnDl', '=', 'document.querySelector("#btnDownload");'] },
            { indent: 0, tokens: ['const', 'btnCancel', '=', 'document.querySelector("#btnCancel");'] },
            { indent: 0, tokens: ['const', 'statusEl', '=', 'document.querySelector("#status");'] },
            { indent: 0, tokens: ['const', 'link', '=', 'document.querySelector("#downloadLink");'] },
            { indent: 0, tokens: ['let', 'dlCtrl', '=', 'null;', 'let', 'lastBlobUrl', '=', 'null;'] },
          ],
          coachTip: 'Mémoriser lastBlobUrl est indispensable pour le libérer au téléchargement suivant.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fetch binaire, res.blob() & Libération mémoire',
        analysisNote: 'Vérifiez res.ok, lisez await res.blob(), révoquez l’ancien ObjectURL et exposez le lien.',
        puzzle: {
          id: 'gp19-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Response.blob() + Abort + Cleanup',
          instruction: 'Implémentez telechargerFichier() avec gestion AbortError.',
          concepts: ['Response.blob()', 'URL.createObjectURL()', 'URL.revokeObjectURL()', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'telechargerFichier()', '{'] },
            { indent: 1, tokens: ['dlCtrl?.abort();', 'dlCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['statusEl.textContent = "Téléchargement...";', 'link.hidden = true;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1",', '{', 'signal:', 'AbortSignal.any([dlCtrl.signal, AbortSignal.timeout(8000)])', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'blob', '=', 'await', 'res.blob();'] },
            { indent: 2, tokens: ['if (lastBlobUrl)', 'URL.revokeObjectURL(lastBlobUrl);'] },
            { indent: 2, tokens: ['lastBlobUrl', '=', 'URL.createObjectURL(blob);'] },
            { indent: 2, tokens: ['link.href = lastBlobUrl;', 'link.download = "rapport.json";', 'link.hidden = false;'] },
            { indent: 2, tokens: ['statusEl.textContent', '=', '`Prêt (${blob.size} octets)`;'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'statusEl.textContent = err.name === "AbortError" ? "Téléchargement annulé." : err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnDl.addEventListener("click",', 'telechargerFichier);'] },
            { indent: 0, tokens: ['btnCancel.addEventListener("click",', '()', '=>', 'dlCtrl?.abort());'] },
          ],
          coachTip: 'blob.size donne la taille exacte en octets avant même que l’utilisateur ne clique sur le lien.',
        },
      },
    ],
  },
];
