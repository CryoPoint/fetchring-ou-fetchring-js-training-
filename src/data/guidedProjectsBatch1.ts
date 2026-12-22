import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_1: GuidedFullProject[] = [
  {
    id: 'guided-autocomplete',
    number: 5,
    title: 'Autocomplétion Utilisateurs (Debounce + Abort)',
    subtitle:
      'Validation de saisie (>= 2 caractères), Debounce 300ms, AbortController anti-race, validation Array.isArray() et rendu DOM sécurisé.',
    category: 'recherche-abort',
    apiLabel: 'Debounce · AbortController · AbortError · Validation JSON',
    htmlStructure: `<main class="container">
    <h1>Recherche Rapide Membres</h1>
    <form id="searchForm">
        <input type="search" id="champRecherche" placeholder="Taper au moins 2 lettres..." minlength="2">
        <button type="button" id="btnAnnuler">Annuler</button>
    </form>
    <p id="compteur">0 résultat</p>
    <ul id="suggestions"></ul>
    <p id="statut" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & État réseau',
        analysisNote: 'Repérez les 4 éléments HTML et déclarez le timer Debounce + le contrôleur AbortController.',
        puzzle: {
          id: 'gp05-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. Constantes DOM & Contrôleur',
          instruction: 'Déclarez les sélecteurs et les variables de contrôle réseau.',
          concepts: ['querySelector()', 'AbortController', 'let'],
          lines: [
            { indent: 0, tokens: ['const', 'champ', '=', 'document.querySelector("#champRecherche");'] },
            { indent: 0, tokens: ['const', 'btnAnnuler', '=', 'document.querySelector("#btnAnnuler");'] },
            { indent: 0, tokens: ['const', 'suggestions', '=', 'document.querySelector("#suggestions");'] },
            { indent: 0, tokens: ['const', 'statut', '=', 'document.querySelector("#statut");'] },
            { indent: 0, tokens: ['let', 'controller', '=', 'null;', 'let', 'timer', '=', 'null;'] },
          ],
          coachTip: 'Toujours isoler controller et timer en haut du scope pour pouvoir annuler à tout moment.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Événements input (Debounce) & Annulation manuelle',
        analysisNote: 'Validez la longueur minimale avant de lancer le timer, et permettez l’annulation immédiate via #btnAnnuler.',
        puzzle: {
          id: 'gp05-s2',
          type: 'puzzle',
          xp: 45,
          title: '2. Événements Debounce & Cancel',
          instruction: 'Branchez Debounce sur #champRecherche et abort() sur #btnAnnuler.',
          concepts: ['Debounce', 'clearTimeout()', 'AbortController.abort()'],
          lines: [
            { indent: 0, tokens: ['champ.addEventListener("input",', 'e', '=>', '{'] },
            { indent: 1, tokens: ['clearTimeout(timer);'] },
            { indent: 1, tokens: ['const', 'q', '=', 'e.target.value.trim();'] },
            { indent: 1, tokens: ['if (q.length < 2)', '{', 'controller?.abort();', 'suggestions.replaceChildren();', 'return;', '}'] },
            { indent: 1, tokens: ['timer', '=', 'setTimeout(()', '=>', 'rechercher(q),', '300);'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['btnAnnuler.addEventListener("click",', '()', '=>', 'controller?.abort());'] },
          ],
          coachTip: 'Si l’utilisateur efface sa saisie (< 2 caractères), on annule aussi la requête précédente en vol.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Fetch sécurisé : Abort, res.ok & Validation JSON',
        analysisNote: 'Coupez la requête précédente, utilisez AbortSignal.any(), vérifiez res.ok et validez que la réponse est un tableau.',
        puzzle: {
          id: 'gp05-s3',
          type: 'puzzle',
          xp: 55,
          title: '3. Fetch avec AbortSignal & Validation',
          instruction: 'Écrivez rechercher(q) en gérant AbortError sans afficher de faux message rouge.',
          concepts: ['AbortSignal.any()', 'AbortSignal.timeout()', 'Response.ok', 'Array.isArray()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'rechercher(q)', '{'] },
            { indent: 1, tokens: ['controller?.abort();'] },
            { indent: 1, tokens: ['controller', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['statut.textContent', '=', '"Recherche...";'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'signal', '=', 'AbortSignal.any([controller.signal,', 'AbortSignal.timeout(4000)]);'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://dummyjson.com/users/search?q=${encodeURIComponent(q)}`,', '{', 'signal', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'data', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['const', 'users', '=', 'Array.isArray(data?.users) ? data.users : [];'] },
            { indent: 2, tokens: ['afficherResultats(users);'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'if (err.name !== "AbortError") statut.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'encodeURIComponent(q) + Array.isArray() + AbortError guard : trois réflexes pro indispensables.',
        },
      },
      {
        stepNumber: 4,
        title: '4. Filtrer, rendre le DOM & mettre à jour le compteur',
        analysisNote: 'Videz #suggestions, gérez l’Empty State, puis créez les <li> avec textContent.',
        puzzle: {
          id: 'gp05-s4',
          type: 'puzzle',
          xp: 40,
          title: '4. Rendu DOM & Compteur',
          instruction: 'Assemblez afficherResultats(users) avec replaceChildren() et createElement().',
          concepts: ['replaceChildren()', 'createElement()', 'textContent', 'Empty State'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherResultats(users)', '{'] },
            { indent: 1, tokens: ['suggestions.replaceChildren();'] },
            { indent: 1, tokens: ['document.querySelector("#compteur").textContent', '=', '`${users.length} résultat(s)`;'] },
            { indent: 1, tokens: ['if (!users.length)', '{', 'statut.textContent = "Aucun membre trouvé.";', 'return;', '}'] },
            { indent: 1, tokens: ['statut.textContent', '=', '"";'] },
            { indent: 1, tokens: ['for', '(const', 'u', 'of', 'users)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.textContent = `${u.firstName} ${u.lastName}`;', 'suggestions.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Rendu 100% protégé contre XSS grâce à textContent.',
        },
      },
    ],
  },
  {
    id: 'guided-github',
    number: 6,
    title: 'Explorateur GitHub Repos (URL + Timeout + Tri)',
    subtitle:
      'Construire des URLs via URL/URLSearchParams, contrôler la concurrence avec AbortController, valider le schéma et trier par étoiles.',
    category: 'recherche-abort',
    apiLabel: 'URL · URLSearchParams · AbortSignal.timeout · .sort()',
    htmlStructure: `<main class="container">
    <h1>Explorateur Dépôts</h1>
    <form id="repoForm">
        <input type="text" id="motCle" placeholder="Mot-clé (ex: fetch)..." required>
        <select id="triEtoiles">
            <option value="stars">Plus d'étoiles</option>
            <option value="name">Nom A-Z</option>
        </select>
        <button type="submit">Chercher</button>
    </form>
    <p id="totalEtoiles">0 étoiles</p>
    <ul id="listeRepos"></ul>
    <p id="erreur" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & State',
        analysisNote: 'Capturez #repoForm, #motCle, #triEtoiles, #listeRepos, #erreur et initialisez le state + AbortController.',
        puzzle: {
          id: 'gp06-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & State',
          instruction: 'Déclarez les sélecteurs et l’état des dépôts.',
          concepts: ['querySelector()', 'State', 'AbortController'],
          lines: [
            { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#repoForm");'] },
            { indent: 0, tokens: ['const', 'motCle', '=', 'document.querySelector("#motCle");'] },
            { indent: 0, tokens: ['const', 'triSelect', '=', 'document.querySelector("#triEtoiles");'] },
            { indent: 0, tokens: ['const', 'liste', '=', 'document.querySelector("#listeRepos");'] },
            { indent: 0, tokens: ['const', 'erreurEl', '=', 'document.querySelector("#erreur");'] },
            { indent: 0, tokens: ['const', 'state', '=', '{', 'repos:', '[],', 'sort:', '"stars"', '};'] },
            { indent: 0, tokens: ['let', 'ctrl', '=', 'null;'] },
          ],
          coachTip: 'Séparer state.repos et state.sort permet de re-trier localement sans refaire d’appel réseau.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Événements submit + validation & change tri',
        analysisNote: 'Validez que le mot-clé n’est pas vide au submit avant d’appeler chargerRepos().',
        puzzle: {
          id: 'gp06-s2',
          type: 'puzzle',
          xp: 40,
          title: '2. Soumission validée & Tri',
          instruction: 'Branchez submit avec trim() et le changement de tri.',
          concepts: ['preventDefault()', 'Validation', 'addEventListener()'],
          lines: [
            { indent: 0, tokens: ['form.addEventListener("submit",', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'q', '=', 'motCle.value.trim();'] },
            { indent: 1, tokens: ['if (!q)', '{', 'erreurEl.textContent = "Entrez un mot-clé.";', 'return;', '}'] },
            { indent: 1, tokens: ['chargerRepos(q);'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['triSelect.addEventListener("change",', 'e', '=>', '{', 'state.sort = e.target.value;', 'afficherRepos();', '});'] },
          ],
          coachTip: 'Ne jamais envoyer une requête réseau avec une query vide.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Construire URLSearchParams + Fetch + AbortSignal.any',
        analysisNote: 'Utilisez new URL() + URLSearchParams, combinez ctrl.signal et AbortSignal.timeout(5000), et vérifiez res.ok.',
        puzzle: {
          id: 'gp06-s3',
          type: 'puzzle',
          xp: 55,
          title: '3. URL + AbortSignal.any + Validation',
          instruction: 'Assemblez chargerRepos(q) avec gestion des 403/429 rate-limit.',
          concepts: ['URL', 'URLSearchParams', 'AbortSignal.any()', 'Response.ok'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerRepos(q)', '{'] },
            { indent: 1, tokens: ['ctrl?.abort();', 'ctrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['const', 'url', '=', 'new', 'URL("https://api.github.com/search/repositories");'] },
            { indent: 1, tokens: ['url.search', '=', 'new', 'URLSearchParams({', 'q,', 'per_page:', '10', '}).toString();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(url,', '{', 'headers:', '{', 'Accept:', '"application/vnd.github+json"', '},', 'signal:', 'AbortSignal.any([ctrl.signal, AbortSignal.timeout(5000)])', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`GitHub HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'json', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['state.repos', '=', 'Array.isArray(json.items) ? json.items : [];', 'afficherRepos();'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'if (err.name !== "AbortError") erreurEl.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Le header Accept précis et la garde Array.isArray(json.items) sécurisent le parsing.',
        },
      },
      {
        stepNumber: 4,
        title: '4. Trier, rendre & calculer le total d’étoiles',
        analysisNote: 'Copiez avec slice(), triez selon state.sort, rendez les <li> et calculez totalEtoiles via reduce().',
        puzzle: {
          id: 'gp06-s4',
          type: 'puzzle',
          xp: 45,
          title: '4. Tri, Rendu DOM & Reduce',
          instruction: 'Complétez afficherRepos() sans muter state.repos.',
          concepts: ['Array.slice()', 'Array.sort()', 'Array.reduce()', 'replaceChildren()'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherRepos()', '{'] },
            { indent: 1, tokens: ['liste.replaceChildren();'] },
            { indent: 1, tokens: ['const', 'tries', '=', 'state.repos.slice().sort((a, b)', '=>', 'state.sort === "stars" ? b.stargazers_count - a.stargazers_count : a.name.localeCompare(b.name));'] },
            { indent: 1, tokens: ['for', '(const', 'r', 'of', 'tries)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.textContent = `${r.name} (★ ${r.stargazers_count})`;', 'liste.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['const', 'sum', '=', 'tries.reduce((acc, r)', '=>', 'acc + (r.stargazers_count ?? 0),', '0);'] },
            { indent: 1, tokens: ['document.querySelector("#totalEtoiles").textContent', '=', '`${sum} étoiles`;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Même en triant à répétition, slice() protège le tableau state.repos.',
        },
      },
    ],
  },
  {
    id: 'guided-pagination',
    number: 7,
    title: 'Lecteur Paginé Précédent / Suivant (JSONPlaceholder)',
    subtitle:
      'Pagination stricte par curseur page/limit, verrou anti-double-clic isLoading, AbortController sur changement de page et états UI.',
    category: 'recherche-abort',
    apiLabel: 'Pagination · URLSearchParams · AbortController · Verrou Loading',
    htmlStructure: `<main class="container">
    <h1>Articles Paginés</h1>
    <div class="pagination">
        <button id="btnPrev" disabled>Précédent</button>
        <span id="pageLabel">Page 1</span>
        <button id="btnNext">Suivant</button>
    </div>
    <ul id="articles"></ul>
    <p id="statut" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & State de pagination',
        analysisNote: 'Stockez page, limit, hasMore, isLoading et le contrôleur d’annulation.',
        puzzle: {
          id: 'gp07-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & State pagination',
          instruction: 'Déclarez les boutons de navigation, la liste et l’état paginé.',
          concepts: ['querySelector()', 'Pagination', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'btnPrev', '=', 'document.querySelector("#btnPrev");'] },
            { indent: 0, tokens: ['const', 'btnNext', '=', 'document.querySelector("#btnNext");'] },
            { indent: 0, tokens: ['const', 'pageLabel', '=', 'document.querySelector("#pageLabel");'] },
            { indent: 0, tokens: ['const', 'articles', '=', 'document.querySelector("#articles");'] },
            { indent: 0, tokens: ['const', 'statut', '=', 'document.querySelector("#statut");'] },
            { indent: 0, tokens: ['const', 'state', '=', '{', 'page:', '1,', 'limit:', '5,', 'hasMore:', 'true', '};'] },
            { indent: 0, tokens: ['let', 'pageCtrl', '=', 'null;'] },
          ],
          coachTip: 'Conserver limit en constante/state permet de déduire hasMore facilement.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Événements Précédent / Suivant sécurisés',
        analysisNote: 'Empêchez page < 1 sur Précédent et bloquez Suivant si !state.hasMore.',
        puzzle: {
          id: 'gp07-s2',
          type: 'puzzle',
          xp: 35,
          title: '2. Navigation Précédent / Suivant',
          instruction: 'Branchez les deux boutons de pagination avec bornes.',
          concepts: ['addEventListener()', 'Conditions'],
          lines: [
            { indent: 0, tokens: ['btnPrev.addEventListener("click",', '()', '=>', '{'] },
            { indent: 1, tokens: ['if (state.page > 1)', 'chargerPage(state.page - 1);'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['btnNext.addEventListener("click",', '()', '=>', '{'] },
            { indent: 1, tokens: ['if (state.hasMore)', 'chargerPage(state.page + 1);'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Même si un bouton est disabled en HTML, on double toujours la garde en JS.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Charger la page avec AbortController & Validation',
        analysisNote: 'Si l’utilisateur clique vite 3 fois sur Suivant, abort() annule les pages intermédiaires et évite un désordre d’affichage.',
        puzzle: {
          id: 'gp07-s3',
          type: 'puzzle',
          xp: 55,
          title: '3. Fetch paginé + AbortController',
          instruction: 'Implémentez chargerPage(num) avec finally() pour réactiver les contrôles.',
          concepts: ['AbortController', 'URLSearchParams', 'Response.ok', 'finally()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerPage(num)', '{'] },
            { indent: 1, tokens: ['pageCtrl?.abort();', 'pageCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['statut.textContent', '=', '"Chargement...";'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({', '_page:', 'num,', '_limit:', 'state.limit', '});'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/posts?${qs}`,', '{', 'signal:', 'pageCtrl.signal', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'items', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['if (!Array.isArray(items))', 'throw', 'new', 'Error("Format invalide");'] },
            { indent: 2, tokens: ['state.page', '=', 'num;', 'state.hasMore', '=', 'items.length === state.limit;'] },
            { indent: 2, tokens: ['afficherArticles(items);'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'if (err.name !== "AbortError") statut.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'AbortController sur pagination garantit que cliquer 5 fois vite n’affiche jamais la page 2 après la page 5.',
        },
      },
      {
        stepNumber: 4,
        title: '4. Rendu DOM, mise à jour des boutons & Init',
        analysisNote: 'Affichez les articles avec createElement, mettez à jour disabled sur btnPrev/btnNext et lancez chargerPage(1).',
        puzzle: {
          id: 'gp07-s4',
          type: 'puzzle',
          xp: 40,
          title: '4. Rendu, état des boutons & Init',
          instruction: 'Complétez afficherArticles(items) et l’initialisation.',
          concepts: ['replaceChildren()', 'disabled', 'Initialisation'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherArticles(items)', '{'] },
            { indent: 1, tokens: ['articles.replaceChildren();'] },
            { indent: 1, tokens: ['pageLabel.textContent', '=', '`Page ${state.page}`;'] },
            { indent: 1, tokens: ['btnPrev.disabled', '=', 'state.page <= 1;'] },
            { indent: 1, tokens: ['btnNext.disabled', '=', '!state.hasMore;'] },
            { indent: 1, tokens: ['statut.textContent', '=', 'items.length ? "" : "Fin du flux.";'] },
            { indent: 1, tokens: ['for', '(const', 'a', 'of', 'items)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.textContent = `#${a.id} · ${a.title}`;', 'articles.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['chargerPage(1);'] },
          ],
          coachTip: 'L’état des boutons est entièrement dérivé de state.page et state.hasMore.',
        },
      },
    ],
  },
  {
    id: 'guided-infinitescroll',
    number: 8,
    title: 'Mur Social Infinite Scroll (IntersectionObserver + Throttle)',
    subtitle:
      'Chargement progressif au scroll sans doublons, verrou isLoading, déconnexion propre de l’observer et AbortController.',
    category: 'recherche-abort',
    apiLabel: 'Infinite Scroll · IntersectionObserver · Throttle · Dédoublonnage',
    htmlStructure: `<main class="container">
    <h1>Fil d'Actualité</h1>
    <p id="compteur">0 posts chargés</p>
    <ul id="feed"></ul>
    <div id="sentinel">Chargement automatique...</div>
    <p id="erreur" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & State de flux',
        analysisNote: 'Capturez #feed, #sentinel, #compteur, #erreur et déclarez page, isLoading, hasMore et seenIds (Set).',
        puzzle: {
          id: 'gp08-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & State Infinite Scroll',
          instruction: 'Initialisez les nœuds DOM et le Set anti-doublon.',
          concepts: ['querySelector()', 'Set', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'feed', '=', 'document.querySelector("#feed");'] },
            { indent: 0, tokens: ['const', 'sentinel', '=', 'document.querySelector("#sentinel");'] },
            { indent: 0, tokens: ['const', 'compteur', '=', 'document.querySelector("#compteur");'] },
            { indent: 0, tokens: ['const', 'erreurEl', '=', 'document.querySelector("#erreur");'] },
            { indent: 0, tokens: ['const', 'seenIds', '=', 'new', 'Set();'] },
            { indent: 0, tokens: ['let', 'page = 1;', 'let', 'isLoading = false;', 'let', 'hasMore = true;'] },
          ],
          coachTip: 'Un Set seenIds empêche d’insérer deux fois un même post si le serveur insère de nouveaux éléments entre deux pages.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fetch de la page suivante avec verrou & Timeout',
        analysisNote: 'Bloquez si isLoading || !hasMore, utilisez AbortSignal.timeout(5000), filtrez les doublons et relâchez isLoading dans finally.',
        puzzle: {
          id: 'gp08-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Chargement paginé verrouillé',
          instruction: 'Écrivez loadNextBatch() avec garde isLoading, AbortSignal.timeout et Set.',
          concepts: ['AbortSignal.timeout()', 'finally()', 'Array.filter()', 'Set'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'loadNextBatch()', '{'] },
            { indent: 1, tokens: ['if (isLoading || !hasMore)', 'return;'] },
            { indent: 1, tokens: ['isLoading', '=', 'true;'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://jsonplaceholder.typicode.com/posts?_page=${page}&_limit=6`,', '{', 'signal:', 'AbortSignal.timeout(5000)', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'batch', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['const', 'fresh', '=', 'batch.filter(p', '=>', '!seenIds.has(p.id));'] },
            { indent: 2, tokens: ['fresh.forEach(p', '=>', 'seenIds.add(p.id));'] },
            { indent: 2, tokens: ['appendBatch(fresh);'] },
            { indent: 2, tokens: ['hasMore', '=', 'batch.length === 6;', 'page++;'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'erreurEl.textContent = err.message;', '}', 'finally', '{', 'isLoading = false;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Sans le verrou isLoading et finally, un rebond de scroll lancerait 4 requêtes pour la même page.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Ajouter les nœuds DOM sans recréer toute la liste',
        analysisNote: 'Contrairement à replaceChildren(), un Infinite Scroll utilise append() pour conserver les éléments déjà rendus.',
        puzzle: {
          id: 'gp08-s3',
          type: 'puzzle',
          xp: 35,
          title: '3. Append incrémental & Observer cleanup',
          instruction: 'Ajoutez chaque nouvel item à #feed et déconnectez l’observer si !hasMore.',
          concepts: ['append()', 'createElement()', 'textContent'],
          lines: [
            { indent: 0, tokens: ['function', 'appendBatch(items)', '{'] },
            { indent: 1, tokens: ['for', '(const', 'p', 'of', 'items)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.textContent = p.title;', 'feed.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['compteur.textContent', '=', '`${seenIds.size} posts chargés`;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'append() évite de détruire et reconstruire le scroll déjà lu par l’utilisateur.',
        },
      },
      {
        stepNumber: 4,
        title: '4. Observer le #sentinel avec Throttle & Initialiser',
        analysisNote: 'Déclenchez loadNextBatch() dès que #sentinel devient visible, en déconnectant quand hasMore passe à false.',
        puzzle: {
          id: 'gp08-s4',
          type: 'puzzle',
          xp: 45,
          title: '4. IntersectionObserver & Init',
          instruction: 'Configurez IntersectionObserver et lancez le premier lot.',
          concepts: ['IntersectionObserver', 'disconnect()', 'Initialisation'],
          lines: [
            { indent: 0, tokens: ['const', 'observer', '=', 'new', 'IntersectionObserver((entries)', '=>', '{'] },
            { indent: 1, tokens: ['if (entries[0].isIntersecting)', '{'] },
            { indent: 2, tokens: ['loadNextBatch();'] },
            { indent: 2, tokens: ['if (!hasMore)', 'observer.disconnect();'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['observer.observe(sentinel);'] },
          ],
          coachTip: 'observer.disconnect() libère les ressources dès que la fin du flux est atteinte.',
        },
      },
    ],
  },
  {
    id: 'guided-multiapi',
    number: 9,
    title: 'Comparateur Multi-API Parallèle (Promise.allSettled)',
    subtitle:
      'Interroger 2 sources en parallèle avec AbortSignal combiné, tolérer une panne partielle via allSettled et afficher les résultats valides.',
    category: 'recherche-abort',
    apiLabel: 'Promise.allSettled · AbortController · Timeout · Validation',
    htmlStructure: `<main class="container">
    <h1>Dashboard Multi-Sources</h1>
    <button id="btnCharger">Synchroniser tout</button>
    <button id="btnStop">Stopper</button>
    <p id="bilan" aria-live="polite"></p>
    <ul id="listeSources"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Helper fetchJson résilient',
        analysisNote: 'Créez un helper commun acceptant un AbortSignal pour annuler toutes les sources d’un coup.',
        puzzle: {
          id: 'gp09-s1',
          type: 'puzzle',
          xp: 45,
          title: '1. DOM & Helper fetchJson',
          instruction: 'Sélectionnez les boutons et écrivez fetchSource(url, signal).',
          concepts: ['querySelector()', 'Response.ok', 'AbortSignal'],
          lines: [
            { indent: 0, tokens: ['const', 'btnCharger', '=', 'document.querySelector("#btnCharger");'] },
            { indent: 0, tokens: ['const', 'btnStop', '=', 'document.querySelector("#btnStop");'] },
            { indent: 0, tokens: ['const', 'bilan', '=', 'document.querySelector("#bilan");'] },
            { indent: 0, tokens: ['const', 'liste', '=', 'document.querySelector("#listeSources");'] },
            { indent: 0, tokens: ['let', 'batchCtrl', '=', 'null;'] },
            { indent: 0, tokens: ['async', 'function', 'fetchSource(url,', 'signal)', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url,', '{', 'signal', '});'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['return', 'res.json();'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Passer le même signal à plusieurs fetch() permet de tout annuler en un clic.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Lancer en parallèle avec Promise.allSettled + Timeout',
        analysisNote: 'Combinez batchCtrl.signal et timeout(4000), puis utilisez Promise.allSettled pour ne pas perdre la source valide si l’autre échoue.',
        puzzle: {
          id: 'gp09-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Promise.allSettled & AbortSignal.any',
          instruction: 'Assemblez syncAll() et comptez succès/échecs.',
          concepts: ['Promise.allSettled()', 'AbortSignal.any()', 'Array.filter()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'syncAll()', '{'] },
            { indent: 1, tokens: ['batchCtrl?.abort();', 'batchCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['const', 'signal', '=', 'AbortSignal.any([batchCtrl.signal,', 'AbortSignal.timeout(4000)]);'] },
            { indent: 1, tokens: ['const', 'results', '=', 'await', 'Promise.allSettled(['] },
            { indent: 2, tokens: ['fetchSource("https://jsonplaceholder.typicode.com/posts?_limit=3", signal),'] },
            { indent: 2, tokens: ['fetchSource("https://dummyjson.com/products?limit=3", signal)'] },
            { indent: 1, tokens: [']);'] },
            { indent: 1, tokens: ['const', 'reussis', '=', 'results.filter(r', '=>', 'r.status === "fulfilled");'] },
            { indent: 1, tokens: ['bilan.textContent', '=', '`${reussis.length}/${results.length} sources prêtes`;'] },
            { indent: 1, tokens: ['afficherBilan(results);'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Promise.allSettled ne rejette jamais : chaque entrée porte status === "fulfilled" ou "rejected".',
        },
      },
      {
        stepNumber: 3,
        title: '3. Rendu DOM mixte & Branchement des boutons',
        analysisNote: 'Affichez chaque source (succès ou raison d’échec) et reliez #btnCharger et #btnStop.',
        puzzle: {
          id: 'gp09-s3',
          type: 'puzzle',
          xp: 45,
          title: '3. Rendu des résultats & Événements',
          instruction: 'Assemblez afficherBilan(results) et les listeners.',
          concepts: ['replaceChildren()', 'for...of', 'addEventListener()'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherBilan(results)', '{'] },
            { indent: 1, tokens: ['liste.replaceChildren();'] },
            { indent: 1, tokens: ['for', '(const', 'r', 'of', 'results)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");'] },
            { indent: 2, tokens: ['li.textContent', '=', 'r.status === "fulfilled" ? "OK · Données reçues" : `Échec · ${r.reason?.message}`;'] },
            { indent: 2, tokens: ['liste.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnCharger.addEventListener("click",', 'syncAll);'] },
            { indent: 0, tokens: ['btnStop.addEventListener("click",', '()', '=>', 'batchCtrl?.abort());'] },
          ],
          coachTip: 'Afficher clairement les échecs partiels rassure l’utilisateur plutôt que d’afficher une page blanche.',
        },
      },
    ],
  },
];
