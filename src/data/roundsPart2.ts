import { TrainingRound } from '../types/training';

export const ROUNDS_PART_2: TrainingRound[] = [
  {
    id: 'round-07',
    number: 7,
    title: 'Annulation & Contrôle',
    subtitle: 'AbortController, AbortSignal.timeout(), AbortSignal.any() et anti-race',
    division: 'reseau',
    phase: "Pattes d'ours",
    estimatedMinutes: 5,
    conceptsCovered: [
      'AbortController & abort()',
      'AbortSignal.timeout() & AbortSignal.any()',
      'AbortError vs TimeoutError',
      'Annulation des requêtes concurrentes',
    ],
    challenges: [
      {
        id: 'r07-c1',
        type: 'puzzle',
        title: 'Annuler la requête précédente lors d’une recherche',
        instruction:
          'Complétez la logique AbortController au cœur de ce composant de recherche asynchrone.',
        concepts: ['AbortController', 'abort()', 'signal'],
        contextBefore: `const searchInput = document.querySelector('#search');
const resultsEl = document.querySelector('#results');
let controller = null;

async function handleSearch(query) {`,
        targetSectionLabel: 'Annuler l’ancienne requête + créer le nouveau contrôleur',
        lines: [
          {
            indent: 1,
            tokens: ['controller?.abort();'],
          },
          {
            indent: 1,
            tokens: ['controller', '=', 'new', 'AbortController();'],
          },
          {
            indent: 1,
            tokens: ['const', 'res', '=', 'await', 'fetch(`/api/search?q=${query}`,', '{', 'signal:', 'controller.signal', '});'],
          },
        ],
        contextAfter: `  const data = await res.json();
  renderResults(data);
}
searchInput.addEventListener('input', (e) => handleSearch(e.target.value));`,
        distractors: ['controller.cancel();'],
        coachTip:
          'controller?.abort() coupe immédiatement le fetch en vol précédent, évitant qu’une réponse lente n’écrase la saisie la plus récente.',
        xp: 55,
      },
      {
        id: 'r07-c2',
        type: 'puzzle',
        title: 'Combiner AbortSignal.any() et AbortSignal.timeout()',
        instruction:
          'Complétez le signal combiné pour couper si l’utilisateur annule OU après 5000ms.',
        concepts: ['AbortSignal.timeout()', 'AbortSignal.any()', 'TimeoutError'],
        contextBefore: `async function fetchWithBudget(url, userController) {`,
        targetSectionLabel: 'Combiner userController.signal et timeout(5000)',
        lines: [
          {
            indent: 1,
            tokens: ['const', 'signal', '=', 'AbortSignal.any(['],
          },
          {
            indent: 2,
            tokens: ['userController.signal,'],
          },
          {
            indent: 2,
            tokens: ['AbortSignal.timeout(5000)'],
          },
          {
            indent: 1,
            tokens: [']);'],
          },
          {
            indent: 1,
            tokens: ['return', 'fetch(url,', '{', 'signal', '});'],
          },
        ],
        contextAfter: `}`,
        distractors: ['AbortSignal.all(['],
        coachTip:
          'AbortSignal.timeout(5000) rejette avec un DOMException "TimeoutError", tandis que abort() rejette avec "AbortError".',
        xp: 50,
      },
      {
        id: 'r07-c3',
        type: 'quiz',
        title: 'Ignorer proprement AbortError dans catch()',
        instruction:
          'Lorsqu’une nouvelle frappe annule l’appel précédent, catch(err) reçoit une erreur. Comment éviter d’afficher une fausse alerte rouge ?',
        concepts: ['AbortError', 'Race Conditions'],
        options: [
          "if (err.name === 'AbortError') return;",
          'if (err.status === 0) throw err;',
          'Supprimer complètement try/catch',
          "if (err.name === 'TypeError') return;",
        ],
        correctIndex: 0,
        coachTip:
          'Une annulation volontaire via AbortController n’est pas une erreur utilisateur : sortez silencieusement sur AbortError.',
        xp: 35,
      },
    ],
  },
  {
    id: 'round-08',
    number: 8,
    title: 'Optimisation & Résilience',
    subtitle: 'Debounce, Throttle, Deduplication, Pagination, Infinite Scroll, Timeout & Retry Backoff',
    division: 'optimisation',
    phase: 'Sparring',
    estimatedMinutes: 8,
    conceptsCovered: [
      'Debounce (setTimeout / clearTimeout)',
      'Throttle',
      'Request Deduplication & Caching',
      'Pagination & Infinite Scroll',
      'Timeout, Retry & Exponential Backoff',
    ],
    challenges: [
      {
        id: 'r08-c1',
        type: 'puzzle',
        title: 'Debounce intégré dans une application complète',
        instruction:
          'Tout le code de recherche est présent : complétez uniquement la fonction debounce(fn, delay) qui protège l’appel API.',
        concepts: ['Debounce', 'setTimeout()', 'clearTimeout()', 'Rest parameters'],
        htmlContext: `<main class="container">
  <input type="search" id="recherche" placeholder="Rechercher..." />
  <ul id="liste"></ul>
  <p id="message" aria-live="polite"></p>
</main>`,
        contextBefore: `const recherche = document.querySelector('#recherche');
const liste = document.querySelector('#liste');
const message = document.querySelector('#message');

async function chargerResultats(terme) {
  const res = await fetch(\`/api/search?q=\${encodeURIComponent(terme)}\`);
  const items = await res.json();
  liste.replaceChildren(...items.map(renderItem));
}`,
        targetSectionLabel: 'Uniquement la fonction debounce(fn, delay)',
        lines: [
          {
            indent: 0,
            tokens: ['function', 'debounce(fn,', 'delay)', '{'],
          },
          {
            indent: 1,
            tokens: ['let', 'timerId;'],
          },
          {
            indent: 1,
            tokens: ['return', '(...args)', '=>', '{'],
          },
          {
            indent: 2,
            tokens: ['clearTimeout(timerId);'],
          },
          {
            indent: 2,
            tokens: ['timerId', '=', 'setTimeout(()', '=>', 'fn(...args),', 'delay);'],
          },
          {
            indent: 1,
            tokens: ['};'],
          },
          {
            indent: 0,
            tokens: ['}'],
          },
        ],
        contextAfter: `const rechercheDebounced = debounce((val) => {
  chargerResultats(val);
}, 350);

recherche.addEventListener('input', (e) => rechercheDebounced(e.target.value));`,
        distractors: ['clearInterval(timerId);', 'setInterval(()'],
        coachTip:
          'Tout le reste du module (sélection DOM, fetch, rendu) reste intact : seul le wrapper debounce contrôle quand chargerResultats() part sur le réseau.',
        xp: 65,
      },
      {
        id: 'r08-c2',
        type: 'puzzle',
        title: 'Throttle pour événements fréquents (scroll / resize)',
        instruction:
          'Complétez la fonction throttle(fn, limit) qui autorise au maximum 1 exécution toutes les "limit" millisecondes.',
        concepts: ['Throttle', 'Performance Optimization'],
        contextBefore: `const feedEl = document.querySelector('#feed');`,
        targetSectionLabel: 'Fonction throttle(fn, limit)',
        lines: [
          {
            indent: 0,
            tokens: ['function', 'throttle(fn,', 'limit)', '{'],
          },
          {
            indent: 1,
            tokens: ['let', 'waiting', '=', 'false;'],
          },
          {
            indent: 1,
            tokens: ['return', '(...args)', '=>', '{'],
          },
          {
            indent: 2,
            tokens: ['if', '(waiting)', 'return;'],
          },
          {
            indent: 2,
            tokens: ['fn(...args);'],
          },
          {
            indent: 2,
            tokens: ['waiting', '=', 'true;'],
          },
          {
            indent: 2,
            tokens: ['setTimeout(()', '=>', '{', 'waiting = false;', '},', 'limit);'],
          },
          {
            indent: 1,
            tokens: ['};'],
          },
          {
            indent: 0,
            tokens: ['}'],
          },
        ],
        contextAfter: `window.addEventListener('scroll', throttle(checkInfiniteScroll, 250));`,
        distractors: ['clearTimeout(waiting);'],
        coachTip:
          'Contrairement au Debounce (qui attend la fin des frappes), le Throttle garantit une exécution régulière pendant une action continue comme le scroll.',
        xp: 60,
      },
      {
        id: 'r08-c3',
        type: 'puzzle',
        title: 'Request Deduplication avec Map',
        instruction:
          'Complétez dedupFetch(url) pour partager une même Promise entre plusieurs composants appelant la même URL simultanément.',
        concepts: ['Request Deduplication', 'Request Caching'],
        contextBefore: `const inFlight = new Map();`,
        targetSectionLabel: 'Fonction dedupFetch(url)',
        lines: [
          {
            indent: 0,
            tokens: ['function', 'dedupFetch(url)', '{'],
          },
          {
            indent: 1,
            tokens: ['if', '(inFlight.has(url))', 'return', 'inFlight.get(url);'],
          },
          {
            indent: 1,
            tokens: ['const', 'req', '=', 'fetch(url).finally(()', '=>', 'inFlight.delete(url));'],
          },
          {
            indent: 1,
            tokens: ['inFlight.set(url,', 'req);'],
          },
          {
            indent: 1,
            tokens: ['return', 'req;'],
          },
          {
            indent: 0,
            tokens: ['}'],
          },
        ],
        contextAfter: `// 3 widgets appellent dedupFetch('/api/me') -> 1 seule requête HTTP`,
        distractors: ['inFlight.clear();'],
        coachTip:
          'Mettre la Promise elle-même dans inFlight et la nettoyer dans .finally() garantit zéro doublon réseau.',
        xp: 60,
      },
      {
        id: 'r08-c4',
        type: 'puzzle',
        title: 'Pagination + Infinite Scroll (IntersectionObserver)',
        instruction:
          'Complétez le chargement paginé déclenché quand la sentinelle #sentinel entre dans le viewport.',
        concepts: ['Pagination', 'Infinite Scroll', 'URLSearchParams'],
        contextBefore: `let page = 1;
let isLoading = false;
let hasMore = true;
const sentinel = document.querySelector('#sentinel');`,
        targetSectionLabel: 'Charger la page suivante et incrémenter page',
        lines: [
          {
            indent: 0,
            tokens: ['async', 'function', 'loadNextPage()', '{'],
          },
          {
            indent: 1,
            tokens: ['if', '(isLoading', '||', '!hasMore)', 'return;'],
          },
          {
            indent: 1,
            tokens: ['isLoading', '=', 'true;'],
          },
          {
            indent: 1,
            tokens: ['const', 'res', '=', 'await', 'fetch(`/api/feed?page=${page}&limit=10`);'],
          },
          {
            indent: 1,
            tokens: ['const', 'items', '=', 'await', 'res.json();'],
          },
          {
            indent: 1,
            tokens: ['hasMore', '=', 'items.length === 10;'],
          },
          {
            indent: 1,
            tokens: ['page++;', 'isLoading = false;'],
          },
          {
            indent: 0,
            tokens: ['}'],
          },
        ],
        contextAfter: `const observer = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) loadNextPage();
});
observer.observe(sentinel);`,
        distractors: ['page--;'],
        coachTip:
          'Coupler IntersectionObserver + garde-fou (isLoading || !hasMore) est la façon moderne et performante de coder un Infinite Scroll.',
        xp: 60,
      },
      {
        id: 'r08-c5',
        type: 'puzzle',
        title: 'Résilience : Timeout + Retry + Exponential Backoff',
        instruction:
          'Complétez fetchResilient(url, retries) associant AbortSignal.timeout(3000) et backoff exponentiel (500 * 2 ** i).',
        concepts: ['Timeout', 'Retry', 'Exponential Backoff', 'AbortSignal.timeout'],
        contextBefore: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));`,
        targetSectionLabel: 'Boucle Retry avec Timeout et Exponential Backoff',
        lines: [
          {
            indent: 0,
            tokens: ['async', 'function', 'fetchResilient(url,', 'retries', '=', '3)', '{'],
          },
          {
            indent: 1,
            tokens: ['for', '(let', 'i = 0;', 'i < retries;', 'i++)', '{'],
          },
          {
            indent: 2,
            tokens: ['try', '{', 'return', 'await', 'fetch(url,', '{', 'signal:', 'AbortSignal.timeout(3000)', '});', '}'],
          },
          {
            indent: 2,
            tokens: ['catch', '(err)', '{'],
          },
          {
            indent: 3,
            tokens: ['if', '(i === retries - 1)', 'throw', 'err;'],
          },
          {
            indent: 3,
            tokens: ['await', 'sleep(500', '*', '2 ** i);'],
          },
          {
            indent: 2,
            tokens: ['}'],
          },
          {
            indent: 1,
            tokens: ['}'],
          },
          {
            indent: 0,
            tokens: ['}'],
          },
        ],
        contextAfter: `// Délais entre échecs : 500ms, 1000ms, puis exception levée`,
        distractors: ['await sleep(500 * i);'],
        coachTip:
          'Timeout protège contre les connexions figées ; Exponential Backoff (2 ** i) évite de saturer un serveur déjà en difficulté.',
        xp: 65,
      },
    ],
  },
  {
    id: 'round-09',
    number: 9,
    title: 'Manipulation des Données API',
    subtitle: 'JSON Parsing, Nested JSON, Pagination, Query Params et Validation',
    division: 'optimisation',
    phase: 'Sparring',
    estimatedMinutes: 5,
    conceptsCovered: [
      'JSON Parsing & Serialization',
      'Data Transformation / Filtering / Sorting / Mapping',
      'Data Validation',
      'Nested JSON & Query Parameters',
    ],
    challenges: [
      {
        id: 'r09-c1',
        type: 'puzzle',
        title: 'Normaliser un JSON imbriqué (Nested JSON)',
        instruction:
          'Complétez le mapper DTO qui transforme les données brutes de l’API avant le rendu.',
        concepts: ['Nested JSON', 'Data Mapping', 'Optional chaining (?.)'],
        contextBefore: `async function fetchDirectory() {
  const res = await fetch('/api/directory');
  const data = await res.json();`,
        targetSectionLabel: 'Mapper data.results vers des cartes normalisées',
        lines: [
          {
            indent: 1,
            tokens: ['const', 'cards', '=', 'data.results.map((item)', '=>', '({'],
          },
          {
            indent: 2,
            tokens: ['id:', 'item.id,'],
          },
          {
            indent: 2,
            tokens: ['city:', 'item.location?.city', '??', "'Inconnue',"],
          },
          {
            indent: 2,
            tokens: ['tags:', 'item.meta?.tags', '??', '[]'],
          },
          {
            indent: 1,
            tokens: ['}));'],
          },
        ],
        contextAfter: `  return cards;
}`,
        distractors: ['item.location.city'],
        coachTip:
          'Normaliser les structures imbriquées dès la couche API empêche les erreurs "Cannot read properties of undefined" dans vos composants.',
        xp: 50,
      },
      {
        id: 'r09-c2',
        type: 'quiz',
        title: 'Validation des données après res.json()',
        instruction:
          'Pourquoi valider la structure d’un JSON (ex: Array.isArray(data.items)) après res.json() même en TypeScript ?',
        concepts: ['Data Validation', 'JSON Parsing'],
        options: [
          'TypeScript vérifie à la compilation mais pas à l’exécution : un payload inattendu ferait planter .map()',
          'Parce que res.json() ne supporte pas les tableaux',
          'Pour activer HTTPS',
          'Pour contourner CORS',
        ],
        correctIndex: 0,
        coachTip:
          'Une garde runtime protège immédiatement l’UI si le contrat d’API change côté serveur.',
        xp: 35,
      },
      {
        id: 'r09-c3',
        type: 'quiz',
        title: 'JSON.stringify() : valeurs ignorées',
        instruction:
          'Que fait JSON.stringify({ id: 1, fn: () => {}, note: undefined }) avant un POST ?',
        concepts: ['JSON.stringify', 'JSON Serialization'],
        options: [
          'Il omet les clés valant undefined et les fonctions : renvoie \'{"id":1}\'',
          'Il lève une SyntaxError',
          'Il convertit la fonction en texte exécutable',
          'Il remplace undefined par 0',
        ],
        correctIndex: 0,
        coachTip:
          'Seules les propriétés JSON valides (string, number, boolean, null, array, object) sont sérialisées par JSON.stringify().',
        xp: 35,
      },
    ],
  },
  {
    id: 'round-10',
    number: 10,
    title: 'DOM et Fetch API',
    subtitle: 'createElement, textContent, replaceChildren, Event Delegation (closest/matches) & FormData',
    division: 'optimisation',
    phase: 'Sparring',
    estimatedMinutes: 6,
    conceptsCovered: [
      'createElement / textContent / append / replaceChildren',
      'dataset / classList',
      'Event Delegation / closest() / matches()',
      'FormData & Loading / Empty / Error State',
    ],
    challenges: [
      {
        id: 'r10-c1',
        type: 'puzzle',
        title: 'Rendu DOM sécurisé dans le Todo Manager',
        instruction:
          'Complétez la fonction afficherTaches() en utilisant replaceChildren(), createElement(), textContent et append().',
        concepts: ['replaceChildren()', 'createElement()', 'textContent', 'append()'],
        htmlContext: `<main class="container">
  <h1>Todo Manager</h1>
  <ul id="liste"></ul>
  <p id="message" aria-live="polite"></p>
</main>`,
        contextBefore: `const liste = document.querySelector('#liste');
const message = document.querySelector('#message');

function afficherTaches(donnees) {
  liste.replaceChildren();
  if (donnees.length === 0) {
    message.textContent = 'Aucune tâche trouvée.';
    return;
  }
  message.textContent = '';`,
        targetSectionLabel: 'Boucle for...of et création des nœuds DOM',
        lines: [
          {
            indent: 1,
            tokens: ['for', '(const', 'task', 'of', 'donnees)', '{'],
          },
          {
            indent: 2,
            tokens: ['const', 'li', '=', "document.createElement('li');"],
          },
          {
            indent: 2,
            tokens: ['li.dataset.id', '=', 'String(task.id);'],
          },
          {
            indent: 2,
            tokens: ['li.textContent', '=', 'task.title;'],
          },
          {
            indent: 2,
            tokens: ['liste.append(li);'],
          },
          {
            indent: 1,
            tokens: ['}'],
          },
        ],
        contextAfter: `}`,
        distractors: ['li.innerHTML'],
        coachTip:
          'replaceChildren() vide le conteneur en 1 passe, et textContent empêche toute injection XSS même si le titre vient d’une API externe.',
        xp: 55,
      },
      {
        id: 'r10-c2',
        type: 'puzzle',
        title: 'Event Delegation avec closest() et dataset',
        instruction:
          'Complétez l’écouteur délégué sur #liste pour supprimer ou éditer une tâche cliquée.',
        concepts: ['Event Delegation', 'closest()', 'dataset', 'addEventListener()'],
        contextBefore: `// État de l'application
const state = { tasks: [] };
const liste = document.querySelector('#liste');`,
        targetSectionLabel: 'Event Delegation sur liste',
        lines: [
          {
            indent: 0,
            tokens: ["liste.addEventListener('click',", '(event)', '=>', '{'],
          },
          {
            indent: 1,
            tokens: ['const', 'bouton', '=', "event.target.closest('[data-action]');"],
          },
          {
            indent: 1,
            tokens: ['if', '(!bouton)', 'return;'],
          },
          {
            indent: 1,
            tokens: ['const', 'li', '=', "bouton.closest('li');"],
          },
          {
            indent: 1,
            tokens: ['const', 'id', '=', 'Number(li.dataset.id);'],
          },
          {
            indent: 1,
            tokens: ['handleAction(bouton.dataset.action,', 'id);'],
          },
          {
            indent: 0,
            tokens: ['});'],
          },
        ],
        contextAfter: `// Un seul listener gère toute la liste dynamique !`,
        distractors: ['event.target.matches('],
        coachTip:
          'closest() remonte depuis la cible cliquée (même un span interne au bouton) jusqu’à l’élément portant data-action.',
        xp: 55,
      },
      {
        id: 'r10-c3',
        type: 'puzzle',
        title: 'Envoi de FormData avec fetch()',
        instruction:
          'Complétez la soumission asynchrone du formulaire sans fixer Content-Type manuellement.',
        concepts: ['FormData', 'POST', 'addEventListener()'],
        contextBefore: `const form = document.querySelector('#uploadForm');`,
        targetSectionLabel: 'Handler submit avec FormData',
        lines: [
          {
            indent: 0,
            tokens: ["form.addEventListener('submit',", 'async', '(e)', '=>', '{'],
          },
          {
            indent: 1,
            tokens: ['e.preventDefault();'],
          },
          {
            indent: 1,
            tokens: ['const', 'body', '=', 'new', 'FormData(e.currentTarget);'],
          },
          {
            indent: 1,
            tokens: ['await', "fetch('/api/upload',", '{', 'method:', "'POST',", 'body', '});'],
          },
          {
            indent: 0,
            tokens: ['});'],
          },
        ],
        contextAfter: `// Le navigateur ajoute automatiquement boundary multipart/form-data`,
        distractors: ["'Content-Type': 'multipart/form-data'"],
        coachTip:
          'Ne forcez jamais Content-Type avec FormData : le navigateur génère la boundary exacte nécessaire au parsing serveur.',
        xp: 50,
      },
      {
        id: 'r10-c4',
        type: 'quiz',
        title: 'matches() vs closest() et états Loading / Empty / Error',
        instruction:
          'Sur un événement change sur #liste, vous voulez tester uniquement si event.target est la checkbox [data-action="toggle"]. Que utilisez-vous ?',
        concepts: ['matches()', 'closest()', 'Loading / Empty / Error State'],
        options: [
          'event.target.matches(\'[data-action="toggle"]\')',
          'event.target.closest(\'ul\')',
          'event.target.replaceChildren()',
          'event.target.append()',
        ],
        correctIndex: 0,
        coachTip:
          'matches() vérifie l’élément exact ciblé ; closest() remonte les parents. Pensez aussi à toujours modéliser Loading, Empty ([]) et Error.',
        xp: 30,
      },
    ],
  },
  {
    id: 'round-11',
    number: 11,
    title: 'Architecture & Organisation',
    subtitle: 'Fetch Wrapper, API Service Layer, Gestion centralisée des erreurs & Séparation des responsabilités',
    division: 'championnat',
    phase: 'Championnat',
    estimatedMinutes: 6,
    conceptsCovered: [
      'Fetch Wrapper',
      'API Service Layer',
      'Gestion centralisée des erreurs',
      'Séparation des responsabilités',
    ],
    challenges: [
      {
        id: 'r11-c1',
        type: 'puzzle',
        title: 'Fetch Wrapper & Gestion centralisée des erreurs',
        instruction:
          'Complétez le Fetch Wrapper qui centralise BASE_URL, les headers et le gestionnaire d’erreurs handleApiError.',
        concepts: ['Fetch Wrapper', 'Gestion centralisée des erreurs'],
        contextBefore: `const BASE_URL = 'https://api.fetchring.dev';

function handleApiError(status, payload) {
  const err = new Error(payload?.message ?? \`Erreur HTTP \${status}\`);
  err.status = status;
  notifyGlobalBanner(err.message);
  return err;
}`,
        targetSectionLabel: 'Fetch Wrapper apiClient(path, options)',
        lines: [
          {
            indent: 0,
            tokens: ['export', 'async', 'function', 'apiClient(path,', 'options', '=', '{})', '{'],
          },
          {
            indent: 1,
            tokens: ['const', 'res', '=', 'await', 'fetch(`${BASE_URL}${path}`,', '{'],
          },
          {
            indent: 2,
            tokens: ['...options,', 'headers:', '{', "'Content-Type':", "'application/json',", '...options.headers', '}'],
          },
          {
            indent: 1,
            tokens: ['});'],
          },
          {
            indent: 1,
            tokens: ['const', 'data', '=', 'await', 'res.json().catch(()', '=>', 'null);'],
          },
          {
            indent: 1,
            tokens: ['if', '(!res.ok)', 'throw', 'handleApiError(res.status,', 'data);'],
          },
          {
            indent: 1,
            tokens: ['return', 'data;'],
          },
          {
            indent: 0,
            tokens: ['}'],
          },
        ],
        contextAfter: `// Tous les appels de l'application passent par ce wrapper unique`,
        distractors: ['headers: options.headers'],
        coachTip:
          'Centraliser la gestion des erreurs dans apiClient garantit que chaque 401/500 est formaté, journalisé et remonté de manière cohérente.',
        xp: 65,
      },
      {
        id: 'r11-c2',
        type: 'puzzle',
        title: 'API Service Layer & Séparation des responsabilités',
        instruction:
          'Complétez le Service Layer TasksService qui isole les endpoints de la couche d’affichage DOM.',
        concepts: ['API Service Layer', 'Séparation des responsabilités', 'CRUD Architecture'],
        contextBefore: `import { apiClient } from './apiClient.js';`,
        targetSectionLabel: 'Service Layer TasksService (zéro DOM ici)',
        lines: [
          {
            indent: 0,
            tokens: ['export', 'const', 'TasksService', '=', '{'],
          },
          {
            indent: 1,
            tokens: ['list:', '()', '=>', "apiClient('/tasks'),"],
          },
          {
            indent: 1,
            tokens: ['create:', '(task)', '=>', "apiClient('/tasks',", '{', 'method:', "'POST',", 'body:', 'JSON.stringify(task)', '}),'],
          },
          {
            indent: 1,
            tokens: ['remove:', '(id)', '=>', 'apiClient(`/tasks/${id}`,', '{', 'method:', "'DELETE'", '})'],
          },
          {
            indent: 0,
            tokens: ['};'],
          },
        ],
        contextAfter: `// Dans ui/todoView.js (couche DOM uniquement) :
// const tasks = await TasksService.list();
// afficherTaches(tasks);`,
        distractors: ['document.querySelector'],
        coachTip:
          'Séparation des responsabilités : apiClient gère HTTP/erreurs, TasksService expose les actions métier, et la vue DOM ne manipule que les données.',
        xp: 55,
      },
      {
        id: 'r11-c3',
        type: 'quiz',
        title: 'Bénéfice clé de la Séparation des responsabilités',
        instruction:
          'Pourquoi ne faut-il pas appeler fetch() et document.createElement() directement mélangés dans un même gros bloc ?',
        concepts: ['Séparation des responsabilités', 'API Service Layer'],
        options: [
          'Séparer réseau (Service) et rendu (UI) rend chaque couche testable unitairement et facile à migrer',
          'Parce que fetch() ne fonctionne pas dans un fichier contenant du DOM',
          'Pour réduire la taille du JSON renvoyé par le serveur',
          'Pour désactiver la vérification CORS',
        ],
        correctIndex: 0,
        coachTip:
          'Vous pouvez tester TasksService sans DOM (tests unitaires) et changer l’URL ou le format d’API sans toucher au HTML.',
        xp: 35,
      },
    ],
  },
  {
    id: 'round-12',
    number: 12,
    title: 'Sécurité & Bonnes Pratiques',
    subtitle: 'CORS, CSRF, XSS, JWT, Bearer Token et Token Refresh',
    division: 'championnat',
    phase: 'Championnat',
    estimatedMinutes: 6,
    conceptsCovered: [
      'CORS / CSRF / XSS / JWT',
      'Bearer Token & Token Refresh',
      'Secure Headers & Credentials Management',
    ],
    challenges: [
      {
        id: 'r12-c1',
        type: 'puzzle',
        title: 'Refresh automatique de JWT sur 401',
        instruction:
          'Complétez le wrapper d’authentification qui rafraîchit le JWT si l’API répond 401 puis rejoue l’appel.',
        concepts: ['JWT', 'Token Refresh', 'Authorization', 'Bearer Token'],
        contextBefore: `let accessToken = getMemoryToken();

async function authFetch(url, options = {}) {
  const send = (t) => fetch(url, {
    ...options,
    headers: { ...options.headers, Authorization: \`Bearer \${t}\` },
  });`,
        targetSectionLabel: 'Intercepter 401, rafraîchir le JWT et rejouer',
        lines: [
          {
            indent: 1,
            tokens: ['let', 'res', '=', 'await', 'send(accessToken);'],
          },
          {
            indent: 1,
            tokens: ['if', '(res.status', '===', '401)', '{'],
          },
          {
            indent: 2,
            tokens: ['accessToken', '=', 'await', 'refreshJwtToken();'],
          },
          {
            indent: 2,
            tokens: ['res', '=', 'await', 'send(accessToken);'],
          },
          {
            indent: 1,
            tokens: ['}'],
          },
          {
            indent: 1,
            tokens: ['return', 'res;'],
          },
        ],
        contextAfter: `}`,
        distractors: ['if (res.status === 403)'],
        coachTip:
          '401 = token expiré/manquant (refresh possible). 403 = droits refusés même authentifié.',
        xp: 60,
      },
      {
        id: 'r12-c2',
        type: 'quiz',
        title: 'XSS vs CSRF : où stocker les jetons ?',
        instruction:
          'Comment un cookie HttpOnly + Secure + SameSite=Strict protège-t-il simultanément contre XSS et CSRF ?',
        concepts: ['XSS', 'CSRF', 'JWT'],
        options: [
          'HttpOnly bloque la lecture du cookie par JS (XSS), et SameSite empêche son envoi depuis un site tiers (CSRF)',
          'HttpOnly chiffre le JSON dans le réseau',
          'SameSite remplace HTTPS',
          'XSS et CSRF sont deux noms pour la même attaque',
        ],
        correctIndex: 0,
        coachTip:
          'Un jeton dans localStorage est vulnérable à toute faille XSS. Un cookie HttpOnly reste inaccessible à JavaScript.',
        xp: 40,
      },
      {
        id: 'r12-c3',
        type: 'quiz',
        title: 'Preflight CORS (OPTIONS)',
        instruction:
          'Lors d’un POST JSON avec Authorization vers une autre origine, que fait le navigateur avant d’envoyer le POST ?',
        concepts: ['CORS', 'Secure Headers'],
        options: [
          'Il envoie une requête préliminaire OPTIONS vérifiant Access-Control-Allow-Origin et Allow-Headers',
          'Il transforme le POST en GET',
          'Il ignore le header Authorization',
          'Il bloque la requête sans contacter le serveur',
        ],
        correctIndex: 0,
        coachTip:
          'CORS est appliqué par le navigateur : le serveur doit autoriser explicitement l’origine, la méthode et les headers.',
        xp: 35,
      },
    ],
  },
  {
    id: 'round-13',
    number: 13,
    title: 'Concepts Pro & Tests',
    subtitle: 'ETag, Optimistic UI, Mock API, Tests unitaires & Tests d’intégration',
    division: 'championnat',
    phase: 'Championnat',
    estimatedMinutes: 7,
    conceptsCovered: [
      'Mock API',
      'Tests unitaires (fetch spy / mock)',
      "Tests d'intégration (MSW + DOM)",
      'ETag (304) & Optimistic UI',
    ],
    challenges: [
      {
        id: 'r13-c1',
        type: 'puzzle',
        title: 'Test unitaire d’un Service Fetch (Mock globalThis.fetch)',
        instruction:
          'Complétez le test unitaire Vitest/Jest qui simule fetch() avec vi.spyOn pour tester fetchPosts() sans réseau.',
        concepts: ['Tests unitaires', 'Mock API', 'fetch()'],
        contextBefore: `import { describe, it, expect, vi } from 'vitest';
import { TasksService } from './tasksService.js';

describe('TasksService (Test unitaire)', () => {
  it('retourne la liste JSON si res.ok est vrai', async () => {
    const fakeTasks = [{ id: 1, title: 'Boxe', completed: false }];`,
        targetSectionLabel: 'Mocker fetch, appeler le service et vérifier expect()',
        lines: [
          {
            indent: 2,
            tokens: ['vi.spyOn(globalThis,', "'fetch').mockResolvedValueOnce({"],
          },
          {
            indent: 3,
            tokens: ['ok:', 'true,', 'status:', '200,', 'json:', 'async () => fakeTasks'],
          },
          {
            indent: 2,
            tokens: ['});'],
          },
          {
            indent: 2,
            tokens: ['const', 'result', '=', 'await', 'TasksService.list();'],
          },
          {
            indent: 2,
            tokens: ['expect(result).toEqual(fakeTasks);'],
          },
        ],
        contextAfter: `  });
});`,
        distractors: ['ok: false,'],
        coachTip:
          'Un test unitaire isole votre fonction fetch/service en remplaçant globalThis.fetch par un stub contrôlé (succès, 404, erreur réseau).',
        xp: 60,
      },
      {
        id: 'r13-c2',
        type: 'puzzle',
        title: "Test d'intégration complet avec Mock API (MSW)",
        instruction:
          'Complétez le serveur Mock API (MSW) et la vérification du rendu DOM après chargement réel de la vue.',
        concepts: ["Tests d'intégration", 'Mock API', 'Dynamic Rendering'],
        contextBefore: `import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { chargerEtAfficherTaches } from './todoApp.js';

const server = setupServer(`,
        targetSectionLabel: 'Définir la route Mock API et asserter le DOM',
        lines: [
          {
            indent: 1,
            tokens: ["http.get('/api/tasks',", '()', '=>', '{'],
          },
          {
            indent: 2,
            tokens: ['return', 'HttpResponse.json([{', 'id:', '1,', 'title:', "'Shadowboxing'", '}]);'],
          },
          {
            indent: 1,
            tokens: ['})'],
          },
          {
            indent: 0,
            tokens: [');'],
          },
          {
            indent: 0,
            tokens: ['await', 'chargerEtAfficherTaches();'],
          },
          {
            indent: 0,
            tokens: ["expect(document.querySelector('#liste').textContent).toContain('Shadowboxing');"],
          },
        ],
        contextAfter: `// Le test d'intégration valide ensemble : fetch() réel -> parsing -> état -> rendu DOM`,
        distractors: ['vi.spyOn(document,'],
        coachTip:
          "Contrairement au test unitaire, le test d'intégration laisse fetch() s'exécuter réellement et l'intercepte au niveau réseau avec un Mock API (MSW), puis vérifie le DOM rendu.",
        xp: 65,
      },
      {
        id: 'r13-c3',
        type: 'puzzle',
        title: 'Conditional Request avec ETag & 304 Not Modified',
        instruction:
          'Complétez la requête conditionnelle utilisant If-None-Match pour économiser la bande passante.',
        concepts: ['ETag', '3xx (304)', 'HTTP Caching'],
        contextBefore: `let cachedEtag = '"v1"';
let cachedData = [];

async function syncFeed(url) {`,
        targetSectionLabel: 'Header If-None-Match et retour cache sur 304',
        lines: [
          {
            indent: 1,
            tokens: ['const', 'res', '=', 'await', 'fetch(url,', '{', 'headers:', '{', "'If-None-Match':", 'cachedEtag', '}', '});'],
          },
          {
            indent: 1,
            tokens: ['if', '(res.status', '===', '304)', 'return', 'cachedData;'],
          },
          {
            indent: 1,
            tokens: ['cachedEtag', '=', "res.headers.get('ETag');"],
          },
          {
            indent: 1,
            tokens: ['cachedData', '=', 'await', 'res.json();'],
          },
          {
            indent: 1,
            tokens: ['return', 'cachedData;'],
          },
        ],
        contextAfter: `}`,
        distractors: ['if (res.status === 200) return cachedData;'],
        coachTip:
          'Avec ETag + 304, le serveur confirme que le cache est à jour sans renvoyer le corps JSON.',
        xp: 55,
      },
      {
        id: 'r13-c4',
        type: 'quiz',
        title: 'Optimistic UI & Idempotency',
        instruction:
          'Quel duo garantit une interface instantanée tout en protégeant un POST de paiement contre les doubles clics/retries ?',
        concepts: ['Optimistic UI', 'Idempotency', 'Memory Leaks'],
        options: [
          'Rollback sur snapshot précédent en catch() + header Idempotency-Key sur les mutations critiques',
          'Supprimer try/catch et désactiver AbortController',
          'Utiliser GET pour envoyer les paiements',
          'Ignorer les erreurs 5xx',
        ],
        correctIndex: 0,
        coachTip:
          'Pensez aussi aux Memory Leaks : annulez toujours les fetch en cours (controller.abort()) quand un composant est démonté.',
        xp: 40,
      },
    ],
  },
];
