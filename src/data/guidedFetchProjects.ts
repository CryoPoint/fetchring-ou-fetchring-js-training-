import { GuidedFullProject } from '../types/training';

export const GUIDED_FETCH_PROJECTS: GuidedFullProject[] = [
  {
    id: 'guided-shop',
    number: 2,
    title: 'Boutique & Panier Fetch API (DummyJSON)',
    subtitle:
      'Construisez toute l’application e-commerce depuis le HTML seul : Fetch avec AbortController, Debounce, filtres multi-critères, panier reduce() et rendu DOM.',
    category: 'recherche-abort',
    apiLabel: 'DummyJSON · AbortController · Debounce · filter/sort/reduce',
    htmlStructure: `<main class="container">
    <h1>Boutique Boxing Gear</h1>

    <form id="ajoutForm">
        <input type="text" id="nomProduit" placeholder="Nom produit..." required>
        <input type="number" id="prixProduit" placeholder="Prix €" min="1" required>
        <button type="submit">Ajouter au catalogue</button>
    </form>

    <section class="stats">
        <div><strong id="nbProduits">0</strong><small>Articles</small></div>
        <div><strong id="prixMoyen">0 €</strong><small>Prix moyen</small></div>
        <div><strong id="totalPanier">0 €</strong><small>Panier</small></div>
    </section>

    <section class="filters">
        <input type="search" id="recherche" placeholder="Rechercher via API...">
        <select id="filtrePrix">
            <option value="all">Tous les prix</option>
            <option value="budget">Moins de 50 €</option>
            <option value="pro">50 € et plus</option>
        </select>
        <select id="tri">
            <option value="asc">Prix croissant</option>
            <option value="desc">Prix décroissant</option>
        </select>
    </section>

    <ul id="catalogue"></ul>
    <p id="message" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Déclarer les constantes DOM',
        analysisNote: 'Capturez les éléments du formulaire, les compteurs stats, les filtres et #catalogue.',
        puzzle: {
          id: 'gs-s01',
          type: 'puzzle',
          xp: 30,
          title: '1. Déclarer les constantes DOM',
          instruction: 'Sélectionnez les éléments HTML requis par l’application boutique.',
          concepts: ['document.querySelector()', 'const'],
          lines: [
            { indent: 0, tokens: ['const', 'ajoutForm', '=', 'document.querySelector("#ajoutForm");'] },
            { indent: 0, tokens: ['const', 'nomInput', '=', 'document.querySelector("#nomProduit");'] },
            { indent: 0, tokens: ['const', 'prixInput', '=', 'document.querySelector("#prixProduit");'] },
            { indent: 0, tokens: ['const', 'recherche', '=', 'document.querySelector("#recherche");'] },
            { indent: 0, tokens: ['const', 'filtrePrix', '=', 'document.querySelector("#filtrePrix");'] },
            { indent: 0, tokens: ['const', 'tri', '=', 'document.querySelector("#tri");'] },
            { indent: 0, tokens: ['const', 'catalogue', '=', 'document.querySelector("#catalogue");'] },
            { indent: 0, tokens: ['const', 'message', '=', 'document.querySelector("#message");'] },
          ],
          coachTip: 'Groupez toutes les références DOM au sommet du script.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Créer le State',
        analysisNote: 'Déclarez products, cart, les critères filter/search/sort et le contrôleur réseau.',
        puzzle: {
          id: 'gs-s02',
          type: 'puzzle',
          xp: 35,
          title: '2. Créer le State',
          instruction: 'Initialisez l’état boutique avec panier persisté et contrôleur AbortController.',
          concepts: ['State', 'AbortController', '??'],
          lines: [
            { indent: 0, tokens: ['const', 'state', '=', '{'] },
            { indent: 1, tokens: ['products:', '[],'] },
            { indent: 1, tokens: ['cart:', 'JSON.parse(localStorage.getItem("cart"))', '??', '[],'] },
            { indent: 1, tokens: ['search:', '"",', 'priceFilter:', '"all",', 'sort:', '"asc"'] },
            { indent: 0, tokens: ['};'] },
            { indent: 0, tokens: ['let', 'searchCtrl', '=', 'null;'] },
          ],
          coachTip: 'Garder searchCtrl hors de state facilite l’annulation immédiate des recherches concurrentes.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Déclarer les événements (Debounce + API)',
        analysisNote: 'Débouncez la saisie #recherche avant d’appeler chargerProduitsAPI(), et écoutez #filtrePrix / #tri.',
        puzzle: {
          id: 'gs-s03',
          type: 'puzzle',
          xp: 45,
          title: '3. Déclarer les événements',
          instruction: 'Branchez le Debounce 300ms sur #recherche et les changements de filtre/tri.',
          concepts: ['Debounce', 'addEventListener()'],
          lines: [
            { indent: 0, tokens: ['let', 'timer;'] },
            { indent: 0, tokens: ['recherche.addEventListener("input",', 'e', '=>', '{'] },
            { indent: 1, tokens: ['clearTimeout(timer);'] },
            { indent: 1, tokens: ['timer', '=', 'setTimeout(()', '=>', 'chargerProduitsAPI(e.target.value),', '300);'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['filtrePrix.addEventListener("change",', 'e', '=>', '{', 'state.priceFilter = e.target.value;', 'afficherCatalogue();', '});'] },
            { indent: 0, tokens: ['tri.addEventListener("change",', 'e', '=>', '{', 'state.sort = e.target.value;', 'afficherCatalogue();', '});'] },
          ],
          coachTip: 'Le Debounce déclenche le fetch API ; les selects locaux réaffichent sans appel réseau.',
        },
      },
      {
        stepNumber: 4,
        title: '4–7. Formulaire : récupérer, valider, créer & ajouter',
        analysisNote: 'Récupérez nom/prix, validez (> 0), créez l’objet produit et ajoutez-le à state.products.',
        puzzle: {
          id: 'gs-s04',
          type: 'puzzle',
          xp: 45,
          title: '4–7. Soumission & Ajout produit',
          instruction: 'Assemblez la chaîne submit → validation → création d’objet → ajout + rendu.',
          concepts: ['preventDefault()', 'Validation', 'unshift()'],
          lines: [
            { indent: 0, tokens: ['ajoutForm.addEventListener("submit",', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'title', '=', 'nomInput.value.trim();'] },
            { indent: 1, tokens: ['const', 'price', '=', 'Number(prixInput.value);'] },
            { indent: 1, tokens: ['if', '(!title', '||', 'price <= 0)', 'return;'] },
            { indent: 1, tokens: ['state.products.unshift({', 'id:', 'Date.now(),', 'title,', 'price', '});'] },
            { indent: 1, tokens: ['afficherCatalogue();', 'ajoutForm.reset();'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'unshift() place le nouvel article directement en tête de liste.',
        },
      },
      {
        stepNumber: 5,
        title: '8. Filtrer et trier les données',
        analysisNote: 'Filtrez par tranche de prix ("budget" < 50, "pro" >= 50) puis triez sans muter (slice + sort).',
        puzzle: {
          id: 'gs-s08',
          type: 'puzzle',
          xp: 45,
          title: '8. Filtrer et trier les données',
          instruction: 'Écrivez obtenirProduits() avec filter() par prix et sort() asc/desc.',
          concepts: ['Array.filter()', 'Array.slice()', 'Array.sort()'],
          lines: [
            { indent: 0, tokens: ['function', 'obtenirProduits()', '{'] },
            { indent: 1, tokens: ['return', 'state.products'] },
            { indent: 2, tokens: ['.filter(p', '=>', 'state.priceFilter === "all"', '||', '(state.priceFilter === "budget" ? p.price < 50 : p.price >= 50))'] },
            { indent: 2, tokens: ['.slice().sort((a,', 'b)', '=>', 'state.sort === "asc" ? a.price - b.price : b.price - a.price);'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Ternaire lisible dans filter() et sort() pour éviter de dupliquer la logique.',
        },
      },
      {
        stepNumber: 6,
        title: '9–10. Afficher & Créer les éléments HTML',
        analysisNote: 'Videz #catalogue avec replaceChildren(), bouclez avec for...of et attachez un bouton data-action="add-cart".',
        puzzle: {
          id: 'gs-s09',
          type: 'puzzle',
          xp: 50,
          title: '9–10. Rendu DOM sécurisé du catalogue',
          instruction: 'Assemblez afficherCatalogue() avec Empty State, createElement et append.',
          concepts: ['replaceChildren()', 'createElement()', 'textContent', 'dataset'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherCatalogue()', '{'] },
            { indent: 1, tokens: ['catalogue.replaceChildren();'] },
            { indent: 1, tokens: ['const', 'items', '=', 'obtenirProduits();'] },
            { indent: 1, tokens: ['if (!items.length)', '{', 'message.textContent = "Aucun produit.";', 'calculerStats(items);', 'return;', '}'] },
            { indent: 1, tokens: ['message.textContent', '=', '"";'] },
            { indent: 1, tokens: ['for', '(const', 'p', 'of', 'items)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.dataset.id = String(p.id);'] },
            { indent: 2, tokens: ['const', 'label', '=', 'document.createElement("span");', 'label.textContent = `${p.title} - ${p.price} €`;'] },
            { indent: 2, tokens: ['const', 'btn', '=', 'document.createElement("button");', 'btn.textContent = "Ajouter au panier";', 'btn.dataset.action = "add-cart";'] },
            { indent: 2, tokens: ['li.append(label,', 'btn);', 'catalogue.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['calculerStats(items);'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'dataset.action="add-cart" permettra à l’étape suivante de gérer tous les clics en 1 listener.',
        },
      },
      {
        stepNumber: 7,
        title: '11–12. Panier (CRUD) & Statistiques (reduce)',
        analysisNote: 'Ajoutez au panier via closest(), puis calculez prix moyen et total panier via reduce().',
        puzzle: {
          id: 'gs-s11',
          type: 'puzzle',
          xp: 55,
          title: '11–12. Panier & Statistiques reduce()',
          instruction: 'Gérez le clic panier et calculez nbProduits, prixMoyen et totalPanier.',
          concepts: ['Event Delegation', 'closest()', 'Array.reduce()'],
          lines: [
            { indent: 0, tokens: ['catalogue.addEventListener("click",', 'e', '=>', '{'] },
            { indent: 1, tokens: ['const', 'btn', '=', 'e.target.closest(\'[data-action="add-cart"]\');'] },
            { indent: 1, tokens: ['if (!btn)', 'return;'] },
            { indent: 1, tokens: ['const', 'prod', '=', 'state.products.find(p', '=>', 'p.id === Number(btn.closest("li").dataset.id));'] },
            { indent: 1, tokens: ['if (prod)', '{', 'state.cart.push(prod);', 'localStorage.setItem("cart", JSON.stringify(state.cart));', 'calculerStats(obtenirProduits());', '}'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['function', 'calculerStats(items)', '{'] },
            { indent: 1, tokens: ['const', 'moy', '=', 'items.length ? Math.round(items.reduce((a, p) => a + p.price, 0) / items.length) : 0;'] },
            { indent: 1, tokens: ['const', 'totalCart', '=', 'state.cart.reduce((a, p)', '=>', 'a + p.price,', '0);'] },
            { indent: 1, tokens: ['document.querySelector("#nbProduits").textContent', '=', 'items.length;'] },
            { indent: 1, tokens: ['document.querySelector("#prixMoyen").textContent', '=', '`${moy} €`;'] },
            { indent: 1, tokens: ['document.querySelector("#totalPanier").textContent', '=', '`${totalCart} €`;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Toujours vérifier items.length > 0 avant de diviser dans une moyenne pour éviter NaN !',
        },
      },
      {
        stepNumber: 8,
        title: '13. Charger via Fetch + AbortController & Initialiser',
        analysisNote: 'Implémentez chargerProduitsAPI(q) avec URLSearchParams, AbortController et ignore AbortError, puis lancez l’init.',
        puzzle: {
          id: 'gs-s13',
          type: 'puzzle',
          xp: 60,
          title: '13. Fetch API + AbortController + Init',
          instruction: 'Assemblez le chargement API DummyJSON et l’appel d’initialisation.',
          concepts: ['fetch()', 'AbortController', 'URLSearchParams', 'AbortError'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerProduitsAPI(q', '=', '"")', '{'] },
            { indent: 1, tokens: ['searchCtrl?.abort();'] },
            { indent: 1, tokens: ['searchCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'qs', '=', 'new', 'URLSearchParams({', 'q,', 'limit:', '8', '});'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(`https://dummyjson.com/products/search?${qs}`,', '{', 'signal:', 'searchCtrl.signal', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', '{ products }', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['state.products', '=', 'products;', 'afficherCatalogue();'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'if (err.name !== "AbortError") message.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['chargerProduitsAPI();'] },
          ],
          coachTip: 'Projet complet terminé : du HTML brut jusqu’à la synchronisation Fetch API annulable !',
        },
      },
    ],
  },
  {
    id: 'guided-crm',
    number: 3,
    title: 'Annuaire Combattants CRUD (ReqRes + Fetch)',
    subtitle:
      'Construisez un CRUD réseau complet depuis le HTML : wrapper Fetch (POST/PATCH/DELETE), Optimistic UI avec rollback, filtres et délégation DOM.',
    category: 'dom-crud',
    apiLabel: 'ReqRes · POST/PATCH/DELETE · Optimistic UI · Fetch Wrapper',
    htmlStructure: `<main class="container">
    <h1>Roster Combattants</h1>

    <form id="fighterForm">
        <input type="text" id="nom" placeholder="Nom du boxeur..." required>
        <select id="categorie">
            <option value="Welter">Poids Welter</option>
            <option value="Moyen">Poids Moyen</option>
            <option value="Lourd">Poids Lourd</option>
        </select>
        <button type="submit">Inscrire</button>
    </form>

    <section class="stats">
        <div><strong id="totalBoxeurs">0</strong><small>Inscrits</small></div>
        <div><strong id="nbChampions">0</strong><small>Champions</small></div>
    </section>

    <section class="filters">
        <input type="search" id="recherche" placeholder="Filtrer par nom...">
        <select id="filtreCat">
            <option value="all">Toutes catégories</option>
            <option value="Welter">Welter</option>
            <option value="Moyen">Moyen</option>
            <option value="Lourd">Lourd</option>
        </select>
    </section>

    <ul id="roster"></ul>
    <p id="statusMsg" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Fetch Wrapper centralisé',
        analysisNote: 'Capturez les nœuds HTML et créez le wrapper apiRequest() gérant Content-Type, Authorization et !res.ok.',
        puzzle: {
          id: 'gc-s01',
          type: 'puzzle',
          xp: 50,
          title: '1. DOM & Fetch Wrapper centralisé',
          instruction: 'Déclarez les sélecteurs clés et le wrapper apiRequest(path, options).',
          concepts: ['querySelector()', 'Fetch Wrapper', 'Response.ok', 'Authorization'],
          lines: [
            { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#fighterForm");'] },
            { indent: 0, tokens: ['const', 'roster', '=', 'document.querySelector("#roster");'] },
            { indent: 0, tokens: ['const', 'statusMsg', '=', 'document.querySelector("#statusMsg");'] },
            { indent: 0, tokens: ['async', 'function', 'apiRequest(path,', 'opts', '=', '{})', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(`https://reqres.in/api${path}`,', '{'] },
            { indent: 2, tokens: ['...opts,', 'headers:', '{', '"Content-Type":', '"application/json",', 'Authorization:', '"Bearer jwt-demo",', '...opts.headers', '}'] },
            { indent: 1, tokens: ['});'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}: ${res.statusText}`);'] },
            { indent: 1, tokens: ['return', 'res.status === 204 ? null : res.json();'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Gérer status === 204 évite un crash de res.json() après un DELETE réussi.',
        },
      },
      {
        stepNumber: 2,
        title: '2–3. State & Événements de filtrage',
        analysisNote: 'Stockez fighters, search et category dans state puis reliez #recherche et #filtreCat.',
        puzzle: {
          id: 'gc-s02',
          type: 'puzzle',
          xp: 40,
          title: '2–3. State & Événements',
          instruction: 'Initialisez le state et écoutez la recherche et le filtre catégorie.',
          concepts: ['State', 'addEventListener()'],
          lines: [
            { indent: 0, tokens: ['const', 'state', '=', '{', 'fighters:', '[],', 'search:', '"",', 'category:', '"all"', '};'] },
            { indent: 0, tokens: ['document.querySelector("#recherche").addEventListener("input",', 'e', '=>', '{', 'state.search = e.target.value;', 'afficherRoster();', '});'] },
            { indent: 0, tokens: ['document.querySelector("#filtreCat").addEventListener("change",', 'e', '=>', '{', 'state.category = e.target.value;', 'afficherRoster();', '});'] },
          ],
          coachTip: 'Chaque changement de filtre met à jour state et déclenche le rendu.',
        },
      },
      {
        stepNumber: 3,
        title: '4–7. Formulaire POST + Optimistic UI',
        analysisNote: 'Récupérez nom/catégorie, validez, affichez immédiatement (optimiste), envoyez POST et restaurez en catch() si échec.',
        puzzle: {
          id: 'gc-s04',
          type: 'puzzle',
          xp: 60,
          title: '4–7. POST avec Optimistic UI & Rollback',
          instruction: 'Assemblez la création optimiste avec sauvegarde de prev pour rollback.',
          concepts: ['POST', 'Optimistic UI', 'JSON.stringify()', 'try / catch'],
          lines: [
            { indent: 0, tokens: ['form.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'name', '=', 'document.querySelector("#nom").value.trim();'] },
            { indent: 1, tokens: ['const', 'job', '=', 'document.querySelector("#categorie").value;'] },
            { indent: 1, tokens: ['if (!name)', 'return;'] },
            { indent: 1, tokens: ['const', 'prev', '=', 'structuredClone(state.fighters);'] },
            { indent: 1, tokens: ['state.fighters.unshift({', 'id:', 'Date.now(),', 'name,', 'job,', 'champion:', 'false', '});'] },
            { indent: 1, tokens: ['afficherRoster();', 'form.reset();'] },
            { indent: 1, tokens: ['try', '{', 'await', 'apiRequest("/users",', '{', 'method:', '"POST",', 'body:', 'JSON.stringify({ name, job })', '});', '}'] },
            { indent: 1, tokens: ['catch', '(err)', '{', 'state.fighters = prev;', 'afficherRoster();', 'statusMsg.textContent = err.message;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'structuredClone(state.fighters) garantit un snapshot 100% isolé pour le rollback.',
        },
      },
      {
        stepNumber: 4,
        title: '8–10. Filtrer, afficher & créer les éléments DOM',
        analysisNote: 'Filtrez par nom et catégorie, videz #roster et créez chaque carte avec boutons PATCH et DELETE.',
        puzzle: {
          id: 'gc-s08',
          type: 'puzzle',
          xp: 55,
          title: '8–10. Filtrage & Rendu DOM',
          instruction: 'Assemblez afficherRoster() avec filter(), replaceChildren() et createElement().',
          concepts: ['Array.filter()', 'replaceChildren()', 'createElement()', 'for...of'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherRoster()', '{'] },
            { indent: 1, tokens: ['roster.replaceChildren();'] },
            { indent: 1, tokens: ['const', 'list', '=', 'state.fighters.filter(f', '=>', 'f.name.toLowerCase().includes(state.search.toLowerCase())', '&&', '(state.category === "all" || f.job === state.category));'] },
            { indent: 1, tokens: ['for', '(const', 'f', 'of', 'list)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.dataset.id = String(f.id);'] },
            { indent: 2, tokens: ['const', 'txt', '=', 'document.createElement("span");', 'txt.textContent = `${f.name} (${f.job})`;'] },
            { indent: 2, tokens: ['const', 'del', '=', 'document.createElement("button");', 'del.textContent = "Retirer";', 'del.dataset.action = "delete";'] },
            { indent: 2, tokens: ['li.append(txt,', 'del);', 'roster.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['majStats();'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Un seul pipeline clair : filter() → replaceChildren() → for...of → majStats().',
        },
      },
      {
        stepNumber: 5,
        title: '11–13. CRUD DELETE, Stats & Initialisation GET',
        analysisNote: 'Supprimez avec DELETE, mettez à jour les compteurs et chargez les profils initiaux via GET.',
        puzzle: {
          id: 'gc-s11',
          type: 'puzzle',
          xp: 55,
          title: '11–13. DELETE, Stats & Init GET',
          instruction: 'Complétez la suppression déléguée, majStats() et le chargement initial GET.',
          concepts: ['DELETE', 'GET', 'closest()', 'filter()'],
          lines: [
            { indent: 0, tokens: ['roster.addEventListener("click",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['const', 'btn', '=', 'e.target.closest(\'[data-action="delete"]\');'] },
            { indent: 1, tokens: ['if (!btn)', 'return;'] },
            { indent: 1, tokens: ['const', 'id', '=', 'Number(btn.closest("li").dataset.id);'] },
            { indent: 1, tokens: ['state.fighters', '=', 'state.fighters.filter(f', '=>', 'f.id !== id);'] },
            { indent: 1, tokens: ['afficherRoster();', 'await', 'apiRequest(`/users/${id}`,', '{', 'method:', '"DELETE"', '}).catch(() => {});'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['function', 'majStats()', '{', 'document.querySelector("#totalBoxeurs").textContent = state.fighters.length;', '}'] },
            { indent: 0, tokens: ['apiRequest("/users").then(({ data })', '=>', '{', 'state.fighters = data.map(u => ({ id: u.id, name: u.first_name, job: "Welter" }));', 'afficherRoster();', '});'] },
          ],
          coachTip: 'Le mapping initial adapte le format API { first_name } vers votre modèle local { name, job }.',
        },
      },
    ],
  },
  {
    id: 'guided-geo',
    number: 4,
    title: 'Explorateur Pays & Météo (REST Countries + Open-Meteo)',
    subtitle:
      'Reconstruisez tout le JS depuis le HTML seul : Cache Map, AbortSignal.timeout(), Retry Backoff, Object.values(), filter() et stats.',
    category: 'resilience-cache',
    apiLabel: 'REST Countries · Open-Meteo · Timeout · Retry · Map Cache',
    htmlStructure: `<main class="container">
    <h1>Camp International</h1>

    <section class="controls">
        <select id="regionSelect">
            <option value="europe">Europe</option>
            <option value="africa">Afrique</option>
            <option value="asia">Asie</option>
        </select>
        <input type="search" id="recherchePays" placeholder="Filtrer par pays ou langue...">
        <select id="filtrePop">
            <option value="0">Toutes populations</option>
            <option value="10000000">&gt; 10M habitants</option>
            <option value="50000000">&gt; 50M habitants</option>
        </select>
    </section>

    <section class="stats">
        <div><strong id="nbPays">0</strong><small>Pays affichés</small></div>
        <div><strong id="popTotale">0 M</strong><small>Population cumulée</small></div>
    </section>

    <ul id="paysListe"></ul>
    <p id="message" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1–2. Constantes DOM, State & Cache Map',
        analysisNote: 'Capturez les sélecteurs et créez un cache Map pour éviter les requêtes répétées sur la même région.',
        puzzle: {
          id: 'gg-s01',
          type: 'puzzle',
          xp: 40,
          title: '1–2. DOM, State & Cache Map',
          instruction: 'Déclarez les constantes DOM, le state et la Map de cache.',
          concepts: ['querySelector()', 'State', 'Map (Request Caching)'],
          lines: [
            { indent: 0, tokens: ['const', 'regionSelect', '=', 'document.querySelector("#regionSelect");'] },
            { indent: 0, tokens: ['const', 'recherchePays', '=', 'document.querySelector("#recherchePays");'] },
            { indent: 0, tokens: ['const', 'filtrePop', '=', 'document.querySelector("#filtrePop");'] },
            { indent: 0, tokens: ['const', 'paysListe', '=', 'document.querySelector("#paysListe");'] },
            { indent: 0, tokens: ['const', 'regionCache', '=', 'new', 'Map();'] },
            { indent: 0, tokens: ['const', 'state', '=', '{', 'countries:', '[],', 'search:', '"",', 'minPop:', '0', '};'] },
          ],
          coachTip: 'Utiliser une Map indexée par nom de région rend les changements d’onglets instantanés.',
        },
      },
      {
        stepNumber: 2,
        title: '3–5. Fetch résilient : Timeout, Retry & Exponential Backoff',
        analysisNote: 'Vérifiez le cache, sinon tentez jusqu’à 3 fois avec AbortSignal.timeout(4000) et sleep(500 * 2 ** i).',
        puzzle: {
          id: 'gg-s03',
          type: 'puzzle',
          xp: 60,
          title: '3–5. Fetch avec Cache, Timeout & Backoff',
          instruction: 'Assemblez chargerRegion(region) avec cache Map, timeout et retry exponentiel.',
          concepts: ['AbortSignal.timeout()', 'Retry', 'Exponential Backoff', 'Object.values()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'chargerRegion(region)', '{'] },
            { indent: 1, tokens: ['if (regionCache.has(region))', '{', 'state.countries = regionCache.get(region);', 'afficherPays();', 'return;', '}'] },
            { indent: 1, tokens: ['for', '(let', 'i = 0;', 'i < 3;', 'i++)', '{'] },
            { indent: 2, tokens: ['try', '{'] },
            { indent: 3, tokens: ['const', 'res', '=', 'await', 'fetch(`https://restcountries.com/v3.1/region/${region}`,', '{', 'signal:', 'AbortSignal.timeout(4000)', '});'] },
            { indent: 3, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 3, tokens: ['const', 'raw', '=', 'await', 'res.json();'] },
            { indent: 3, tokens: ['state.countries', '=', 'raw.map(c', '=>', '({', 'name:', 'c.name?.common', '??', '"?",', 'pop:', 'c.population', '??', '0,', 'langs:', 'Object.values(c.languages ?? {})', '}));'] },
            { indent: 3, tokens: ['regionCache.set(region,', 'state.countries);', 'afficherPays();', 'return;'] },
            { indent: 2, tokens: ['}', 'catch', '{', 'await new Promise(r => setTimeout(r, 500 * 2 ** i));', '}'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Vous combinez ici Cache Map + Timeout natif + Exponential Backoff + normalisation Nested JSON.',
        },
      },
      {
        stepNumber: 3,
        title: '6–10. Filtrer multi-critères, trier & rendre le DOM',
        analysisNote: 'Filtrez par nom OU langue parlée (some) ET population >= minPop, puis rendez les <li> via createElement.',
        puzzle: {
          id: 'gg-s06',
          type: 'puzzle',
          xp: 55,
          title: '6–10. Filter (nom/langue + pop) & Rendu DOM',
          instruction: 'Assemblez afficherPays() avec filter(), some(), sort() et createElement().',
          concepts: ['Array.filter()', 'Array.some()', 'Array.sort()', 'replaceChildren()'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherPays()', '{'] },
            { indent: 1, tokens: ['paysListe.replaceChildren();'] },
            { indent: 1, tokens: ['const', 'q', '=', 'state.search.toLowerCase();'] },
            { indent: 1, tokens: ['const', 'visibles', '=', 'state.countries'] },
            { indent: 2, tokens: ['.filter(c', '=>', 'c.pop >= state.minPop', '&&', '(c.name.toLowerCase().includes(q)', '||', 'c.langs.some(l => l.toLowerCase().includes(q))))'] },
            { indent: 2, tokens: ['.slice().sort((a,', 'b)', '=>', 'b.pop - a.pop);'] },
            { indent: 1, tokens: ['for', '(const', 'c', 'of', 'visibles)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");'] },
            { indent: 2, tokens: ['li.textContent', '=', '`${c.name} · ${(c.pop / 1e6).toFixed(1)}M (${c.langs.join(", ")})`;'] },
            { indent: 2, tokens: ['paysListe.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 1, tokens: ['calculerTotaux(visibles);'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Combiner filter() + some() permet de chercher un pays aussi bien par son nom que par une langue parlée !',
        },
      },
      {
        stepNumber: 4,
        title: '11–13. Statistiques (reduce), Événements & Init',
        analysisNote: 'Calculez la population cumulée via reduce(), reliez les 3 contrôles HTML et chargez "europe" au démarrage.',
        puzzle: {
          id: 'gg-s11',
          type: 'puzzle',
          xp: 45,
          title: '11–13. Stats reduce(), Événements & Init',
          instruction: 'Complétez calculerTotaux(), les listeners et l’appel initial chargerRegion("europe").',
          concepts: ['Array.reduce()', 'addEventListener()', 'Initialisation'],
          lines: [
            { indent: 0, tokens: ['function', 'calculerTotaux(list)', '{'] },
            { indent: 1, tokens: ['const', 'sum', '=', 'list.reduce((acc,', 'c)', '=>', 'acc + c.pop,', '0);'] },
            { indent: 1, tokens: ['document.querySelector("#nbPays").textContent', '=', 'list.length;'] },
            { indent: 1, tokens: ['document.querySelector("#popTotale").textContent', '=', '`${(sum / 1e6).toFixed(1)} M`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['regionSelect.addEventListener("change",', 'e', '=>', 'chargerRegion(e.target.value));'] },
            { indent: 0, tokens: ['recherchePays.addEventListener("input",', 'e', '=>', '{', 'state.search = e.target.value;', 'afficherPays();', '});'] },
            { indent: 0, tokens: ['filtrePop.addEventListener("change",', 'e', '=>', '{', 'state.minPop = Number(e.target.value);', 'afficherPays();', '});'] },
            { indent: 0, tokens: ['chargerRegion("europe");'] },
          ],
          coachTip: 'En 4 blocs logiques, toute l’application géographique résiliente est reconstruite de A à Z.',
        },
      },
    ],
  },
];
