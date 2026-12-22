import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_5: GuidedFullProject[] = [
  {
    id: 'guided-clone-bodyused',
    number: 25,
    title: 'Inspecteur Double Lecture (Response.clone & bodyUsed)',
    subtitle:
      'Lire une réponse à la fois pour un logger/cache texte et pour l’UI JSON grâce à res.clone() et res.bodyUsed, sans jamais déclencher "body stream already read".',
    category: 'securite-pro',
    apiLabel: 'Response.clone() · res.bodyUsed · Double lecture · JSON',
    htmlStructure: `<main class="container">
    <h1>Inspecteur Double Lecture</h1>
    <button id="btnInspect">Charger &amp; Logger</button>
    <p id="streamInfo"></p>
    <pre id="rawLog"></pre>
    <ul id="items"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM',
        analysisNote: 'Capturez le bouton #btnInspect, l’indicateur #streamInfo, le log brut #rawLog et la liste #items.',
        puzzle: {
          id: 'gp25-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. Constantes DOM',
          instruction: 'Déclarez les 4 références DOM de l’inspecteur.',
          concepts: ['querySelector()', 'const'],
          lines: [
            { indent: 0, tokens: ['const', 'btnInspect', '=', 'document.querySelector("#btnInspect");'] },
            { indent: 0, tokens: ['const', 'streamInfo', '=', 'document.querySelector("#streamInfo");'] },
            { indent: 0, tokens: ['const', 'rawLog', '=', 'document.querySelector("#rawLog");'] },
            { indent: 0, tokens: ['const', 'items', '=', 'document.querySelector("#items");'] },
          ],
          coachTip: 'Toujours isoler les sélecteurs DOM en haut du script.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Cloner la Response avant consommation (clone & bodyUsed)',
        analysisNote: 'Vérifiez res.bodyUsed, clonez la réponse avec res.clone() avant d’appeler res.text() et res.json() en parallèle.',
        puzzle: {
          id: 'gp25-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Response.clone() & Double lecture',
          instruction: 'Utilisez res.clone() pour logger le texte brut tout en parsant le JSON.',
          concepts: ['Response.clone()', 'res.bodyUsed', 'Response.text()', 'Response.json()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerEtLogger()', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/todos?_limit=4");'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['if (res.bodyUsed)', 'throw', 'new', 'Error("Flux déjà consommé");'] },
            { indent: 1, tokens: ['const', 'resClone', '=', 'res.clone();'] },
            { indent: 1, tokens: ['const', '[rawText, data]', '=', 'await', 'Promise.all([resClone.text(), res.json()]);'] },
            { indent: 1, tokens: ['streamInfo.textContent', '=', '`bodyUsed après lecture: ${res.bodyUsed}`;'] },
            { indent: 1, tokens: ['rawLog.textContent', '=', 'rawText.slice(0, 180);'] },
            { indent: 1, tokens: ['items.replaceChildren(...data.map(t', '=>', '{', 'const li = document.createElement("li"); li.textContent = t.title; return li;', '}));'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnInspect.addEventListener("click",', '()', '=>', 'chargerEtLogger().catch(e => { streamInfo.textContent = e.message; }));'] },
          ],
          distractors: ['res.json(); res.text();'],
          coachTip: 'Un flux Response ne peut être lu qu’une seule fois. res.clone() doit toujours être appelé AVANT res.json() ou res.text().',
        },
      },
    ],
  },
  {
    id: 'guided-arraybuffer-formdata',
    number: 26,
    title: 'Décodeur Binaire & Multipart (arrayBuffer & Response.formData)',
    subtitle:
      'Inspecter les octets bruts d’un fichier via Response.arrayBuffer() + DataView (signature Magic Bytes) et décoder une réponse multipart via Response.formData().',
    category: 'resilience-cache',
    apiLabel: 'Response.arrayBuffer() · Uint8Array · Response.formData()',
    htmlStructure: `<main class="container">
    <h1>Analyseur Binaire &amp; Multipart</h1>
    <button id="btnBytes">Lire octets (arrayBuffer)</button>
    <button id="btnMultipart">Tester Response.formData()</button>
    <p id="hexOut"></p>
    <p id="formOut"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM',
        analysisNote: 'Sélectionnez les deux boutons et les deux zones de résultat texte.',
        puzzle: {
          id: 'gp26-s1',
          type: 'puzzle',
          xp: 30,
          title: '1. Constantes DOM',
          instruction: 'Capturez #btnBytes, #btnMultipart, #hexOut et #formOut.',
          concepts: ['querySelector()'],
          lines: [
            { indent: 0, tokens: ['const', 'btnBytes', '=', 'document.querySelector("#btnBytes");'] },
            { indent: 0, tokens: ['const', 'btnMultipart', '=', 'document.querySelector("#btnMultipart");'] },
            { indent: 0, tokens: ['const', 'hexOut', '=', 'document.querySelector("#hexOut");'] },
            { indent: 0, tokens: ['const', 'formOut', '=', 'document.querySelector("#formOut");'] },
          ],
          coachTip: 'Chaque bouton déclenchera une méthode de lecture Response spécialisée.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Lire les octets bruts avec Response.arrayBuffer()',
        analysisNote: 'Récupérez un Buffer binaire avec res.arrayBuffer(), créez un Uint8Array et affichez les 4 premiers octets en hexadécimal.',
        puzzle: {
          id: 'gp26-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Response.arrayBuffer() & Magic Bytes',
          instruction: 'Assemblez lireOctets() avec res.arrayBuffer() et Uint8Array.',
          concepts: ['Response.arrayBuffer()', 'Uint8Array', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'lireOctets()', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1",', '{', 'signal:', 'AbortSignal.timeout(4000)', '});'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['const', 'buffer', '=', 'await', 'res.arrayBuffer();'] },
            { indent: 1, tokens: ['const', 'bytes', '=', 'new', 'Uint8Array(buffer);'] },
            { indent: 1, tokens: ['const', 'hex', '=', 'Array.from(bytes.slice(0, 4),', 'b', '=>', 'b.toString(16).padStart(2, "0")).join(" ");'] },
            { indent: 1, tokens: ['hexOut.textContent', '=', '`${buffer.byteLength} octets · Magic: ${hex}`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnBytes.addEventListener("click",', '()', '=>', 'lireOctets().catch(e => { hexOut.textContent = e.message; }));'] },
          ],
          coachTip: 'res.arrayBuffer() est indispensable pour vérifier la signature binaire réelle (PNG, PDF, WAV) ou déchiffrer côté client.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Décoder une réponse encodée avec Response.formData()',
        analysisNote: 'Montrez comment lire une réponse application/x-www-form-urlencoded ou multipart/form-data via res.formData().',
        puzzle: {
          id: 'gp26-s3',
          type: 'puzzle',
          xp: 50,
          title: '3. Response.formData()',
          instruction: 'Parsez une Response contenant des champs formulaire via await res.formData().',
          concepts: ['Response.formData()', 'URLSearchParams', 'new Response()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'lireFormDataResponse()', '{'] },
            { indent: 1, tokens: ['const', 'payload', '=', 'new', 'URLSearchParams({', 'fighter:', '"Zola",', 'round:', '"3"', '});'] },
            { indent: 1, tokens: ['const', 'res', '=', 'new', 'Response(payload,', '{', 'headers:', '{ "Content-Type": "application/x-www-form-urlencoded" }', '});'] },
            { indent: 1, tokens: ['const', 'fd', '=', 'await', 'res.formData();'] },
            { indent: 1, tokens: ['formOut.textContent', '=', '`Combattant: ${fd.get("fighter")} · Round ${fd.get("round")}`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnMultipart.addEventListener("click",', 'lireFormDataResponse);'] },
          ],
          coachTip: 'symétrique de l’envoi FormData, res.formData() permet de recevoir des champs et fichiers envoyés par un Service Worker ou un serveur.',
        },
      },
    ],
  },
  {
    id: 'guided-readable-stream',
    number: 27,
    title: 'Téléchargement Streamé (ReadableStream + getReader + Progress)',
    subtitle:
      'Lire le flux HTTP morceau par morceau via res.body.getReader(), décoder avec TextDecoder, mettre à jour une barre de progression et annuler en plein flux.',
    category: 'recherche-abort',
    apiLabel: 'ReadableStream · getReader() · TextDecoder · AbortController',
    htmlStructure: `<main class="container">
    <h1>Moniteur de Streaming HTTP</h1>
    <button id="btnStart">Lancer Stream</button>
    <button id="btnStop">Stopper</button>
    <progress id="progBar" value="0" max="100"></progress>
    <p id="bytesInfo">0 octet reçu</p>
    <pre id="streamPreview"></pre>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Contrôleur de flux',
        analysisNote: 'Capturez les contrôles HTML et initialisez streamCtrl = null.',
        puzzle: {
          id: 'gp27-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & AbortController',
          instruction: 'Déclarez les références DOM et le contrôleur.',
          concepts: ['querySelector()', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'btnStart', '=', 'document.querySelector("#btnStart");'] },
            { indent: 0, tokens: ['const', 'btnStop', '=', 'document.querySelector("#btnStop");'] },
            { indent: 0, tokens: ['const', 'progBar', '=', 'document.querySelector("#progBar");'] },
            { indent: 0, tokens: ['const', 'bytesInfo', '=', 'document.querySelector("#bytesInfo");'] },
            { indent: 0, tokens: ['const', 'streamPreview', '=', 'document.querySelector("#streamPreview");'] },
            { indent: 0, tokens: ['let', 'streamCtrl', '=', 'null;'] },
          ],
          coachTip: 'Le bouton #btnStop annulera le reader en plein téléchargement.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Boucle ReadableStream (getReader + TextDecoder + Progress)',
        analysisNote: 'Lisez Content-Length, bouclez sur await reader.read(), décodez chaque chunk avec TextDecoder({ stream: true }) et alimentez #progBar.',
        puzzle: {
          id: 'gp27-s2',
          type: 'puzzle',
          xp: 65,
          title: '2. Lecture chunk par chunk',
          instruction: 'Assemblez lancerStream() avec res.body.getReader() et TextDecoder.',
          concepts: ['ReadableStream', 'getReader()', 'TextDecoder', 'AbortError'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'lancerStream()', '{'] },
            { indent: 1, tokens: ['streamCtrl?.abort();', 'streamCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts",', '{', 'signal:', 'streamCtrl.signal', '});'] },
            { indent: 2, tokens: ['if (!res.ok || !res.body)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'total', '=', 'Number(res.headers.get("content-length")', '??', '0);'] },
            { indent: 2, tokens: ['const', 'reader', '=', 'res.body.getReader();', 'const', 'decoder', '=', 'new', 'TextDecoder();'] },
            { indent: 2, tokens: ['let', 'received', '=', '0;', 'let', 'text', '=', '"";'] },
            { indent: 2, tokens: ['while', '(true)', '{'] },
            { indent: 3, tokens: ['const', '{ done, value }', '=', 'await', 'reader.read();'] },
            { indent: 3, tokens: ['if (done)', 'break;'] },
            { indent: 3, tokens: ['received', '+=', 'value.length;'] },
            { indent: 3, tokens: ['text', '+=', 'decoder.decode(value,', '{ stream: true });'] },
            { indent: 3, tokens: ['if (total > 0)', 'progBar.value', '=', 'Math.round((received / total) * 100);'] },
            { indent: 3, tokens: ['bytesInfo.textContent', '=', '`${received} octets reçus`;'] },
            { indent: 2, tokens: ['}'] },
            { indent: 2, tokens: ['streamPreview.textContent', '=', 'text.slice(0, 220);'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'if (err.name === "AbortError") bytesInfo.textContent = "Stream annulé";', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnStart.addEventListener("click",', 'lancerStream);'] },
            { indent: 0, tokens: ['btnStop.addEventListener("click",', '()', '=>', 'streamCtrl?.abort());'] },
          ],
          coachTip: 'TextDecoder.decode(value, { stream: true }) évite de couper un caractère UTF-8 multi-octets à cheval sur deux chunks !',
        },
      },
    ],
  },
  {
    id: 'guided-integrity-duplex',
    number: 28,
    title: 'Sécurité SRI (integrity) & Streaming Upload (duplex: "half")',
    subtitle:
      'Vérifier l’empreinte cryptographique d’une ressource distante avec integrity et envoyer un flux ReadableStream en requête POST via duplex: "half".',
    category: 'securite-pro',
    apiLabel: 'integrity (SRI) · duplex: "half" · ReadableStream Upload',
    htmlStructure: `<main class="container">
    <h1>Intégrité SRI &amp; Upload Stream</h1>
    <button id="btnSri">Fetch avec integrity</button>
    <button id="btnStreamUp">Upload duplex: "half"</button>
    <p id="sriStatus"></p>
    <p id="upStatus"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Fetch sécurisé par integrity (SRI)',
        analysisNote: 'Capturez les boutons/statuts et configurez fetch() avec l’option integrity: "sha256-..." qui rejette si le fichier distant a été altéré.',
        puzzle: {
          id: 'gp28-s1',
          type: 'puzzle',
          xp: 50,
          title: '1. DOM & Subresource Integrity',
          instruction: 'Configurez fetch() avec integrity et interceptez une corruption éventuelle.',
          concepts: ['querySelector()', 'integrity', 'try / catch'],
          lines: [
            { indent: 0, tokens: ['const', 'btnSri', '=', 'document.querySelector("#btnSri");'] },
            { indent: 0, tokens: ['const', 'btnStreamUp', '=', 'document.querySelector("#btnStreamUp");'] },
            { indent: 0, tokens: ['const', 'sriStatus', '=', 'document.querySelector("#sriStatus");'] },
            { indent: 0, tokens: ['const', 'upStatus', '=', 'document.querySelector("#upStatus");'] },
            { indent: 0, tokens: ['async', 'function', 'verifierRessource(url,', 'hash)', '{'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(url,', '{', 'integrity:', 'hash,', 'mode:', '"cors"', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['sriStatus.textContent', '=', '"Intégrité SHA-256 vérifiée";'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'sriStatus.textContent = `Rejet SRI/Réseau : ${err.message}`;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Si un CDN est compromis d’un seul octet, le navigateur bloque la réponse avant même de la livrer à votre code.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Upload d’un ReadableStream avec duplex: "half"',
        analysisNote: 'Construisez un ReadableStream encodé en UTF-8 et passez duplex: "half" dans fetch(url, { method: "POST", body: stream, duplex: "half" }).',
        puzzle: {
          id: 'gp28-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Request Streaming (duplex: "half")',
          instruction: 'Assemblez envoyerFlux() avec ReadableStream et duplex: "half".',
          concepts: ['duplex', 'ReadableStream', 'TextEncoder', 'POST'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'envoyerFlux()', '{'] },
            { indent: 1, tokens: ['const', 'enc', '=', 'new', 'TextEncoder();'] },
            { indent: 1, tokens: ['const', 'stream', '=', 'new', 'ReadableStream({', 'start(ctrl)', '{', 'ctrl.enqueue(enc.encode("chunk-1\\n"));', 'ctrl.close();', '}', '});'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts",', '{'] },
            { indent: 2, tokens: ['method:', '"POST",', 'headers:', '{ "Content-Type": "text/plain" },', 'body:', 'stream,', 'duplex:', '"half"'] },
            { indent: 1, tokens: ['});'] },
            { indent: 1, tokens: ['upStatus.textContent', '=', 'res.ok ? `Flux reçu (${res.status})` : `Erreur ${res.status}`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnSri.addEventListener("click",', '()', '=>', 'verifierRessource("https://jsonplaceholder.typicode.com/todos/1", "sha256-invalid"));'] },
            { indent: 0, tokens: ['btnStreamUp.addEventListener("click",', '()', '=>', 'envoyerFlux().catch(e => { upStatus.textContent = e.message; }));'] },
          ],
          coachTip: 'Selon la spécification Fetch, passer un ReadableStream dans body impose explicitement duplex: "half" (le client envoie tout avant de recevoir, ou en HTTP/2+).',
        },
      },
    ],
  },
];
