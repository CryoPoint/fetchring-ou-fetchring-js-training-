import { MiniProjectDefinition } from '../types/training';

const TODO_HTML_CONTEXT = `<main class="container">
    <h1>Todo Manager</h1>

    <form id="formulaire">
        <input type="text" id="tache" placeholder="Ajouter une tâche..." maxlength="150" required>
        <button type="submit">Ajouter</button>
    </form>

    <section class="stats">
        <div><strong id="total">0</strong><small>Total</small></div>
        <div><strong id="enCours">0</strong><small>En cours</small></div>
        <div><strong id="terminees">0</strong><small>Terminées</small></div>
    </section>

    <section class="filters">
        <input type="search" id="recherche" placeholder="Rechercher...">
        <select id="filtre">
            <option value="all">Toutes</option>
            <option value="todo">En cours</option>
            <option value="done">Terminées</option>
        </select>
        <select id="tri">
            <option value="recent">Plus récentes</option>
            <option value="old">Plus anciennes</option>
            <option value="az">A - Z</option>
            <option value="za">Z - A</option>
        </select>
    </section>

    <ul id="liste"></ul>
    <p id="message" aria-live="polite"></p>
</main>`;

const TODO_CONTEXT_BEFORE = `// 1. Sélecteurs DOM
const formulaire = document.querySelector("#formulaire");
const input = document.querySelector("#tache");
const liste = document.querySelector("#liste");
const recherche = document.querySelector("#recherche");
const filtre = document.querySelector("#filtre");
const tri = document.querySelector("#tri");
const message = document.querySelector("#message");
const total = document.querySelector("#total");
const enCours = document.querySelector("#enCours");
const terminees = document.querySelector("#terminees");

// 2. État de l'application
const state = {
    tasks: JSON.parse(localStorage.getItem("tasks")) ?? [],
    filter: "all",
    search: "",
    sort: "recent"
};

// 3. Sauvegarder
function sauvegarder() {
    localStorage.setItem("tasks", JSON.stringify(state.tasks));
}

// 4. Statistiques
function afficherStatistiques() {
    const totalTaches = state.tasks.length;
    const nombreTerminees = state.tasks.filter(task => task.completed).length;
    total.textContent = totalTaches;
    terminees.textContent = nombreTerminees;
    enCours.textContent = totalTaches - nombreTerminees;
}

// 5. Filtrer et trier
function obtenirTaches() {
    let donnees = state.tasks.filter(task => {
        const correspondRecherche = task.title.toLowerCase().includes(state.search.toLowerCase());
        const correspondFiltre =
            state.filter === "all" ||
            (state.filter === "todo" && !task.completed) ||
            (state.filter === "done" && task.completed);
        return correspondRecherche && correspondFiltre;
    });

    donnees.sort((a, b) => {
        switch (state.sort) {
            case "recent": return b.id - a.id;
            case "old": return a.id - b.id;
            case "az": return a.title.localeCompare(b.title);
            case "za": return b.title.localeCompare(a.title);
            default: return 0;
        }
    });
    return donnees;
}

// 6. Afficher les tâches
function afficherTaches() {
    liste.replaceChildren();
    const donnees = obtenirTaches();

    if (donnees.length === 0) {
        message.textContent = state.tasks.length === 0
            ? "Aucune tâche. Ajoutez votre première tâche !"
            : "Aucun résultat trouvé.";
        afficherStatistiques();
        return;
    }

    message.textContent = "";

    for (const task of donnees) {
        const li = document.createElement("li");
        const checkbox = document.createElement("input");
        const span = document.createElement("span");
        const actions = document.createElement("div");
        const modifier = document.createElement("button");
        const supprimer = document.createElement("button");

        li.dataset.id = task.id;
        if (task.completed) li.classList.add("terminee");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "toggle";
        checkbox.setAttribute("aria-label", "Terminer la tâche");

        span.textContent = task.title;
        actions.classList.add("actions");

        modifier.textContent = "Modifier";
        modifier.classList.add("edit");
        modifier.dataset.action = "edit";

        supprimer.textContent = "Supprimer";
        supprimer.classList.add("delete");
        supprimer.dataset.action = "delete";

        actions.append(modifier, supprimer);
        li.append(checkbox, span, actions);
        liste.append(li);
    }
    afficherStatistiques();
}

// 7. Ajouter une tâche
formulaire.addEventListener("submit", event => {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) return;
    state.tasks.push({ id: Date.now(), title, completed: false });
    sauvegarder();
    afficherTaches();
    formulaire.reset();
    input.focus();
});

// 8. Gérer les actions (Event Delegation)
liste.addEventListener("click", event => {
    const bouton = event.target.closest("[data-action]");
    if (!bouton) return;
    const li = bouton.closest("li");
    if (!li) return;
    const id = Number(li.dataset.id);
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;

    if (bouton.dataset.action === "delete") {
        state.tasks = state.tasks.filter(t => t.id !== id);
    } else if (bouton.dataset.action === "edit") {
        const nouveauTitre = prompt("Modifier la tâche :", task.title);
        if (nouveauTitre === null || !nouveauTitre.trim()) return;
        task.title = nouveauTitre.trim();
    }
    sauvegarder();
    afficherTaches();
});

// 9. Marquer comme terminée
liste.addEventListener("change", event => {
    if (!event.target.matches('[data-action="toggle"]')) return;
    const li = event.target.closest("li");
    const task = state.tasks.find(t => t.id === Number(li.dataset.id));
    if (!task) return;
    task.completed = event.target.checked;
    sauvegarder();
    afficherTaches();
});`;

const TODO_CONTEXT_AFTER = `// 11. Filtres
filtre.addEventListener("change", event => {
    state.filter = event.target.value;
    afficherTaches();
});

// 12. Tri
tri.addEventListener("change", event => {
    state.sort = event.target.value;
    afficherTaches();
});

// 13. Initialisation
afficherTaches();`;

export const MINI_PROJECTS: MiniProjectDefinition[] = [
  {
    id: 'todomanager',
    matchNumber: 1,
    apiName: 'Todo Manager',
    title: 'Application DOM complète + Debounce sur la recherche',
    subtitle:
      'Tout le code complet du Todo Manager (HTML + 13 sections JS : DOM, filter/sort, Event Delegation, localStorage) est présent : complétez uniquement la section 10 (Debounce).',
    endpointPreview: 'DOM + localStorage + Debounce + Sync JSONPlaceholder /todos',
    skillsApplied: ['DOM complet', 'filter / sort', 'for...of', 'closest / matches', 'Debounce'],
    xp: 120,
    puzzle: {
      id: 'mp-todomanager',
      type: 'puzzle',
      xp: 120,
      title: 'Combat 1 : Todo Manager — Section 10 (Recherche Debounce)',
      instruction:
        'Tout le reste du Todo Manager (sections 1–9 et 11–13) est déjà en place. Complétez uniquement le Debounce au niveau de // 10. Recherche.',
      concepts: ['Debounce', 'clearTimeout()', 'setTimeout()', 'addEventListener()'],
      htmlContext: TODO_HTML_CONTEXT,
      contextBefore: TODO_CONTEXT_BEFORE,
      targetSectionLabel: '10. Recherche avec Debounce (300ms)',
      lines: [
        {
          indent: 0,
          tokens: ['let', 'searchTimer;'],
        },
        {
          indent: 0,
          tokens: ['recherche.addEventListener("input",', 'event', '=>', '{'],
        },
        {
          indent: 1,
          tokens: ['clearTimeout(searchTimer);'],
        },
        {
          indent: 1,
          tokens: ['searchTimer', '=', 'setTimeout(()', '=>', '{'],
        },
        {
          indent: 2,
          tokens: ['state.search', '=', 'event.target.value;'],
        },
        {
          indent: 2,
          tokens: ['afficherTaches();'],
        },
        {
          indent: 1,
          tokens: ['},', '300);'],
        },
        {
          indent: 0,
          tokens: ['});'],
        },
      ],
      contextAfter: TODO_CONTEXT_AFTER,
      distractors: ['clearInterval(searchTimer);'],
      coachTip:
        'Vous voyez toute l’architecture d’un module réel (sélection, state, rendu replaceChildren, délégation closest/matches) tout en ne complétant que le bloc Debounce ciblé.',
    },
  },
  {
    id: 'jsonplaceholder',
    matchNumber: 2,
    apiName: 'JSONPlaceholder',
    title: 'Flux de Posts avec Filter, Map & États UI',
    subtitle:
      'Construire une fonction fetchPosts() qui récupère les articles, filtre par auteur (.filter), formate le rendu (.map) et gère Loading / Empty / Error.',
    endpointPreview: 'https://jsonplaceholder.typicode.com/posts?_limit=20',
    skillsApplied: ['fetch()', 'Response.ok', '.filter()', '.map()', 'for...of', 'Loading / Empty / Error'],
    xp: 110,
    puzzle: {
      id: 'mp-jsonplaceholder',
      type: 'puzzle',
      xp: 110,
      title: 'Combat 2 : Pipeline JSONPlaceholder',
      instruction:
        'Assemblez la fonction fetchPostsByUser(userId) avec vérification res.ok, .filter(), et .map().',
      concepts: ['fetch()', 'Response.ok', '.filter()', '.map()'],
      contextBefore: `const statusEl = document.querySelector('#status');
const listEl = document.querySelector('#posts');`,
      targetSectionLabel: 'Fonction fetchPostsByUser(userId)',
      lines: [
        {
          indent: 0,
          tokens: ['async', 'function', 'fetchPostsByUser(userId)', '{'],
        },
        {
          indent: 1,
          tokens: ['const', 'res', '=', 'await', "fetch('https://jsonplaceholder.typicode.com/posts?_limit=20');"],
        },
        {
          indent: 1,
          tokens: ['if', '(!res.ok)', 'throw', 'new', 'Error(\`HTTP \${res.status}\`);'],
        },
        {
          indent: 1,
          tokens: ['const', 'posts', '=', 'await', 'res.json();'],
        },
        {
          indent: 1,
          tokens: ['return', 'posts'],
        },
        {
          indent: 2,
          tokens: ['.filter((p)', '=>', 'userId === 0', '||', 'p.userId === userId)'],
        },
        {
          indent: 2,
          tokens: ['.map((p)', '=>', '({', 'id:', 'p.id,', 'title:', 'p.title.toUpperCase()', '}));'],
        },
        {
          indent: 0,
          tokens: ['}'],
        },
      ],
      contextAfter: `// Utilisation : const items = await fetchPostsByUser(1); renderPosts(items);`,
      distractors: ['.forEach((p)'],
      coachTip:
        'Sur le Ring live ci-dessous, filtrez les vrais posts par userId, comptez les mots avec une boucle for...of et simulez une erreur HTTP 503.',
    },
  },
  {
    id: 'dummyjson',
    matchNumber: 3,
    apiName: 'DummyJSON',
    title: 'Recherche Produits : Debounce + Abort + Sort + Reduce',
    subtitle:
      'Rechercher en temps réel avec URLSearchParams, annuler l’ancienne requête via AbortController, trier les prix (.sort) et calculer la moyenne (.reduce).',
    endpointPreview: 'https://dummyjson.com/products/search?q=phone&limit=8',
    skillsApplied: ['Debounce', 'AbortController', 'URLSearchParams', '.sort()', '.reduce()'],
    xp: 130,
    puzzle: {
      id: 'mp-dummyjson',
      type: 'puzzle',
      xp: 130,
      title: 'Combat 3 : Moteur de recherche DummyJSON',
      instruction:
        'Complétez la fonction searchProducts(q, signal) au sein du module e-commerce.',
      concepts: ['AbortController', 'URLSearchParams', 'Array.sort()', 'Array.reduce()'],
      contextBefore: `let currentCtrl = null;
let timer = null;`,
      targetSectionLabel: 'Fonction searchProducts(q, signal)',
      lines: [
        {
          indent: 0,
          tokens: ['async', 'function', 'searchProducts(q,', 'signal)', '{'],
        },
        {
          indent: 1,
          tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({', 'q,', 'limit:', '8', '});'],
        },
        {
          indent: 1,
          tokens: ['const', 'res', '=', 'await', 'fetch(`https://dummyjson.com/products/search?${qs}`,', '{', 'signal', '});'],
        },
        {
          indent: 1,
          tokens: ['const', '{', 'products', '}', '=', 'await', 'res.json();'],
        },
        {
          indent: 1,
          tokens: ['return', 'products.slice().sort((a,', 'b)', '=>', 'a.price - b.price);'],
        },
        {
          indent: 0,
          tokens: ['}'],
        },
      ],
      contextAfter: `// Appelée via Debounce + currentCtrl.abort() dans l'onglet Exécuter Live`,
      distractors: ['products.splice()'],
      coachTip:
        'Destructurer { products } depuis await res.json() garde la fonction lisible. Utilisez slice().sort() pour ne jamais muter la réponse brute.',
    },
  },
  {
    id: 'reqres',
    matchNumber: 4,
    apiName: 'ReqRes',
    title: 'Wrapper CRUD, POST JSON, Bearer Auth & Optimistic UI',
    subtitle:
      'Envoyer une mutation POST/PATCH/DELETE avec Content-Type, Authorization Bearer, gestion des statuts 201/204/4xx et rollback optimiste.',
    endpointPreview: 'https://reqres.in/api/users',
    skillsApplied: ['POST / PATCH / DELETE', 'Headers', 'Bearer Token', 'JSON.stringify()', 'Optimistic UI'],
    xp: 130,
    puzzle: {
      id: 'mp-reqres',
      type: 'puzzle',
      xp: 130,
      title: 'Combat 4 : Mutation CRUD & Bearer Token',
      instruction:
        'Complétez createFighter(payload, token) pour envoyer un POST JSON authentifié.',
      concepts: ['POST', 'Headers', 'Authorization', 'JSON.stringify()'],
      contextBefore: `// Service Layer — création d'un combattant`,
      targetSectionLabel: 'Fonction createFighter(payload, token)',
      lines: [
        {
          indent: 0,
          tokens: ['async', 'function', 'createFighter(payload,', 'token)', '{'],
        },
        {
          indent: 1,
          tokens: ['const', 'res', '=', 'await', "fetch('https://reqres.in/api/users',", '{'],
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
        {
          indent: 1,
          tokens: ['if', '(!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'],
        },
        {
          indent: 1,
          tokens: ['return', 'res.json();'],
        },
        {
          indent: 0,
          tokens: ['}'],
        },
      ],
      contextAfter: `// Testez POST, PATCH et DELETE avec Optimistic UI dans l'onglet Live`,
      distractors: ['body: payload'],
      coachTip:
        'Testez le flux CRUD complet en direct : créez un boxeur (POST 201), modifiez son rôle (PATCH) ou supprimez-le (DELETE 204).',
    },
  },
  {
    id: 'restcountries',
    matchNumber: 5,
    apiName: 'REST Countries',
    title: 'Nested JSON, Object.values, structuredClone & DOM Render',
    subtitle:
      'Extraire des langues depuis des objets imbriqués (Object.values), filtrer par population et manipuler les nœuds sans innerHTML.',
    endpointPreview: 'https://restcountries.com/v3.1/region/europe?fields=name,capital,population,flags,languages',
    skillsApplied: ['Nested JSON', 'Object.values()', 'structuredClone()', '.filter()', 'textContent'],
    xp: 125,
    puzzle: {
      id: 'mp-restcountries',
      type: 'puzzle',
      xp: 125,
      title: 'Combat 5 : Parser Nested JSON REST Countries',
      instruction:
        'Complétez le mapper normalizeCountries(list) dans ce module géographique.',
      concepts: ['Nested JSON', 'Optional chaining (?.)', 'Object.values()', '.map()'],
      contextBefore: `async function loadRegion(region) {
  const res = await fetch(\`https://restcountries.com/v3.1/region/\${region}\`);
  const raw = structuredClone(await res.json());`,
      targetSectionLabel: 'Normalisation des objets imbriqués',
      lines: [
        {
          indent: 1,
          tokens: ['const', 'normalizeCountries', '=', '(list)', '=>'],
        },
        {
          indent: 2,
          tokens: ['list.map((c)', '=>', '({'],
        },
        {
          indent: 3,
          tokens: ['name:', 'c.name?.common', '??', "'Inconnu',"],
        },
        {
          indent: 3,
          tokens: ['capital:', 'c.capital?.[0]', '??', "'—',"],
        },
        {
          indent: 3,
          tokens: ['langs:', 'Object.values(c.languages', '??', '{})'],
        },
        {
          indent: 2,
          tokens: ['}));'],
        },
      ],
      contextAfter: `  return normalizeCountries(raw);
}`,
      distractors: ['c.languages.map('],
      coachTip:
        'c.languages est un dictionnaire { fra: "French", eng: "English" }. Object.values(c.languages ?? {}) le convertit proprement en Array.',
    },
  },
  {
    id: 'openmeteo',
    matchNumber: 6,
    apiName: 'Open-Meteo',
    title: 'Timeout, Cache Map, Retry Backoff & Boucle Horaire',
    subtitle:
      'Protéger l’appel météo avec AbortSignal.timeout(4000), cacher les coordonnées dans une Map et combiner temps/températures via boucle.',
    endpointPreview:
      'https://api.open-meteo.com/v1/forecast?latitude=48.8566&longitude=2.3522&hourly=temperature_2m&forecast_days=1',
    skillsApplied: ['AbortSignal.timeout()', 'Request Caching', 'Retry Backoff', 'Boucle for / .slice()', 'URL'],
    xp: 140,
    puzzle: {
      id: 'mp-openmeteo',
      type: 'puzzle',
      xp: 140,
      title: 'Combat 6 : Météo Résiliente Open-Meteo',
      instruction:
        'Complétez la fonction getWeather(lat, lon) avec cache Map et AbortSignal.timeout(4000).',
      concepts: ['AbortSignal.timeout()', 'Request Caching', 'Map', 'Array.slice()'],
      contextBefore: `const buildUrl = (lat, lon) =>
  \`https://api.open-meteo.com/v1/forecast?latitude=\${lat}&longitude=\${lon}&hourly=temperature_2m&forecast_days=1\`;`,
      targetSectionLabel: 'Cache Map + fetch avec AbortSignal.timeout(4000)',
      lines: [
        {
          indent: 0,
          tokens: ['const', 'weatherCache', '=', 'new', 'Map();'],
        },
        {
          indent: 0,
          tokens: ['async', 'function', 'getWeather(lat,', 'lon)', '{'],
        },
        {
          indent: 1,
          tokens: ['const', 'key', '=', '`${lat},${lon}`;'],
        },
        {
          indent: 1,
          tokens: ['if', '(weatherCache.has(key))', 'return', 'weatherCache.get(key);'],
        },
        {
          indent: 1,
          tokens: ['const', 'res', '=', 'await', 'fetch(buildUrl(lat, lon),', '{', 'signal:', 'AbortSignal.timeout(4000)', '});'],
        },
        {
          indent: 1,
          tokens: ['const', 'data', '=', 'await', 'res.json();'],
        },
        {
          indent: 1,
          tokens: ['weatherCache.set(key,', 'data);'],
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
      contextAfter: `// Les tableaux parallèles hourly.time et hourly.temperature_2m sont ensuite fusionnés par boucle for`,
      distractors: ['AbortController.timeout(4000)'],
      coachTip:
        'Open-Meteo renvoie deux tableaux parallèles (hourly.time et hourly.temperature_2m) : une boucle for permet de les fusionner efficacement.',
    },
  },
];
