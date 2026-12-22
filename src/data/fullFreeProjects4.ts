import { FullFreeProject } from '../types/training';

export const FULL_FREE_PROJECTS_4: FullFreeProject[] = [
  {
    id: 'ff-25-autosave-patch-put',
    number: 25,
    title: 'Auto-Save Brouillon (Debounce + Abort PATCH) & Publication PUT',
    subtitle:
      'Synchronisez un brouillon pendant la frappe via PATCH annulable et validez le document entier via PUT lors du submit final.',
    category: 'fetch-http',
    topics: ['PATCH vs PUT', 'Debounce', 'AbortController', 'Form Validation'],
    htmlStructure: `<main class="container">
    <h1>Éditeur Brouillon</h1>
    <form id="docForm"><input id="title" required><textarea id="body"></textarea><button type="submit">Publier PUT</button></form>
    <p id="saveMsg"></p>
</main>`,
    puzzle: {
      id: 'ffp-25',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Auto-Save PATCH + Publication PUT',
      instruction: 'Reconstruisez l’auto-save debouncé annulable et le PUT final.',
      concepts: ['PATCH', 'PUT', 'Debounce', 'AbortController'],
      targetSectionLabel: 'autosave.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'docForm', '=', 'document.querySelector("#docForm");'] },
        { indent: 0, tokens: ['const', 'titleEl', '=', 'document.querySelector("#title");'] },
        { indent: 0, tokens: ['const', 'bodyEl', '=', 'document.querySelector("#body");'] },
        { indent: 0, tokens: ['const', 'saveMsg', '=', 'document.querySelector("#saveMsg");'] },
        { indent: 0, tokens: ['let', 'timer', '=', 'null;', 'let', 'ctrl', '=', 'null;'] },
        { indent: 0, tokens: ['async', 'function', 'saveDraft(patch)', '{'] },
        { indent: 1, tokens: ['ctrl?.abort();', 'ctrl', '=', 'new', 'AbortController();'] },
        { indent: 1, tokens: ['try', '{'] },
        { indent: 2, tokens: ['const', 'r', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch), signal: ctrl.signal });'] },
        { indent: 2, tokens: ['if (r.ok)', 'saveMsg.textContent = "Brouillon sauvegardé";'] },
        { indent: 1, tokens: ['}', 'catch', '(e)', '{', 'if (e.name !== "AbortError") saveMsg.textContent = e.message;', '}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['titleEl.addEventListener("input",', '()', '=>', '{ clearTimeout(timer); timer = setTimeout(() => saveDraft({ title: titleEl.value }), 450); });'] },
        { indent: 0, tokens: ['docForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
        { indent: 1, tokens: ['e.preventDefault();', 'clearTimeout(timer);', 'ctrl?.abort();'] },
        { indent: 1, tokens: ['const', 'r', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: 1, title: titleEl.value.trim(), body: bodyEl.value.trim(), userId: 1 }) });'] },
        { indent: 1, tokens: ['saveMsg.textContent', '=', 'r.ok ? "Publié (PUT)" : `HTTP ${r.status}`;'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'Toujours annuler le timer et l’AbortController de brouillon au submit pour qu’un vieux PATCH n’écrase jamais la publication PUT.',
    },
  },
  {
    id: 'ff-26-multi-api-settled',
    number: 26,
    title: 'Dashboard Multi-API Résilient (Promise.allSettled + Fallback)',
    subtitle:
      'Chargez 3 endpoints simultanément avec Promise.allSettled et timeout global, en affichant les widgets disponibles même si l’un échoue.',
    category: 'controle-optimisation',
    topics: ['Promise.allSettled', 'AbortSignal.timeout', 'Rendu Partiel', 'Fallback'],
    htmlStructure: `<main class="container">
    <h1>Dashboard Multi-Sources</h1>
    <button id="btnDash">Actualiser tout</button>
    <p id="w1"></p><p id="w2"></p><p id="w3"></p>
</main>`,
    puzzle: {
      id: 'ffp-26',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Agrégation Multi-API Résiliente',
      instruction: 'Assemblez le chargement parallèle Promise.allSettled avec fallbacks individuels.',
      concepts: ['Promise.allSettled()', 'AbortSignal.timeout()', 'Fail-safe UI'],
      targetSectionLabel: 'dashboard-multi.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnDash', '=', 'document.querySelector("#btnDash");'] },
        { indent: 0, tokens: ['const', 'getJson', '=', 'url', '=>', 'fetch(url, { signal: AbortSignal.timeout(4000) }).then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });'] },
        { indent: 0, tokens: ['async', 'function', 'refreshDashboard()', '{'] },
        { indent: 1, tokens: ['const', '[u, p, t]', '=', 'await', 'Promise.allSettled(['] },
        { indent: 2, tokens: ['getJson("https://jsonplaceholder.typicode.com/users/1"),'] },
        { indent: 2, tokens: ['getJson("https://jsonplaceholder.typicode.com/posts?_limit=3"),'] },
        { indent: 2, tokens: ['getJson("https://jsonplaceholder.typicode.com/todos?_limit=3")'] },
        { indent: 1, tokens: [']);'] },
        { indent: 1, tokens: ['document.querySelector("#w1").textContent', '=', 'u.status === "fulfilled" ? u.value.name : "Profil indisponible";'] },
        { indent: 1, tokens: ['document.querySelector("#w2").textContent', '=', 'p.status === "fulfilled" ? `${p.value.length} posts` : "Posts indisponibles";'] },
        { indent: 1, tokens: ['document.querySelector("#w3").textContent', '=', 't.status === "fulfilled" ? `${t.value.length} todos` : "Todos indisponibles";'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnDash.addEventListener("click",', 'refreshDashboard);'] },
      ],
      coachTip:
        'Promise.allSettled évite qu’une seule panne API ne transforme tout votre tableau de bord en écran blanc.',
    },
  },
  {
    id: 'ff-27-offline-sync-queue',
    number: 27,
    title: 'Synchronisation Offline-First (File localStorage + Event online)',
    subtitle:
      'Mettez les requêtes POST en file d’attente dans localStorage hors ligne et rejouez-les automatiquement au retour du réseau (événement online).',
    category: 'controle-optimisation',
    topics: ['navigator.onLine', 'window online', 'localStorage Queue', 'Idempotency-Key'],
    htmlStructure: `<main class="container">
    <h1>File Hors-Ligne Sync</h1>
    <button id="btnAdd">Enregistrer note</button>
    <p id="syncStatus"></p>
</main>`,
    puzzle: {
      id: 'ffp-27',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : Outbox Offline + Replay online',
      instruction: 'Assemblez la file persistante offline et sa vidange séquentielle au retour réseau.',
      concepts: ['navigator.onLine', 'online event', 'localStorage', 'Idempotency-Key'],
      targetSectionLabel: 'offline-outbox.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'syncStatus', '=', 'document.querySelector("#syncStatus");'] },
        { indent: 0, tokens: ['let', 'outbox', '=', 'JSON.parse(localStorage.getItem("outbox"))', '??', '[];'] },
        { indent: 0, tokens: ['function', 'saveOutbox()', '{', 'localStorage.setItem("outbox", JSON.stringify(outbox));', '}'] },
        { indent: 0, tokens: ['async', 'function', 'flushOutbox()', '{'] },
        { indent: 1, tokens: ['if (!navigator.onLine || !outbox.length)', 'return;'] },
        { indent: 1, tokens: ['while (outbox.length)', '{'] },
        { indent: 2, tokens: ['const', 'item', '=', 'outbox[0];'] },
        { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": item.key }, body: JSON.stringify(item.body) });'] },
        { indent: 2, tokens: ['if (!res.ok)', 'break;'] },
        { indent: 2, tokens: ['outbox.shift();', 'saveOutbox();'] },
        { indent: 1, tokens: ['}'] },
        { indent: 1, tokens: ['syncStatus.textContent = `${outbox.length} en attente`;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['document.querySelector("#btnAdd").addEventListener("click",', '()', '=>', '{ outbox.push({ key: crypto.randomUUID(), body: { title: "Note" } }); saveOutbox(); flushOutbox(); });'] },
        { indent: 0, tokens: ['window.addEventListener("online",', 'flushOutbox);'] },
      ],
      coachTip:
        'Retirer l’élément via outbox.shift() uniquement APRÈS res.ok (avec une Idempotency-Key unique) garantit zéro perte et zéro doublon.',
    },
  },
  {
    id: 'ff-28-ndjson-streaming',
    number: 28,
    title: 'Streaming NDJSON / SSE (ReadableStream + Split lignes \\n)',
    subtitle:
      'Décodez un flux continu ligne par ligne (JSON Lines / NDJSON) en conservant le reliquat incomplet entre deux chunks réseau.',
    category: 'binaire-securite-tests',
    topics: ['NDJSON / Streaming', 'ReadableStream', 'TextDecoder', 'Buffer de ligne'],
    htmlStructure: `<main class="container">
    <h1>Flux NDJSON Incrémental</h1>
    <button id="btnNdjson">Lire flux NDJSON</button>
    <ul id="events"></ul>
</main>`,
    puzzle: {
      id: 'ffp-28',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : Parseur Streaming NDJSON',
      instruction: 'Reconstruisez la lecture chunkée avec découpage de lignes sur \\n.',
      concepts: ['ReadableStream', 'TextDecoder', 'NDJSON Buffer', 'JSON.parse()'],
      targetSectionLabel: 'ndjson-stream.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'eventsEl', '=', 'document.querySelector("#events");'] },
        { indent: 0, tokens: ['async', 'function', 'consumeNdjson(url)', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url);'] },
        { indent: 1, tokens: ['if (!res.ok || !res.body)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', 'reader', '=', 'res.body.getReader();', 'const', 'dec', '=', 'new', 'TextDecoder();'] },
        { indent: 1, tokens: ['let', 'remainder', '=', '"";'] },
        { indent: 1, tokens: ['while (true)', '{'] },
        { indent: 2, tokens: ['const', '{ done, value }', '=', 'await', 'reader.read();'] },
        { indent: 2, tokens: ['if (done)', 'break;'] },
        { indent: 2, tokens: ['const', 'lines', '=', '(remainder + dec.decode(value, { stream: true })).split("\\n");'] },
        { indent: 2, tokens: ['remainder', '=', 'lines.pop() ?? "";'] },
        { indent: 2, tokens: ['for', '(const line', 'of', 'lines)', '{', 'if (!line.trim()) continue; const obj = JSON.parse(line); const li = document.createElement("li"); li.textContent = obj.title ?? line; eventsEl.append(li);', '}'] },
        { indent: 1, tokens: ['}'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['document.querySelector("#btnNdjson").addEventListener("click",', '()', '=>', 'consumeNdjson("/api/stream.ndjson").catch(() => {}));'] },
      ],
      coachTip:
        'lines.pop() garde la dernière ligne potentiellement coupée entre deux paquets TCP pour la recoller au chunk suivant !',
    },
  },
  {
    id: 'ff-29-multifile-upload',
    number: 29,
    title: 'Upload Multi-Fichiers FormData + Prévisualisation Blob',
    subtitle:
      'Validez plusieurs fichiers (MIME autorisé + poids max), affichez les miniatures via URL.createObjectURL puis envoyez tout en un seul FormData.',
    category: 'binaire-securite-tests',
    topics: ['FormData multi-files', 'Validation MIME & Taille', 'URL.createObjectURL', 'POST multipart'],
    htmlStructure: `<main class="container">
    <h1>Upload Galerie Multipart</h1>
    <form id="galForm"><input type="file" id="files" multiple accept="image/*"><button type="submit">Envoyer</button></form>
    <p id="galStatus"></p>
</main>`,
    puzzle: {
      id: 'ffp-29',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Multi-Upload FormData validé',
      instruction: 'Assemblez la validation multi-fichiers, l’ajout dans FormData et l’envoi Fetch.',
      concepts: ['FormData', 'FileList', 'Validation', 'POST'],
      targetSectionLabel: 'multi-upload.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'galForm', '=', 'document.querySelector("#galForm");'] },
        { indent: 0, tokens: ['const', 'filesInput', '=', 'document.querySelector("#files");'] },
        { indent: 0, tokens: ['const', 'galStatus', '=', 'document.querySelector("#galStatus");'] },
        { indent: 0, tokens: ['galForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
        { indent: 1, tokens: ['e.preventDefault();'] },
        { indent: 1, tokens: ['const', 'files', '=', 'Array.from(filesInput.files ?? []);'] },
        { indent: 1, tokens: ['const', 'valid', '=', 'files.filter(f', '=>', 'f.type.startsWith("image/") && f.size <= 5_000_000);'] },
        { indent: 1, tokens: ['if (!valid.length)', '{', 'galStatus.textContent = "Aucune image valide (<= 5 Mo).";', 'return;', '}'] },
        { indent: 1, tokens: ['const', 'fd', '=', 'new', 'FormData();'] },
        { indent: 1, tokens: ['valid.forEach(f', '=>', 'fd.append("images", f));'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://httpbin.org/post", { method: "POST", body: fd });'] },
        { indent: 1, tokens: ['galStatus.textContent', '=', 'res.ok ? `${valid.length} fichier(s) envoyé(s)` : `Erreur ${res.status}`;'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'Array.from(FileList) permet d’utiliser .filter() / .every() directement et fd.append("images", f) empile plusieurs fichiers sous la même clé.',
    },
  },
  {
    id: 'ff-30-csv-export-blob',
    number: 30,
    title: 'Export CSV depuis JSON API (Génération Blob & Download)',
    subtitle:
      'Récupérez des données JSON via Fetch, transformez-les en CSV échappé proprement, créez un Blob UTF-8 et déclenchez le téléchargement avant revokeObjectURL.',
    category: 'binaire-securite-tests',
    topics: ['JSON → CSV', 'new Blob()', 'URL.createObjectURL()', 'URL.revokeObjectURL()'],
    htmlStructure: `<main class="container">
    <h1>Exportateur CSV API</h1>
    <button id="btnExport">Exporter en CSV</button>
    <p id="expStatus"></p>
</main>`,
    puzzle: {
      id: 'ffp-30',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Fetch JSON → CSV Blob Download',
      instruction: 'Reconstruisez la récupération API, conversion CSV et téléchargement Blob.',
      concepts: ['fetch()', 'Array.map()', 'Blob', 'URL.revokeObjectURL()'],
      targetSectionLabel: 'export-csv.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnExport', '=', 'document.querySelector("#btnExport");'] },
        { indent: 0, tokens: ['const', 'expStatus', '=', 'document.querySelector("#expStatus");'] },
        { indent: 0, tokens: ['async', 'function', 'exportCsv()', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/users");'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', 'users', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['const', 'lines', '=', '["id,name,email", ...users.map(u => `${u.id},"${u.name}","${u.email}"`)];'] },
        { indent: 1, tokens: ['const', 'blob', '=', 'new', 'Blob([lines.join("\\n")], { type: "text/csv;charset=utf-8;" });'] },
        { indent: 1, tokens: ['const', 'url', '=', 'URL.createObjectURL(blob);'] },
        { indent: 1, tokens: ['const', 'a', '=', 'document.createElement("a");', 'a.href = url;', 'a.download = "users.csv";', 'a.click();'] },
        { indent: 1, tokens: ['URL.revokeObjectURL(url);', 'expStatus.textContent = `${users.length} lignes exportées`;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnExport.addEventListener("click",', '()', '=>', 'exportCsv().catch(e => { expStatus.textContent = e.message; }));'] },
      ],
      coachTip:
        'Après a.click() synchrone, vous pouvez appeler URL.revokeObjectURL(url) tout de suite pour libérer la RAM.',
    },
  },
  {
    id: 'ff-31-graphql-fetch',
    number: 31,
    title: 'Client GraphQL via Fetch (POST + Variables + errors[])',
    subtitle:
      'Interrogez un endpoint GraphQL avec Fetch POST : envoyez { query, variables }, vérifiez res.ok ET le tableau payload.errors propre à GraphQL.',
    category: 'fetch-http',
    topics: ['GraphQL over Fetch', 'POST JSON', 'payload.errors[]', 'Response.ok'],
    htmlStructure: `<main class="container">
    <h1>Client GraphQL Léger</h1>
    <button id="btnGql">Exécuter Query</button>
    <pre id="gqlOut"></pre>
</main>`,
    puzzle: {
      id: 'ffp-31',
      type: 'puzzle',
      xp: 80,
      title: 'Script complet : Wrapper GraphQL sur Fetch',
      instruction: 'Assemblez gqlFetch() gérant à la fois les erreurs HTTP et les erreurs GraphQL.',
      concepts: ['POST', 'JSON.stringify()', 'Response.ok', 'GraphQL errors[]'],
      targetSectionLabel: 'graphql-client.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'gqlOut', '=', 'document.querySelector("#gqlOut");'] },
        { indent: 0, tokens: ['async', 'function', 'gqlFetch(query, variables = {})', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("/graphql", {'] },
        { indent: 2, tokens: ['method:', '"POST",', 'headers:', '{ "Content-Type": "application/json", Accept: "application/json" },'] },
        { indent: 2, tokens: ['body:', 'JSON.stringify({ query, variables })'] },
        { indent: 1, tokens: ['});'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', '{ data, errors }', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['if (errors?.length)', 'throw', 'new', 'Error(errors.map(e => e.message).join(" · "));'] },
        { indent: 1, tokens: ['return', 'data;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['document.querySelector("#btnGql").addEventListener("click",', 'async', '()', '=>', '{ try { const d = await gqlFetch("query($id:ID!){ user(id:$id){ name } }", { id: 1 }); gqlOut.textContent = JSON.stringify(d); } catch (e) { gqlOut.textContent = e.message; } });'] },
      ],
      coachTip:
        'Piège classique GraphQL : le serveur répond souvent HTTP 200 (res.ok === true) même quand la requête GraphQL échoue ! Vérifiez toujours errors?.length.',
    },
  },
  {
    id: 'ff-32-tests-abort-network',
    number: 32,
    title: 'Tests Avancés Fetch : AbortError, Retry & MSW HttpResponse.error()',
    subtitle:
      'Testez les cas limites en production : annulation AbortController, retry après un 503 transitoire puis panne réseau complète simulée via MSW HttpResponse.error().',
    category: 'binaire-securite-tests',
    topics: ['Tests AbortController', 'Tests Retry', 'MSW HttpResponse.error()', 'vi.spyOn()'],
    htmlStructure: `<main class="container">
    <h1>Tests Résilience &amp; Pannes</h1>
    <p id="suiteResult"></p>
</main>`,
    puzzle: {
      id: 'ffp-32',
      type: 'puzzle',
      xp: 95,
      title: 'Script complet : Tests Abort, Retry 503 & MSW Network Error',
      instruction: 'Assemblez les 3 tests de résilience critiques pour vos wrappers Fetch.',
      concepts: ['Tests unitaires', 'MSW HttpResponse.error()', 'AbortError', 'Retry'],
      targetSectionLabel: 'resilience.test.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['it("unit: propage AbortError quand annulé",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['const', 'ctrl', '=', 'new', 'AbortController();', 'ctrl.abort();'] },
        { indent: 1, tokens: ['await', 'expect(fetch("/api/items", { signal: ctrl.signal })).rejects.toMatchObject({ name: "AbortError" });'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['it("unit: réussit au 2e essai après 503",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['vi.spyOn(globalThis, "fetch")'] },
        { indent: 2, tokens: ['.mockResolvedValueOnce({ ok: false, status: 503 })'] },
        { indent: 2, tokens: ['.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: 1 }) });'] },
        { indent: 1, tokens: ['expect(await fetchWithRetry("/api/data", 1)).toEqual({ ok: 1 });'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['it("MSW: gère une coupure réseau totale",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['server.use(http.get("/api/data", ()', '=>', 'HttpResponse.error()));'] },
        { indent: 1, tokens: ['await', 'expect(fetchWithRetry("/api/data", 0)).rejects.toThrow();'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'mockResolvedValueOnce enchaîné vérifie votre boucle de retry, et HttpResponse.error() dans MSW simule une vraie coupure réseau TypeError: Failed to fetch.',
    },
  },
];
