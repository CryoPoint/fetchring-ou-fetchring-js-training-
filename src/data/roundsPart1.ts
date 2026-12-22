import { TrainingRound } from '../types/training';

export const ROUNDS_PART_1: TrainingRound[] = [
  {
    id: 'round-01',
    number: 1,
    title: 'Fondamentaux JavaScript',
    subtitle: 'const, let, destructuring, spread, ?. et ?? avant d’enfiler les gants',
    division: 'fondations',
    phase: 'Échauffement',
    estimatedMinutes: 4,
    conceptsCovered: [
      'const / let / var',
      'Fonctions fléchées & défaut',
      'Destructuring & Spread',
      'Rest parameters & Template literals',
      'Optional chaining (?.) & Nullish (??)',
      'Modules ES6',
    ],
    challenges: [
      {
        id: 'r01-c1',
        type: 'puzzle',
        title: 'Destructuring + Valeurs par défaut (??)',
        instruction:
          'Complétez la fonction buildEndpoint au sein de ce module de configuration API.',
        concepts: ['export', 'const', 'Destructuring', '??', 'Template literal'],
        contextBefore: `// config/endpoints.js
export const API_ROOT = 'https://api.fetchring.dev';`,
        targetSectionLabel: 'Helper buildEndpoint',
        lines: [
          {
            indent: 0,
            tokens: ['export', 'const', 'buildEndpoint', '=', '({', 'base,', 'path', '})', '=>', '{'],
          },
          {
            indent: 1,
            tokens: ['const', 'safePath', '=', 'path', '??', "'/posts';"],
          },
          {
            indent: 1,
            tokens: ['return', '`${base}${safePath}`;'],
          },
          {
            indent: 0,
            tokens: ['};'],
          },
        ],
        contextAfter: `// Utilisation dans le service
export const postsUrl = buildEndpoint({ base: API_ROOT });`,
        distractors: ['var', '||'],
        coachTip:
          'Préférez const par défaut, ?? pour ne remplacer que null/undefined (sans écraser 0 ou ""), et les template literals pour assembler des URLs propres.',
        xp: 45,
      },
      {
        id: 'r01-c2',
        type: 'puzzle',
        title: 'Spread, Rest & Optional Chaining (?.)',
        instruction:
          'Fusionnez la configuration par défaut avec des options supplémentaires et lisez les headers avec ?.',
        concepts: ['Spread operator', 'Rest parameters', 'Optional chaining (?.)'],
        contextBefore: `const BASE_OPTIONS = {
  method: 'GET',
  headers: { Accept: 'application/json' },
};`,
        targetSectionLabel: 'Fonction mergeConfig',
        lines: [
          {
            indent: 0,
            tokens: ['const', 'mergeConfig', '=', '(base,', '...extra)', '=>', '{'],
          },
          {
            indent: 1,
            tokens: ['const', 'merged', '=', '{', '...base,', 'headers:', 'extra[0]?.headers', '};'],
          },
          {
            indent: 1,
            tokens: ['return', 'merged;'],
          },
          {
            indent: 0,
            tokens: ['};'],
          },
        ],
        contextAfter: `const finalConfig = mergeConfig(BASE_OPTIONS, { headers: { Authorization: 'Bearer xyz' } });`,
        distractors: ['extra[0].headers'],
        coachTip:
          'Rest (...extra) capture un nombre variable d’arguments en tableau, tandis que Spread (...base) clone et fusionne les propriétés.',
        xp: 45,
      },
      {
        id: 'r01-c3',
        type: 'quiz',
        title: 'Esquive : ?? vs || sur status HTTP 0',
        instruction:
          'Quel résultat affiche ce bloc si response.status vaut 0 (requête annulée ou opaque) ?',
        codeSnippet: `const code = response?.status ?? 200;
const label = response?.status || 200;`,
        concepts: ['??', 'Optional chaining', 'Types de données'],
        options: [
          'code vaut 0 et label vaut 200',
          'code vaut 200 et label vaut 200',
          'code vaut 0 et label vaut 0',
          'Une TypeError est levée',
        ],
        correctIndex: 0,
        coachTip:
          '0 est falsy pour || (qui renvoie 200), mais pas nullish pour ?? (qui conserve 0). Indispensable pour les statuts et compteurs.',
        xp: 35,
      },
      {
        id: 'r01-c4',
        type: 'quiz',
        title: 'Boucle for...of vs for...in sur données API',
        instruction:
          'Vous recevez un tableau users d’une API. Quelle boucle est adaptée pour itérer directement sur chaque objet utilisateur ?',
        concepts: ['Boucles', 'Modules ES6', 'Conditions'],
        options: [
          'for (const user of users) { ... }',
          'for (const user in users) { ... }',
          'while (users.length++) { ... }',
          'switch (users) { ... }',
        ],
        correctIndex: 0,
        coachTip:
          'for...of itère sur les valeurs d’un itérable (Array, Map, Headers), alors que for...in parcourt les clés énumérables.',
        xp: 30,
      },
    ],
  },
  {
    id: 'round-02',
    number: 2,
    title: 'Tableaux & Objets (Multi-Cas)',
    subtitle: 'Cas multiples de filter(), map(), reduce(), sort(), Object.entries et structuredClone',
    division: 'fondations',
    phase: 'Échauffement',
    estimatedMinutes: 7,
    conceptsCovered: [
      'Array.filter() (5 cas réels)',
      'Array.map() / find() / findIndex()',
      'Array.some() / every() / includes()',
      'Array.reduce() (somme & groupBy) / sort() / slice()',
      'Object.entries() & structuredClone()',
    ],
    challenges: [
      {
        id: 'r02-c1',
        type: 'puzzle',
        title: 'Filter Cas 1 : Pipeline Stock + Tri + Map',
        instruction:
          'Cas d’usage 1 de filter() : garder les produits disponibles (stock > 0), trier sans muter (slice + sort) puis projeter leurs titres (.map).',
        concepts: ['Array.filter()', 'Array.slice()', 'Array.sort()', 'Array.map()'],
        contextBefore: `async function renderCatalog() {
  const res = await fetch('/api/products');
  const { products } = await res.json();`,
        targetSectionLabel: 'Filter stock > 0 -> Sort prix -> Map titre',
        lines: [
          {
            indent: 1,
            tokens: ['const', 'titles', '=', 'products'],
          },
          {
            indent: 2,
            tokens: ['.filter((p)', '=>', 'p.stock', '>', '0)'],
          },
          {
            indent: 2,
            tokens: ['.slice()', '.sort((a,', 'b)', '=>', 'a.price', '-', 'b.price)'],
          },
          {
            indent: 2,
            tokens: ['.map((p)', '=>', 'p.title);'],
          },
        ],
        contextAfter: `  document.querySelector('#catalog').textContent = titles.join(', ');
}`,
        distractors: ['.splice()'],
        coachTip:
          'filter() crée un nouveau tableau sans muter products, tandis que sort() mute en place (d’où .slice() avant .sort()).',
        xp: 50,
      },
      {
        id: 'r02-c1b',
        type: 'puzzle',
        title: 'Filter Cas 2 : Recherche texte + Statut combinés',
        instruction:
          'Cas d’usage 2 de filter() : combiner une recherche texte insensible à la casse (toLowerCase + includes) et un sélecteur de statut ("all" | "todo" | "done").',
        concepts: ['Array.filter()', 'includes()', 'Conditions combinées'],
        contextBefore: `const state = { tasks: [], search: 'fetch', filter: 'todo' };

function obtenirTaches() {`,
        targetSectionLabel: 'Filtrage multi-critères dans filter()',
        lines: [
          {
            indent: 1,
            tokens: ['return', 'state.tasks.filter((task)', '=>', '{'],
          },
          {
            indent: 2,
            tokens: ['const', 'okText', '=', 'task.title.toLowerCase().includes(state.search.toLowerCase());'],
          },
          {
            indent: 2,
            tokens: ['const', 'okStatus', '=', "state.filter === 'all'", '||', "(state.filter === 'todo' && !task.completed)", '||', "(state.filter === 'done' && task.completed);"],
          },
          {
            indent: 2,
            tokens: ['return', 'okText', '&&', 'okStatus;'],
          },
          {
            indent: 1,
            tokens: ['});'],
          },
        ],
        contextAfter: `}`,
        distractors: ['okText || okStatus;'],
        coachTip:
          'C’est le pattern standard de barre de recherche + onglets de filtre : chaque critère produit un booléen et on retourne leur ET logique (&&).',
        xp: 55,
      },
      {
        id: 'r02-c1c',
        type: 'puzzle',
        title: 'Filter Cas 3 : Supprimer un item & Plage numérique',
        instruction:
          'Cas d’usage 3 & 4 de filter() : retirer un élément par son id (id !== targetId) et filtrer une plage prix/note.',
        concepts: ['Array.filter() (Suppression immuable)', 'Plage numérique'],
        contextBefore: `// 1) Suppression immuable dans le state
// 2) Filtrage par budget max et note minimale`,
        targetSectionLabel: 'Double usage de filter() : suppression et plage',
        lines: [
          {
            indent: 0,
            tokens: ['state.tasks', '=', 'state.tasks.filter((t)', '=>', 't.id !== targetId);'],
          },
          {
            indent: 0,
            tokens: ['const', 'deals', '=', 'products.filter((p)', '=>', 'p.price <= maxPrice', '&&', 'p.rating >= 4);'],
          },
        ],
        contextAfter: `// state.tasks est remplacé sans muter l'ancien tableau`,
        distractors: ['t.id === targetId);'],
        coachTip:
          'Pour supprimer sans muter avec splice(), on garde tout sauf l’élément ciblé : items.filter(x => x.id !== id).',
        xp: 45,
      },
      {
        id: 'r02-c1d',
        type: 'puzzle',
        title: 'Filter Cas 4 : Nettoyer valeurs nulles & dédoublonner',
        instruction:
          'Cas d’usage 5 de filter() : éliminer les entrées nulles/vides puis ne garder que la première occurrence de chaque tag.',
        concepts: ['Array.filter()', 'Boolean', 'findIndex() / indexOf()'],
        contextBefore: `const rawTags = ['fetch', '', null, 'async', 'fetch', undefined, 'dom'];`,
        targetSectionLabel: 'Nettoyer falsy + dédoublonner avec filter()',
        lines: [
          {
            indent: 0,
            tokens: ['const', 'clean', '=', 'rawTags'],
          },
          {
            indent: 1,
            tokens: ['.filter(Boolean)'],
          },
          {
            indent: 1,
            tokens: ['.filter((tag,', 'index,', 'arr)', '=>', 'arr.indexOf(tag) === index);'],
          },
        ],
        contextAfter: `// Résultat : ['fetch', 'async', 'dom']`,
        distractors: ['.filter((tag) => tag === null)'],
        coachTip:
          '.filter(Boolean) retire null, undefined, "" et 0. Le second .filter((v, i, arr) => arr.indexOf(v) === i) supprime les doublons.',
        xp: 50,
      },
      {
        id: 'r02-c2',
        type: 'puzzle',
        title: 'Reduce Cas 1 : Total panier & Object.entries',
        instruction:
          'Calculez le total d’un panier avec reduce() et transformez les filtres en paires [clé, valeur] avec Object.entries().',
        concepts: ['Array.reduce()', 'Object.entries()', 'Object.keys()'],
        contextBefore: `const cart = {
  items: [{ price: 40, qty: 2 }, { price: 15, qty: 1 }],
  filters: { category: 'boxing', inStock: 'true' },
};`,
        targetSectionLabel: 'Calcul total + paires de filtres',
        lines: [
          {
            indent: 0,
            tokens: ['const', 'total', '=', 'cart.items.reduce((acc,', 'item)', '=>'],
          },
          {
            indent: 1,
            tokens: ['acc', '+', 'item.price', '*', 'item.qty,', '0);'],
          },
          {
            indent: 0,
            tokens: ['const', 'pairs', '=', 'Object.entries(cart.filters);'],
          },
        ],
        contextAfter: `const query = new URLSearchParams(pairs).toString();`,
        distractors: ['Object.values(cart.filters);'],
        coachTip:
          'Object.entries(obj) renvoie [[clé, valeur], ...], directement compatible avec new URLSearchParams(pairs) !',
        xp: 45,
      },
      {
        id: 'r02-c2b',
        type: 'puzzle',
        title: 'Reduce Cas 2 : Regrouper par catégorie (groupBy)',
        instruction:
          'Utilisez reduce() pour transformer un tableau plat d’articles API en dictionnaire groupé par catégorie.',
        concepts: ['Array.reduce() (groupBy)', 'Nullish coalescing (??)'],
        contextBefore: `// Entrée : [{ title: 'Gants', cat: 'boxe' }, { title: 'Corde', cat: 'cardio' }]`,
        targetSectionLabel: 'Grouper les items dans un objet accumulateur',
        lines: [
          {
            indent: 0,
            tokens: ['const', 'grouped', '=', 'items.reduce((acc,', 'item)', '=>', '{'],
          },
          {
            indent: 1,
            tokens: ['acc[item.cat]', '=', 'acc[item.cat]', '??', '[];'],
          },
          {
            indent: 1,
            tokens: ['acc[item.cat].push(item);'],
          },
          {
            indent: 1,
            tokens: ['return', 'acc;'],
          },
          {
            indent: 0,
            tokens: ['},', '{});'],
          },
        ],
        contextAfter: `// Sortie : { boxe: [...], cardio: [...] }`,
        distractors: ['}, []);'],
        coachTip:
          'reduce() ne sert pas qu’aux sommes : avec {} en valeur initiale, il regroupe ou indexe par id en O(n).',
        xp: 55,
      },
      {
        id: 'r02-c3',
        type: 'quiz',
        title: 'Clone profond sans référence partagée',
        instruction:
          'Vous devez copier un JSON imbriqué issu de fetch() avant de le modifier dans votre state, sans partager les sous-objets. Quel outil natif utiliser ?',
        concepts: ['structuredClone()', 'Object.assign()'],
        options: [
          'structuredClone(apiData)',
          'Object.assign({}, apiData)',
          '{ ...apiData }',
          'apiData.slice()',
        ],
        correctIndex: 0,
        coachTip:
          'Spread {...obj} et Object.assign() ne font qu’une copie superficielle. structuredClone() effectue une copie profonde native.',
        xp: 35,
      },
      {
        id: 'r02-c4',
        type: 'quiz',
        title: 'find vs filter vs some vs every',
        instruction:
          'Vous voulez vérifier si au moins un item de la réponse possède error === true (booléen rapide). Que choisissez-vous ?',
        concepts: ['Array.some()', 'Array.every()', 'Array.find()', 'Array.includes()'],
        options: [
          'items.some((item) => item.error)',
          'items.every((item) => item.error)',
          'items.filter((item) => item.error)',
          'items.findIndex((item) => item.error)',
        ],
        correctIndex: 0,
        coachTip:
          'some() s’arrête dès le premier élément vrai et renvoie un booléen. every() exige que tous soient vrais.',
        xp: 30,
      },
    ],
  },
  {
    id: 'round-03',
    number: 3,
    title: 'Programmation Asynchrone',
    subtitle: 'Event Loop, Microtasks, Macrotasks, Promise resolve/reject/finally et combinators',
    division: 'fondations',
    phase: 'Sac de frappe',
    estimatedMinutes: 6,
    conceptsCovered: [
      'Event Loop / Call Stack / Microtasks / Macrotasks',
      'Promise (resolve, reject, then, catch, finally)',
      'async / await & try / catch / finally',
      'Promise.all / allSettled / race / any',
    ],
    challenges: [
      {
        id: 'r03-c1',
        type: 'quiz',
        title: 'Event Loop : Call Stack, Microtasks & Macrotasks',
        instruction:
          'Dans quel ordre exact s’exécutent les logs entre synchrone, Microtasks (Promise) et Macrotasks (setTimeout) ?',
        codeSnippet: `console.log('1 - Sync');
setTimeout(() => console.log('2 - Macrotask'), 0);
Promise.resolve().then(() => console.log('3 - Microtask'));
console.log('4 - Sync');`,
        concepts: ['Event Loop', 'Microtasks', 'Macrotasks', 'Call Stack'],
        options: ['1 → 4 → 3 → 2', '1 → 2 → 3 → 4', '1 → 4 → 2 → 3', '1 → 3 → 4 → 2'],
        correctIndex: 0,
        coachTip:
          'Le Call Stack s’exécute d’abord (1, 4), puis toute la file des Microtasks (Promise.then → 3) est vidée avant le tour suivant des Macrotasks (setTimeout → 2).',
        xp: 45,
      },
      {
        id: 'r03-c2',
        type: 'puzzle',
        title: 'Promise : resolve, reject et finally',
        instruction:
          'Complétez la promesse avec resolve/reject puis nettoyez le spinner dans .finally().',
        concepts: ['Promise.resolve()', 'Promise.reject()', 'Promise.finally()'],
        contextBefore: `let isPending = true;
function checkToken(token) {`,
        targetSectionLabel: 'Créer la Promise (resolve / reject) et gérer .finally()',
        lines: [
          {
            indent: 1,
            tokens: ['return', 'new', 'Promise((resolve,', 'reject)', '=>', '{'],
          },
          {
            indent: 2,
            tokens: ['if', '(token)', 'resolve(token);'],
          },
          {
            indent: 2,
            tokens: ['else', 'reject(new', "Error('Token manquant'));"],
          },
          {
            indent: 1,
            tokens: ['}).finally(()', '=>', '{', 'isPending = false;', '});'],
          },
        ],
        contextAfter: `}`,
        distractors: ['Promise.any('],
        coachTip:
          'resolve(val) passe la Promise à fulfilled, reject(err) à rejected, et .finally() s’exécute dans tous les cas sans modifier la valeur résolue.',
        xp: 50,
      },
      {
        id: 'r03-c3',
        type: 'puzzle',
        title: 'Promise.allSettled() pour appels parallèles tolérants',
        instruction:
          'Complétez le chargement parallèle du profil et des stats sans tout faire planter si un endpoint échoue.',
        concepts: ['Promise.allSettled()', 'Array.filter()', 'Array.map()'],
        contextBefore: `async function loadDashboard() {
  setLoading(true);
  try {`,
        targetSectionLabel: 'Exécuter Promise.allSettled et extraire les succès',
        lines: [
          {
            indent: 2,
            tokens: ['const', 'results', '=', 'await', 'Promise.allSettled([fetchProfile(),', 'fetchStats()]);'],
          },
          {
            indent: 2,
            tokens: ['const', 'okValues', '=', 'results'],
          },
          {
            indent: 3,
            tokens: ['.filter((r)', '=>', "r.status === 'fulfilled')"],
          },
          {
            indent: 3,
            tokens: ['.map((r)', '=>', 'r.value);'],
          },
        ],
        contextAfter: `    return okValues;
  } finally {
    setLoading(false);
  }
}`,
        distractors: ['Promise.all([fetchProfile(),', "r.status === 'resolved')"],
        coachTip:
          'Promise.all() échoue dès le premier rejet. Promise.allSettled() attend toutes les promesses et retourne { status: "fulfilled" | "rejected" }.',
        xp: 55,
      },
      {
        id: 'r03-c4',
        type: 'quiz',
        title: 'Comparer Promise.all, allSettled, race et any',
        instruction:
          'Vous interrogez 3 serveurs miroirs en parallèle et voulez le premier SUCCÈS (en ignorant les erreurs individuelles tant qu’un miroir répond). Lequel choisir ?',
        concepts: ['Promise.all', 'Promise.allSettled', 'Promise.race', 'Promise.any'],
        options: [
          'Promise.any([s1, s2, s3])',
          'Promise.race([s1, s2, s3])',
          'Promise.all([s1, s2, s3])',
          'Promise.allSettled([s1, s2, s3])',
        ],
        correctIndex: 0,
        coachTip:
          'race() s’arrête sur la 1re promesse terminée (même un rejet). any() attend le 1er succès. all() exige 100% de succès. allSettled() renvoie tous les bilans.',
        xp: 35,
      },
      {
        id: 'r03-c5',
        type: 'puzzle',
        title: 'Promisifier setTimeout pour les délais',
        instruction:
          'Complétez le helper asynchrone sleep(ms) utilisé dans les boucles de retry.',
        concepts: ['Promise', 'setTimeout()', 'async / await'],
        contextBefore: `// Utilitaire de temporisation pour backoff`,
        targetSectionLabel: 'Helper sleep(ms)',
        lines: [
          {
            indent: 0,
            tokens: ['const', 'sleep', '=', '(ms)', '=>'],
          },
          {
            indent: 1,
            tokens: ['new', 'Promise((resolve)', '=>', 'setTimeout(resolve,', 'ms));'],
          },
        ],
        contextAfter: `// Usage: await sleep(500 * 2 ** attempt);`,
        distractors: ['setInterval(resolve,', 'Promise.reject'],
        coachTip:
          'Indispensable pour espacer proprement des appels réseau asynchrones dans une boucle for...of.',
        xp: 40,
      },
    ],
  },
  {
    id: 'round-04',
    number: 4,
    title: 'Fetch API – Fondamentaux',
    subtitle: 'Request, Response, Headers, GET/POST/PUT/PATCH/DELETE, URLSearchParams & JSON',
    division: 'reseau',
    phase: 'Sac de frappe',
    estimatedMinutes: 6,
    conceptsCovered: [
      'fetch() / Request / Response / Headers',
      'GET / POST / PUT / PATCH / DELETE',
      'URL & URLSearchParams',
      'JSON.stringify() & JSON parsing',
      'Content-Type & Authorization',
    ],
    challenges: [
      {
        id: 'r04-c1',
        type: 'puzzle',
        title: 'URL, URLSearchParams & Headers',
        instruction:
          'Complétez la construction dynamique de l’URL et l’appel fetch() avec Accept: application/json.',
        concepts: ['URL', 'URLSearchParams', 'fetch()', 'Headers'],
        contextBefore: `async function searchItems(term, page = 1) {`,
        targetSectionLabel: 'Construire URL + URLSearchParams + fetch()',
        lines: [
          {
            indent: 1,
            tokens: ['const', 'url', '=', 'new', "URL('https://api.example.com/items');"],
          },
          {
            indent: 1,
            tokens: ['url.search', '=', 'new', 'URLSearchParams({', 'page,', 'q:', 'term', '}).toString();'],
          },
          {
            indent: 1,
            tokens: ['const', 'res', '=', 'await', 'fetch(url,', '{', 'headers:', '{', 'Accept:', "'application/json'", '}', '});'],
          },
        ],
        contextAfter: `  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
        distractors: ['JSON.stringify({'],
        coachTip:
          'URL et URLSearchParams encodent automatiquement tous les caractères spéciaux sans concaténation manuelle.',
        xp: 50,
      },
      {
        id: 'r04-c2',
        type: 'puzzle',
        title: 'POST JSON avec Content-Type & Authorization',
        instruction:
          'Complétez la requête POST dans cette fonction de création de ressource.',
        concepts: ['POST', 'Headers', 'Content-Type', 'Authorization', 'JSON.stringify()'],
        contextBefore: `async function createTask(payload, token) {
  const endpoint = 'https://api.example.com/tasks';`,
        targetSectionLabel: 'Configuration POST + Headers + JSON.stringify',
        lines: [
          {
            indent: 1,
            tokens: ['const', 'res', '=', 'await', 'fetch(endpoint,', '{'],
          },
          {
            indent: 2,
            tokens: ['method:', "'POST',"],
          },
          {
            indent: 2,
            tokens: ['headers:', '{', "'Content-Type':", "'application/json',", 'Authorization:', '`Bearer ${token}`', '},'],
          },
          {
            indent: 2,
            tokens: ['body:', 'JSON.stringify(payload)'],
          },
          {
            indent: 1,
            tokens: ['});'],
          },
        ],
        contextAfter: `  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}`,
        distractors: ["method: 'PUT',", 'JSON.parse(payload)'],
        coachTip:
          'Toujours sérialiser les objets JS avec JSON.stringify() et préciser Content-Type: application/json pour le serveur.',
        xp: 55,
      },
      {
        id: 'r04-c3',
        type: 'quiz',
        title: 'GET, POST, PUT, PATCH, DELETE',
        instruction:
          'Quel verbe HTTP remplace entièrement une ressource (idempotent), par opposition au verbe qui ne modifie qu’un seul champ ?',
        concepts: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        options: [
          'PUT remplace la ressource entière ; PATCH applique une modification partielle',
          'PATCH remplace la ressource entière ; PUT modifie un seul champ',
          'POST remplace la ressource entière de manière idempotente',
          'DELETE met à jour partiellement la ressource',
        ],
        correctIndex: 0,
        coachTip:
          'GET lit, POST crée, PUT remplace intégralement, PATCH modifie partiellement, DELETE supprime.',
        xp: 30,
      },
      {
        id: 'r04-c4',
        type: 'puzzle',
        title: 'Objet Request, Headers et Response parsing',
        instruction:
          'Instanciez explicitement new Headers() et new Request() puis parsez la Response en JSON.',
        concepts: ['Request', 'Response', 'Headers', 'JSON parsing'],
        contextBefore: `// Construction explicite avec les objets natifs Fetch`,
        targetSectionLabel: 'new Headers + new Request + res.json()',
        lines: [
          {
            indent: 0,
            tokens: ['const', 'headers', '=', 'new', "Headers({ 'Accept': 'application/json' });"],
          },
          {
            indent: 0,
            tokens: ['const', 'req', '=', 'new', "Request('/api/profile',", '{', 'method:', "'GET',", 'headers', '});'],
          },
          {
            indent: 0,
            tokens: ['const', 'res', '=', 'await', 'fetch(req);'],
          },
          {
            indent: 0,
            tokens: ['const', 'data', '=', 'await', 'res.json();'],
          },
        ],
        contextAfter: `console.log(res.status, res.statusText, data);`,
        distractors: ['JSON.stringify(res)'],
        coachTip:
          'Manipuler new Request() et new Headers() est idéal pour inspecter ou cloner une requête avant de l’envoyer (ex: dans un wrapper ou un Service Worker).',
        xp: 50,
      },
    ],
  },
  {
    id: 'round-05',
    number: 5,
    title: 'Gestion des Erreurs & Statuts HTTP',
    subtitle: 'Response.ok, status, statusText, codes 2xx/3xx/4xx/5xx et Custom Errors',
    division: 'reseau',
    phase: "Pattes d'ours",
    estimatedMinutes: 5,
    conceptsCovered: [
      'Response.ok / status / statusText',
      'Codes HTTP 2xx, 3xx, 4xx, 5xx',
      'Network Errors vs HTTP Errors',
      'JSON parsing sécurisé',
    ],
    challenges: [
      {
        id: 'r05-c1',
        type: 'quiz',
        title: 'Codes HTTP : 2xx, 3xx, 4xx, 5xx',
        instruction:
          'Quelle association entre famille de codes HTTP et signification est exacte ?',
        concepts: ['Codes 2xx', '3xx', '4xx', '5xx'],
        options: [
          '2xx Succès · 3xx Redirection/Cache (304) · 4xx Erreur client · 5xx Erreur serveur',
          '2xx Cache · 3xx Succès · 4xx Erreur serveur · 5xx Erreur réseau',
          '2xx Succès · 3xx Erreur client · 4xx Redirection · 5xx Timeout',
          'Toutes les familles >= 300 font rejeter fetch() automatiquement',
        ],
        correctIndex: 0,
        coachTip:
          '2xx (200 OK, 201 Created, 204 No Content), 3xx (301/302 Redirect, 304 Not Modified), 4xx (400/401/403/404/422/429), 5xx (500/502/503).',
        xp: 35,
      },
      {
        id: 'r05-c2',
        type: 'puzzle',
        title: 'Vérifier Response.ok, status & statusText',
        instruction:
          'Complétez le garde-fou HTTP et la classe HttpError dans cette fonction de chargement.',
        concepts: ['Response.ok', 'Response.status', 'Response.statusText', 'Custom Errors'],
        contextBefore: `class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function fetchJsonSafe(url) {
  const res = await fetch(url);`,
        targetSectionLabel: 'Garde-fou !res.ok avec status et statusText',
        lines: [
          {
            indent: 1,
            tokens: ['if', '(!res.ok)', '{'],
          },
          {
            indent: 2,
            tokens: ['throw', 'new', 'HttpError(res.status,', '`HTTP ${res.status}: ${res.statusText}`);'],
          },
          {
            indent: 1,
            tokens: ['}'],
          },
          {
            indent: 1,
            tokens: ['return', 'res.json();'],
          },
        ],
        contextAfter: `}`,
        distractors: ['if (res.status === 200)'],
        coachTip:
          'fetch() ne rejette pas sur 404 ou 500 ! Vérifier !res.ok (qui couvre status 200–299) et lever HttpError est obligatoire.',
        xp: 50,
      },
      {
        id: 'r05-c3',
        type: 'puzzle',
        title: 'JSON parsing protégé (204 No Content & HTML 502)',
        instruction:
          'Complétez la validation avant res.json() pour éviter SyntaxError sur réponse vide ou page HTML.',
        concepts: ['JSON parsing', 'Response.headers', 'Validation des réponses'],
        contextBefore: `async function parseApiBody(res) {`,
        targetSectionLabel: 'Gérer 204 et vérifier Content-Type',
        lines: [
          {
            indent: 1,
            tokens: ['if', '(res.status', '===', '204)', 'return', 'null;'],
          },
          {
            indent: 1,
            tokens: ['const', 'ct', '=', "res.headers.get('content-type')", '??', "'';"],
          },
          {
            indent: 1,
            tokens: ['if', "(!ct.includes('application/json'))", 'throw', 'new', "Error('Format non JSON');"],
          },
          {
            indent: 1,
            tokens: ['return', 'await', 'res.json();'],
          },
        ],
        contextAfter: `}`,
        distractors: ['return res.text();'],
        coachTip:
          'En cas de 502 Bad Gateway, un reverse proxy renvoie souvent du HTML. Tester content-type avant res.json() évite le crash de parsing.',
        xp: 55,
      },
      {
        id: 'r05-c4',
        type: 'quiz',
        title: 'Stratégie de Retry : 4xx vs 5xx',
        instruction:
          'Votre client reçoit 422 Unprocessable Entity après soumission d’un formulaire. Faut-il relancer la requête automatiquement ?',
        concepts: ['4xx', '5xx', 'Error Handling'],
        options: [
          'Non : 4xx signale des données invalides côté client, un retry à l’identique échouera aussi',
          'Oui : il faut retry 3 fois sur toute erreur >= 400',
          'Oui : 422 signifie que le serveur redémarre',
          'Il faut convertir le statut en 200',
        ],
        correctIndex: 0,
        coachTip:
          'On ne retry que les pannes transitoires (5xx, erreurs réseau, ou 429 Too Many Requests avec backoff).',
        xp: 35,
      },
    ],
  },
  {
    id: 'round-06',
    number: 6,
    title: 'Configuration Avancée de Fetch',
    subtitle: 'credentials, mode, cache, redirect, keepalive et priority',
    division: 'reseau',
    phase: "Pattes d'ours",
    estimatedMinutes: 5,
    conceptsCovered: [
      'credentials / mode / cache / redirect',
      'Request / Response / Headers',
      'keepalive / priority / referrerPolicy',
    ],
    challenges: [
      {
        id: 'r06-c1',
        type: 'puzzle',
        title: 'Configurer credentials, mode, cache et redirect',
        instruction:
          'Complétez les 4 options de configuration de fetch() pour une session cross-origin sans cache.',
        concepts: ['credentials', 'mode', 'cache', 'redirect'],
        contextBefore: `async function fetchSession() {`,
        targetSectionLabel: 'Options RequestInit (mode, credentials, cache, redirect)',
        lines: [
          {
            indent: 1,
            tokens: ['return', "fetch('https://auth.example.com/me',", '{'],
          },
          {
            indent: 2,
            tokens: ['mode:', "'cors',"],
          },
          {
            indent: 2,
            tokens: ['credentials:', "'include',"],
          },
          {
            indent: 2,
            tokens: ['cache:', "'no-store',"],
          },
          {
            indent: 2,
            tokens: ['redirect:', "'follow'"],
          },
          {
            indent: 1,
            tokens: ['});'],
          },
        ],
        contextAfter: `}`,
        distractors: ["credentials: 'omit',", "mode: 'no-cors',"],
        coachTip:
          "credentials: 'include' envoie les cookies sur un domaine tiers ; cache: 'no-store' contourne le cache HTTP ; redirect: 'follow' (ou 'manual'/'error') contrôle les 3xx.",
        xp: 55,
      },
      {
        id: 'r06-c2',
        type: 'quiz',
        title: 'keepalive pour télémétrie avant fermeture d’onglet',
        instruction:
          'Vous envoyez un événement au moment où l’utilisateur ferme la page (visibilitychange). Quelle option empêche le navigateur d’annuler le fetch ?',
        concepts: ['keepalive', 'priority', 'Request Options'],
        options: [
          'keepalive: true',
          "redirect: 'follow'",
          "referrerPolicy: 'no-referrer'",
          "cache: 'force-cache'",
        ],
        correctIndex: 0,
        coachTip:
          'keepalive: true permet à la requête de survivre à la fermeture de la page (jusqu’à 64 Ko).',
        xp: 35,
      },
      {
        id: 'r06-c3',
        type: 'quiz',
        title: 'Pourquoi éviter mode: "no-cors" pour des JSON ?',
        instruction:
          'Si vous forcez mode: "no-cors" vers une API tierce, que contient l’objet Response retourné ?',
        concepts: ['mode', 'Response', 'CORS'],
        options: [
          'Une réponse "opaque" : status vaut 0 et body/headers sont illisibles en JS',
          'Le JSON complet sans cookies',
          'Une erreur 403 automatique',
          'Uniquement les headers de réponse',
        ],
        correctIndex: 0,
        coachTip:
          'no-cors ne contourne pas CORS : il rend la réponse opaque. La vraie autorisation se fait via Access-Control-Allow-Origin côté serveur.',
        xp: 40,
      },
    ],
  },
];
