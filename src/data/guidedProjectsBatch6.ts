import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_6: GuidedFullProject[] = [
  {
    id: 'guided-pagination-math',
    number: 29,
    title: 'Tableau Paginé & Calculs Complets (Offset + X-Total-Count)',
    subtitle:
      'Calculer offset = (page - 1) * limit, totalPages = Math.ceil(total / limit), plage X–Y et verrouiller Précédent/Suivant.',
    category: 'resilience-cache',
    apiLabel: 'Pagination Math · offset · Math.ceil · X-Total-Count',
    htmlStructure: `<main class="container">
    <h1>Catalogue Paginé</h1>
    <ul id="rows"></ul>
    <p id="pageInfo"></p>
    <button id="prev">Précédent</button>
    <button id="next">Suivant</button>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & État de pagination',
        analysisNote: 'Capturez les boutons, #rows, #pageInfo et déclarez page, limit et totalPages.',
        puzzle: {
          id: 'gp29-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & State Pagination',
          instruction: 'Initialisez les références DOM et les compteurs de page.',
          concepts: ['querySelector()', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'rows', '=', 'document.querySelector("#rows");'] },
            { indent: 0, tokens: ['const', 'pageInfo', '=', 'document.querySelector("#pageInfo");'] },
            { indent: 0, tokens: ['const', 'prevBtn', '=', 'document.querySelector("#prev");'] },
            { indent: 0, tokens: ['const', 'nextBtn', '=', 'document.querySelector("#next");'] },
            { indent: 0, tokens: ['let', 'page', '=', '1;', 'const', 'limit', '=', '10;', 'let', 'totalPages', '=', '1;'] },
          ],
          coachTip: 'Toujours stocker page et limit dans le state pour piloter les requêtes API.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fetch paginé + Calculs offset / Math.ceil / Bornes',
        analysisNote: 'Calculez offset, envoyez _start/_limit avec AbortController, lisez X-Total-Count et mettez à jour prevBtn/nextBtn.',
        puzzle: {
          id: 'gp29-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Calculs Pagination & Fetch',
          instruction: 'Assemblez chargerPage(target) avec AbortController et tous les calculs.',
          concepts: ['offset', 'Math.ceil()', 'X-Total-Count', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['let', 'pageCtrl', '=', 'null;'] },
            { indent: 0, tokens: ['async', 'function', 'chargerPage(target)', '{'] },
            { indent: 1, tokens: ['pageCtrl?.abort();', 'pageCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['page', '=', 'Math.max(1, target);'] },
            { indent: 1, tokens: ['const', 'offset', '=', '(page - 1) * limit;'] },
            { indent: 1, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({ _start: String(offset), _limit: String(limit) });'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/posts?${qs}`, { signal: pageCtrl.signal });'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['const', 'total', '=', 'Number(res.headers.get("X-Total-Count")', '??', '100);'] },
            { indent: 1, tokens: ['totalPages', '=', 'Math.max(1, Math.ceil(total / limit));'] },
            { indent: 1, tokens: ['const', 'items', '=', 'await', 'res.json();'] },
            { indent: 1, tokens: ['const', 'start', '=', 'total === 0 ? 0 : offset + 1;'] },
            { indent: 1, tokens: ['const', 'end', '=', 'Math.min(offset + items.length, total);'] },
            { indent: 1, tokens: ['pageInfo.textContent', '=', '`Page ${page}/${totalPages} (${start}–${end} sur ${total})`;'] },
            { indent: 1, tokens: ['prevBtn.disabled', '=', 'page <= 1;', 'nextBtn.disabled', '=', 'page >= totalPages;'] },
            { indent: 1, tokens: ['rows.replaceChildren(...items.map(i', '=>', '{ const li = document.createElement("li"); li.textContent = i.title; return li; }));'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'offset = (page - 1) * limit et Math.ceil(total / limit) évitent toute page coupée.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Événements & Initialisation',
        analysisNote: 'Branchez Précédent, Suivant et chargez la page 1.',
        puzzle: {
          id: 'gp29-s3',
          type: 'puzzle',
          xp: 30,
          title: '3. Listeners & Init',
          instruction: 'Reliez les clics de pagination et lancez chargerPage(1).',
          concepts: ['addEventListener()', 'Initialisation'],
          lines: [
            { indent: 0, tokens: ['prevBtn.addEventListener("click",', '()', '=>', 'chargerPage(page - 1).catch(() => {}));'] },
            { indent: 0, tokens: ['nextBtn.addEventListener("click",', '()', '=>', 'chargerPage(page + 1).catch(() => {}));'] },
            { indent: 0, tokens: ['chargerPage(1);'] },
          ],
          coachTip: 'Le bouton Suivant s’arrête automatiquement quand page >= totalPages.',
        },
      },
    ],
  },
  {
    id: 'guided-cursor-pagination',
    number: 30,
    title: 'Synchronisation par Curseur (Boucle while + Garde maxPages)',
    subtitle:
      'Collecter des flux API liés par nextCursor avec boucle while, AbortSignal.timeout et protection contre les boucles infinies.',
    category: 'resilience-cache',
    apiLabel: 'Cursor Pagination · while · AbortSignal.timeout · Garde maxPages',
    htmlStructure: `<main class="container">
    <h1>Collecteur Curseur API</h1>
    <button id="btnSync">Synchroniser</button>
    <p id="syncMeta"></p>
    <ul id="eventList"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM',
        analysisNote: 'Capturez le bouton #btnSync, le compteur #syncMeta et la liste #eventList.',
        puzzle: {
          id: 'gp30-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. Constantes DOM',
          instruction: 'Sélectionnez les éléments DOM du collecteur.',
          concepts: ['querySelector()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnSync', '=', 'document.querySelector("#btnSync");'] },
            { indent: 0, tokens: ['const', 'syncMeta', '=', 'document.querySelector("#syncMeta");'] },
            { indent: 0, tokens: ['const', 'eventList', '=', 'document.querySelector("#eventList");'] },
          ],
          coachTip: 'Toujours isoler le DOM avant la boucle réseau.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Boucle while sur nextCursor avec garde maxPages',
        analysisNote: 'Itérez tant que cursor !== null et pages < maxPages, validez res.ok et mettez à jour cursor = nextCursor ?? null.',
        puzzle: {
          id: 'gp30-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Boucle Curseur sécurisée',
          instruction: 'Assemblez syncAll(maxPages) avec URLSearchParams et AbortSignal.timeout.',
          concepts: ['while', 'Cursor Pagination', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'syncAll(maxPages = 5)', '{'] },
            { indent: 1, tokens: ['let', 'cursor', '=', '"";', 'let', 'pages', '=', '0;', 'const', 'all', '=', '[];'] },
            { indent: 1, tokens: ['while', '(cursor !== null && pages < maxPages)', '{'] },
            { indent: 2, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({ cursor, limit: "20" });'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`/api/events?${qs}`, { signal: AbortSignal.timeout(4000) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', '{ items, nextCursor }', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['all.push(...(Array.isArray(items) ? items : []));'] },
            { indent: 2, tokens: ['cursor', '=', 'nextCursor ?? null;', 'pages++;'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['return', 'all;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'La garde pages < maxPages protège le navigateur si l’API renvoie un curseur cyclique.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Rendu sécurisé & Événement',
        analysisNote: 'Affichez les items reçus dans #eventList via textContent.',
        puzzle: {
          id: 'gp30-s3',
          type: 'puzzle',
          xp: 35,
          title: '3. Rendu & Click',
          instruction: 'Branchez #btnSync et affichez les éléments synchronisés.',
          concepts: ['replaceChildren()', 'textContent'],
          lines: [
            { indent: 0, tokens: ['btnSync.addEventListener("click",', 'async', '()', '=>', '{'] },
            { indent: 1, tokens: ['try', '{', 'const list = await syncAll(); syncMeta.textContent = `${list.length} récupérés`; eventList.replaceChildren(...list.map(x => { const li = document.createElement("li"); li.textContent = x.title; return li; }));', '}'] },
            { indent: 1, tokens: ['catch', '(e)', '{', 'syncMeta.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Validation d’erreur dans catch() pour prévenir l’utilisateur sans crash.',
        },
      },
    ],
  },
  {
    id: 'guided-graphql',
    number: 31,
    title: 'Client GraphQL via Fetch (Query + Variables + errors[])',
    subtitle:
      'Interroger une API GraphQL en POST JSON, valider res.ok ET le tableau payload.errors[] retourné même en HTTP 200.',
    category: 'securite-pro',
    apiLabel: 'GraphQL POST · Variables · errors[] Validation · AbortController',
    htmlStructure: `<main class="container">
    <h1>Explorateur GraphQL</h1>
    <form id="gqlForm">
        <input id="userId" type="number" min="1" value="1" required>
        <button type="submit">Exécuter Query</button>
    </form>
    <p id="gqlErr" aria-live="polite"></p>
    <pre id="gqlData"></pre>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Contrôleur',
        analysisNote: 'Capturez le formulaire, #userId, #gqlErr, #gqlData et déclarez gqlCtrl.',
        puzzle: {
          id: 'gp31-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & AbortController',
          instruction: 'Initialisez les sélecteurs et gqlCtrl.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'gqlForm', '=', 'document.querySelector("#gqlForm");'] },
            { indent: 0, tokens: ['const', 'userIdInput', '=', 'document.querySelector("#userId");'] },
            { indent: 0, tokens: ['const', 'gqlErr', '=', 'document.querySelector("#gqlErr");'] },
            { indent: 0, tokens: ['const', 'gqlData', '=', 'document.querySelector("#gqlData");'] },
            { indent: 0, tokens: ['let', 'gqlCtrl', '=', 'null;'] },
          ],
          coachTip: 'Annuler la query précédente évite d’afficher les résultats d’un ancien ID.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fonction gqlRequest() vérifiant res.ok ET json.errors',
        analysisNote: 'Envoyez { query, variables } en POST JSON et levez une erreur si !res.ok ou si errors?.length > 0.',
        puzzle: {
          id: 'gp31-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Wrapper GraphQL sur Fetch',
          instruction: 'Assemblez gqlRequest(query, variables) avec validation complète.',
          concepts: ['POST', 'JSON.stringify()', 'GraphQL errors[]', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'gqlRequest(query, variables)', '{'] },
            { indent: 1, tokens: ['gqlCtrl?.abort();', 'gqlCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['const', 'signal', '=', 'AbortSignal.any([gqlCtrl.signal, AbortSignal.timeout(5000)]);'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("/graphql", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ query, variables }), signal });'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['const', '{ data, errors }', '=', 'await', 'res.json();'] },
            { indent: 1, tokens: ['if (Array.isArray(errors) && errors.length)', 'throw', 'new', 'Error(errors.map(e => e.message).join(" · "));'] },
            { indent: 1, tokens: ['return', 'data;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Une API GraphQL renvoie souvent HTTP 200 avec { errors: [...] } : vérifier !res.ok seul ne suffit pas !',
        },
      },
      {
        stepNumber: 3,
        title: '3. Validation formulaire & Rendu',
        analysisNote: 'Validez que l’ID est > 0, exécutez la query et affichez data via JSON.stringify.',
        puzzle: {
          id: 'gp31-s3',
          type: 'puzzle',
          xp: 40,
          title: '3. Submit & Affichage',
          instruction: 'Validez #userId et affichez la réponse GraphQL.',
          concepts: ['Form Validation', 'AbortError', 'textContent'],
          lines: [
            { indent: 0, tokens: ['gqlForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();', 'const', 'id', '=', 'Number(userIdInput.value);'] },
            { indent: 1, tokens: ['if (!Number.isInteger(id) || id < 1)', '{', 'gqlErr.textContent = "ID entier >= 1 requis.";', 'return;', '}'] },
            { indent: 1, tokens: ['try', '{', 'const d = await gqlRequest("query($id:ID!){ user(id:$id){ id name } }", { id }); gqlErr.textContent = ""; gqlData.textContent = JSON.stringify(d, null, 2);', '}'] },
            { indent: 1, tokens: ['catch', '(err)', '{', 'if (err.name !== "AbortError") gqlErr.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Number.isInteger(id) bloque toute entrée flottante ou NaN avant l’envoi réseau.',
        },
      },
    ],
  },
  {
    id: 'guided-offline-outbox',
    number: 32,
    title: 'File d’Attente Offline-First (localStorage + Event online)',
    subtitle:
      'Stocker les mutations en attente hors-ligne avec Idempotency-Key et les rejouer dans l’ordre au retour de la connexion.',
    category: 'resilience-cache',
    apiLabel: 'navigator.onLine · window online · Outbox Queue · Idempotency-Key',
    htmlStructure: `<main class="container">
    <h1>Outbox Offline-First</h1>
    <form id="noteForm"><input id="noteTxt" required><button type="submit">Enregistrer</button></form>
    <p id="netBadge"></p>
    <p id="queueCount">0 en attente</p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Outbox persistante',
        analysisNote: 'Capturez les éléments et restaurez outbox depuis localStorage.',
        puzzle: {
          id: 'gp32-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & Outbox localStorage',
          instruction: 'Initialisez le DOM et le tableau outbox.',
          concepts: ['querySelector()', 'localStorage', '??'],
          lines: [
            { indent: 0, tokens: ['const', 'noteForm', '=', 'document.querySelector("#noteForm");'] },
            { indent: 0, tokens: ['const', 'noteTxt', '=', 'document.querySelector("#noteTxt");'] },
            { indent: 0, tokens: ['const', 'netBadge', '=', 'document.querySelector("#netBadge");'] },
            { indent: 0, tokens: ['const', 'queueCount', '=', 'document.querySelector("#queueCount");'] },
            { indent: 0, tokens: ['let', 'outbox', '=', 'JSON.parse(localStorage.getItem("outbox_v1"))', '??', '[];'] },
          ],
          coachTip: 'Stocker les requêtes non envoyées dans localStorage survit même au rechargement de l’onglet.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Vidange séquentielle flushOutbox() avec Idempotency-Key',
        analysisNote: 'Tant que navigator.onLine et outbox.length > 0, envoyez outbox[0] avec POST et ne faites outbox.shift() que si res.ok.',
        puzzle: {
          id: 'gp32-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Replay Séquentiel & Persistance',
          instruction: 'Écrivez saveOutbox(), majUi() et flushOutbox().',
          concepts: ['navigator.onLine', 'Idempotency-Key', 'Response.ok'],
          lines: [
            { indent: 0, tokens: ['function', 'majUi()', '{', 'netBadge.textContent = navigator.onLine ? "En ligne" : "Hors ligne"; queueCount.textContent = `${outbox.length} en attente`;', '}'] },
            { indent: 0, tokens: ['async', 'function', 'flushOutbox()', '{'] },
            { indent: 1, tokens: ['if (!navigator.onLine || !outbox.length)', 'return;'] },
            { indent: 1, tokens: ['while (outbox.length)', '{'] },
            { indent: 2, tokens: ['const', 'item', '=', 'outbox[0];'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": item.key }, body: JSON.stringify(item.payload), signal: AbortSignal.timeout(4000) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'break;'] },
            { indent: 2, tokens: ['outbox.shift();', 'localStorage.setItem("outbox_v1", JSON.stringify(outbox));'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['majUi();'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Si une erreur survient à mi-parcours, break préserve l’ordre exact des requêtes restantes.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Submit validé, événements online/offline & Init',
        analysisNote: 'Validez #noteTxt, ajoutez à outbox avec crypto.randomUUID(), puis écoutez online/offline.',
        puzzle: {
          id: 'gp32-s3',
          type: 'puzzle',
          xp: 40,
          title: '3. Submit & Événements réseau',
          instruction: 'Branchez le formulaire, window online/offline et lancez majUi() + flushOutbox().',
          concepts: ['crypto.randomUUID()', 'online event', 'Form Validation'],
          lines: [
            { indent: 0, tokens: ['noteForm.addEventListener("submit",', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();', 'const', 'txt', '=', 'noteTxt.value.trim();'] },
            { indent: 1, tokens: ['if (txt.length < 2)', 'return;'] },
            { indent: 1, tokens: ['outbox.push({ key: crypto.randomUUID(), payload: { title: txt } });'] },
            { indent: 1, tokens: ['localStorage.setItem("outbox_v1", JSON.stringify(outbox));', 'noteForm.reset();', 'majUi();', 'flushOutbox().catch(() => {});'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['window.addEventListener("online",', '()', '=>', 'flushOutbox().catch(() => {}));'] },
            { indent: 0, tokens: ['window.addEventListener("offline",', 'majUi);', 'majUi();', 'flushOutbox().catch(() => {});'] },
          ],
          coachTip: 'L’événement online relance automatiquement les envois dès que le Wi-Fi revient.',
        },
      },
    ],
  },
  {
    id: 'guided-csv-export',
    number: 33,
    title: 'Import / Export CSV via Fetch (Response.text + Blob Download)',
    subtitle:
      'Transformer un JSON API en fichier CSV téléchargeable avec Blob + URL.revokeObjectURL et importer un CSV distant via Response.text().',
    category: 'dom-crud',
    apiLabel: 'Response.text() · new Blob() · CSV Parser · URL.revokeObjectURL',
    htmlStructure: `<main class="container">
    <h1>Export &amp; Parse CSV</h1>
    <button id="btnExport">Télécharger CSV</button>
    <p id="csvStatus"></p>
    <ul id="preview"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM',
        analysisNote: 'Sélectionnez #btnExport, #csvStatus et #preview.',
        puzzle: {
          id: 'gp33-s1',
          type: 'puzzle',
          xp: 25,
          title: '1. Constantes DOM',
          instruction: 'Capturez les 3 nœuds HTML.',
          concepts: ['querySelector()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnExport', '=', 'document.querySelector("#btnExport");'] },
            { indent: 0, tokens: ['const', 'csvStatus', '=', 'document.querySelector("#csvStatus");'] },
            { indent: 0, tokens: ['const', 'preview', '=', 'document.querySelector("#preview");'] },
          ],
          coachTip: 'Structure DOM minimale avant le pipeline Fetch → CSV → Blob.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Charger JSON validé → Générer CSV → Télécharger Blob',
        analysisNote: 'Récupérez les utilisateurs avec timeout, échappez les guillemets CSV, créez un Blob text/csv et révoquez l’URL après clic.',
        puzzle: {
          id: 'gp33-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Fetch + Génération Blob CSV',
          instruction: 'Assemblez exportUsersCsv() avec échappement CSV et Blob.',
          concepts: ['AbortSignal.timeout()', 'Blob', 'URL.createObjectURL()', 'URL.revokeObjectURL()'],
          lines: [
            { indent: 0, tokens: ['const', 'csvCell', '=', 'v', '=>', '`"${String(v ?? "").replaceAll(\'"\', \'""\')}"`;'] },
            { indent: 0, tokens: ['async', 'function', 'exportUsersCsv()', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/users", { signal: AbortSignal.timeout(5000) });'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['const', 'users', '=', 'await', 'res.json();'] },
            { indent: 1, tokens: ['const', 'rows', '=', '["id,name,email", ...users.map(u => [u.id, csvCell(u.name), csvCell(u.email)].join(","))];'] },
            { indent: 1, tokens: ['const', 'blob', '=', 'new', 'Blob([rows.join("\\n")], { type: "text/csv;charset=utf-8;" });'] },
            { indent: 1, tokens: ['const', 'href', '=', 'URL.createObjectURL(blob);'] },
            { indent: 1, tokens: ['const', 'a', '=', 'document.createElement("a");', 'a.href = href;', 'a.download = "users.csv";', 'a.click();'] },
            { indent: 1, tokens: ['URL.revokeObjectURL(href);'] },
            { indent: 1, tokens: ['csvStatus.textContent', '=', '`${users.length} lignes exportées`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnExport.addEventListener("click",', '()', '=>', 'exportUsersCsv().catch(e => { csvStatus.textContent = e.message; }));'] },
          ],
          coachTip: 'Échapper les guillemets via .replaceAll(\'"\', \'""\') empêche les virgules dans les noms de casser les colonnes CSV.',
        },
      },
    ],
  },
  {
    id: 'guided-ndjson-stream',
    number: 34,
    title: 'Streaming NDJSON Incrémental (ReadableStream + Split \\n)',
    subtitle:
      'Décoder des objets JSON envoyés en flux continu ligne par ligne sans bloquer la fin de la réponse.',
    category: 'recherche-abort',
    apiLabel: 'NDJSON · ReadableStream · TextDecoder · AbortController',
    htmlStructure: `<main class="container">
    <h1>Flux NDJSON Temps Réel</h1>
    <button id="btnStart">Démarrer flux</button>
    <button id="btnAbort">Couper</button>
    <p id="streamInfo"></p>
    <ul id="feed"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Contrôleur',
        analysisNote: 'Capturez les boutons, #streamInfo, #feed et déclarez ctrl.',
        puzzle: {
          id: 'gp34-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & AbortController',
          instruction: 'Initialisez les références DOM et ctrl.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'btnStart', '=', 'document.querySelector("#btnStart");'] },
            { indent: 0, tokens: ['const', 'btnAbort', '=', 'document.querySelector("#btnAbort");'] },
            { indent: 0, tokens: ['const', 'streamInfo', '=', 'document.querySelector("#streamInfo");'] },
            { indent: 0, tokens: ['const', 'feed', '=', 'document.querySelector("#feed");'] },
            { indent: 0, tokens: ['let', 'ctrl', '=', 'null;'] },
          ],
          coachTip: 'Pouvoir couper un flux infini via AbortController évite toute fuite réseau.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Lecture ReadableStream + Découpage de lignes \\n',
        analysisNote: 'Gardez le reliquat de ligne coupé entre chunks, décodez en UTF-8 et parsez chaque ligne complète en JSON.',
        puzzle: {
          id: 'gp34-s2',
          type: 'puzzle',
          xp: 65,
          title: '2. Parseur NDJSON chunké',
          instruction: 'Assemblez startNdjson() avec remainder, TextDecoder et AbortError.',
          concepts: ['ReadableStream', 'getReader()', 'TextDecoder', 'AbortError'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'startNdjson()', '{'] },
            { indent: 1, tokens: ['ctrl?.abort();', 'ctrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("/api/events.ndjson", { signal: ctrl.signal });'] },
            { indent: 2, tokens: ['if (!res.ok || !res.body)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'reader', '=', 'res.body.getReader();', 'const', 'dec', '=', 'new', 'TextDecoder();'] },
            { indent: 2, tokens: ['let', 'remainder', '=', '"";'] },
            { indent: 2, tokens: ['while (true)', '{'] },
            { indent: 3, tokens: ['const', '{ done, value }', '=', 'await', 'reader.read();'] },
            { indent: 3, tokens: ['if (done)', 'break;'] },
            { indent: 3, tokens: ['const', 'lines', '=', '(remainder + dec.decode(value, { stream: true })).split("\\n");'] },
            { indent: 3, tokens: ['remainder', '=', 'lines.pop() ?? "";'] },
            { indent: 3, tokens: ['for', '(const l', 'of', 'lines)', '{', 'if (!l.trim()) continue; const obj = JSON.parse(l); const li = document.createElement("li"); li.textContent = obj.event ?? l; feed.append(li);', '}'] },
            { indent: 2, tokens: ['}'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name !== "AbortError") streamInfo.textContent = e.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnStart.addEventListener("click",', 'startNdjson);', 'btnAbort.addEventListener("click",', '()', '=>', 'ctrl?.abort());'] },
          ],
          coachTip: 'Cette technique permet d’afficher des résultats IA ou logs temps réel ligne par ligne sans attendre la fin du flux.',
        },
      },
    ],
  },
  {
    id: 'guided-polling-visibility',
    number: 35,
    title: 'Polling Adaptatif (Pause Onglet Caché + Abort + Backoff)',
    subtitle:
      'Interroger un statut de tâche périodiquement sans setInterval chevauchant, en mettant en pause si l’onglet est caché et en stoppant dès DONE.',
    category: 'resilience-cache',
    apiLabel: 'Adaptive Polling · visibilitychange · AbortController · Backoff',
    htmlStructure: `<main class="container">
    <h1>Suivi Job Asynchrone (Polling)</h1>
    <button id="btnWatch">Suivre le job</button>
    <button id="btnStopWatch">Arrêter</button>
    <p id="jobState">Inactif</p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & État du polling',
        analysisNote: 'Capturez les boutons, #jobState et déclarez timer + pollCtrl.',
        puzzle: {
          id: 'gp35-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. DOM & État Polling',
          instruction: 'Initialisez les constantes et contrôleurs de polling.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'btnWatch', '=', 'document.querySelector("#btnWatch");'] },
            { indent: 0, tokens: ['const', 'btnStop', '=', 'document.querySelector("#btnStopWatch");'] },
            { indent: 0, tokens: ['const', 'jobState', '=', 'document.querySelector("#jobState");'] },
            { indent: 0, tokens: ['let', 'pollTimer', '=', 'null;', 'let', 'pollCtrl', '=', 'null;', 'let', 'delayMs', '=', '1500;'] },
          ],
          coachTip: 'Toujours préférer setTimeout récursif à setInterval pour éviter les requêtes qui se chevauchent.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Boucle pollOnce() avec pause visibilityState & backoff',
        analysisNote: 'Si document.hidden, ne pas appeler Fetch ; sinon appeler avec AbortSignal.any, stopper sur status === "DONE", ou replanifier.',
        puzzle: {
          id: 'gp35-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Polling intelligent + Visibility',
          instruction: 'Assemblez stopPolling() et pollOnce() avec AbortSignal.any.',
          concepts: ['setTimeout()', 'visibilitychange', 'AbortSignal.any()', 'Exponential Backoff'],
          lines: [
            { indent: 0, tokens: ['function', 'stopPolling()', '{', 'clearTimeout(pollTimer);', 'pollCtrl?.abort();', '}'] },
            { indent: 0, tokens: ['async', 'function', 'pollOnce()', '{'] },
            { indent: 1, tokens: ['if (document.visibilityState === "hidden")', 'return;'] },
            { indent: 1, tokens: ['pollCtrl?.abort();', 'pollCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("/api/jobs/42", { signal: AbortSignal.any([pollCtrl.signal, AbortSignal.timeout(3000)]) });'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', '{ status }', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['jobState.textContent = `Statut: ${status}`;'] },
            { indent: 2, tokens: ['if (status === "DONE")', 'return;', 'delayMs = 1500;'] },
            { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name === "AbortError") return; delayMs = Math.min(delayMs * 2, 15_000);', '}'] },
            { indent: 1, tokens: ['pollTimer', '=', 'setTimeout(pollOnce, delayMs);'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnWatch.addEventListener("click",', 'pollOnce);', 'btnStop.addEventListener("click",', 'stopPolling);'] },
          ],
          coachTip: 'Le backoff progressif sur erreur (jusqu’à 15s) évite de saturer un backend en difficulté.',
        },
      },
    ],
  },
];
