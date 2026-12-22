import { GuidedFullProject } from '../types/training';

export const GUIDED_TODO_PROJECT: GuidedFullProject = {
  id: 'guided-todo',
  number: 1,
  title: 'Todo Manager Complet',
  subtitle:
    'Partez uniquement de la structure HTML et reconstruisez tout le JavaScript de zéro en suivant les 13 étapes d’analyse logique.',
  category: 'dom-crud',
  apiLabel: 'DOM · State · Filter/Sort · CRUD · localStorage',
  htmlStructure: `<main class="container">
    <h1>Todo Manager</h1>

    <form id="formulaire">
        <input
            type="text"
            id="tache"
            placeholder="Ajouter une tâche..."
            maxlength="150"
            required
        >
        <button type="submit">Ajouter</button>
    </form>

    <section class="stats">
        <div>
            <strong id="total">0</strong>
            <small>Total</small>
        </div>
        <div>
            <strong id="enCours">0</strong>
            <small>En cours</small>
        </div>
        <div>
            <strong id="terminees">0</strong>
            <small>Terminées</small>
        </div>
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
</main>`,
  steps: [
    {
      stepNumber: 1,
      title: '1. Déclarer les constantes DOM',
      analysisNote:
        'Repérez chaque id dans le HTML ci-contre (#formulaire, #tache, #liste, #recherche, #filtre, #tri, #message, #total, #enCours, #terminees).',
      puzzle: {
        id: 'gt-s01',
        type: 'puzzle',
        xp: 35,
        title: '1. Déclarer les constantes DOM',
        instruction: 'Connectez les éléments clés du HTML à vos constantes JavaScript.',
        concepts: ['document.querySelector()', 'const'],
        lines: [
          { indent: 0, tokens: ['const', 'formulaire', '=', 'document.querySelector("#formulaire");'] },
          { indent: 0, tokens: ['const', 'input', '=', 'document.querySelector("#tache");'] },
          { indent: 0, tokens: ['const', 'liste', '=', 'document.querySelector("#liste");'] },
          { indent: 0, tokens: ['const', 'recherche', '=', 'document.querySelector("#recherche");'] },
          { indent: 0, tokens: ['const', 'filtre', '=', 'document.querySelector("#filtre");'] },
          { indent: 0, tokens: ['const', 'tri', '=', 'document.querySelector("#tri");'] },
          { indent: 0, tokens: ['const', 'message', '=', 'document.querySelector("#message");'] },
          { indent: 0, tokens: ['const', 'total', '=', 'document.querySelector("#total");'] },
          { indent: 0, tokens: ['const', 'enCours', '=', 'document.querySelector("#enCours");'] },
          { indent: 0, tokens: ['const', 'terminees', '=', 'document.querySelector("#terminees");'] },
        ],
        distractors: ['var'],
        coachTip:
          'Toujours commencer par capturer toutes les références DOM en haut du module avec const.',
      },
    },
    {
      stepNumber: 2,
      title: '2. Créer le State',
      analysisNote:
        'Centralisez les tâches (chargées depuis localStorage avec ?? []), le filtre actif, le terme de recherche et l’ordre de tri.',
      puzzle: {
        id: 'gt-s02',
        type: 'puzzle',
        xp: 35,
        title: '2. Créer le State',
        instruction: 'Assemblez l’objet state initialisé depuis localStorage.',
        concepts: ['State', 'JSON.parse()', '??'],
        lines: [
          { indent: 0, tokens: ['const', 'state', '=', '{'] },
          { indent: 1, tokens: ['tasks:', 'JSON.parse(localStorage.getItem("tasks"))', '??', '[],'] },
          { indent: 1, tokens: ['filter:', '"all",'] },
          { indent: 1, tokens: ['search:', '"",'] },
          { indent: 1, tokens: ['sort:', '"recent"'] },
          { indent: 0, tokens: ['};'] },
        ],
        distractors: ['JSON.stringify('],
        coachTip:
          'L’opérateur ?? [] garantit un tableau vide si "tasks" n’existe pas encore dans localStorage.',
      },
    },
    {
      stepNumber: 3,
      title: '3. Déclarer les événements',
      analysisNote:
        'Observez les contrôles interactifs du HTML : submit sur #formulaire, input sur #recherche (avec Debounce), change sur #filtre et #tri.',
      puzzle: {
        id: 'gt-s03',
        type: 'puzzle',
        xp: 45,
        title: '3. Déclarer les événements',
        instruction: 'Branchez les listeners recherche (Debounce), filtre et tri.',
        concepts: ['addEventListener()', 'Debounce', 'setTimeout()'],
        lines: [
          { indent: 0, tokens: ['let', 'searchTimer;'] },
          { indent: 0, tokens: ['recherche.addEventListener("input",', 'event', '=>', '{'] },
          { indent: 1, tokens: ['clearTimeout(searchTimer);'] },
          { indent: 1, tokens: ['searchTimer', '=', 'setTimeout(()', '=>', '{', 'state.search = event.target.value;', 'afficherTaches();', '},', '250);'] },
          { indent: 0, tokens: ['});'] },
          { indent: 0, tokens: ['filtre.addEventListener("change",', 'e', '=>', '{', 'state.filter = e.target.value;', 'afficherTaches();', '});'] },
          { indent: 0, tokens: ['tri.addEventListener("change",', 'e', '=>', '{', 'state.sort = e.target.value;', 'afficherTaches();', '});'] },
        ],
        distractors: ['clearInterval(searchTimer);'],
        coachTip:
          'Chaque événement met simplement à jour state puis relance afficherTaches() : flux unidirectionnel propre !',
      },
    },
    {
      stepNumber: 4,
      title: '4. Récupérer les données du formulaire',
      analysisNote:
        'Interceptez la soumission de #formulaire avec preventDefault() et lisez la valeur nettoyée de #tache.',
      puzzle: {
        id: 'gt-s04',
        type: 'puzzle',
        xp: 35,
        title: '4. Récupérer les données du formulaire',
        instruction: 'Empêchez le rechargement de page et extrayez le texte nettoyé avec trim().',
        concepts: ['preventDefault()', 'trim()'],
        lines: [
          { indent: 0, tokens: ['formulaire.addEventListener("submit",', 'event', '=>', '{'] },
          { indent: 1, tokens: ['event.preventDefault();'] },
          { indent: 1, tokens: ['const', 'title', '=', 'input.value.trim();'] },
        ],
        distractors: ['input.textContent'],
        coachTip:
          'trim() supprime les espaces inutiles au début et à la fin avant la validation.',
      },
    },
    {
      stepNumber: 5,
      title: '5. Valider les données',
      analysisNote:
        'Vérifiez que la chaîne nettoyée n’est pas vide (et respecte la longueur max) avant de créer quoi que ce soit.',
      puzzle: {
        id: 'gt-s05',
        type: 'puzzle',
        xp: 30,
        title: '5. Valider les données',
        instruction: 'Ajoutez la garde de validation empêchant les tâches vides ou trop longues.',
        concepts: ['Form Validation', 'Early return'],
        lines: [
          { indent: 1, tokens: ['if', '(!title', '||', 'title.length > 150)', '{'] },
          { indent: 2, tokens: ['message.textContent', '=', '"Veuillez saisir une tâche valide.";'] },
          { indent: 2, tokens: ['return;'] },
          { indent: 1, tokens: ['}'] },
        ],
        distractors: ['title.length < 0'],
        coachTip:
          'Même avec maxlength="150" et required en HTML, on valide toujours en JavaScript (le HTML peut être contourné).',
      },
    },
    {
      stepNumber: 6,
      title: "6. Créer l'objet tâche",
      analysisNote:
        'Modélisez la structure exacte d’une tâche : un identifiant unique (Date.now()), son titre et son état completed.',
      puzzle: {
        id: 'gt-s06',
        type: 'puzzle',
        xp: 30,
        title: "6. Créer l'objet tâche",
        instruction: 'Construisez l’objet nouvelleTache prêt à être stocké.',
        concepts: ['Object literal', 'Date.now()'],
        lines: [
          { indent: 1, tokens: ['const', 'nouvelleTache', '=', '{'] },
          { indent: 2, tokens: ['id:', 'Date.now(),'] },
          { indent: 2, tokens: ['title,', 'completed:', 'false'] },
          { indent: 1, tokens: ['};'] },
        ],
        distractors: ['completed: true'],
        coachTip:
          'Date.now() fournit un timestamp numérique croissant qui sert aussi pour le tri "recent" / "old".',
      },
    },
    {
      stepNumber: 7,
      title: '7. Ajouter au tableau',
      analysisNote:
        'Ajoutez la nouvelle tâche au tableau state.tasks, sauvegardez, rafraîchissez l’affichage et réinitialisez le formulaire.',
      puzzle: {
        id: 'gt-s07',
        type: 'puzzle',
        xp: 35,
        title: '7. Ajouter au tableau',
        instruction: 'Insérez nouvelleTache dans state.tasks puis déclenchez sauvegarde, rendu et reset.',
        concepts: ['Array.push()', 'form.reset()', 'focus()'],
        lines: [
          { indent: 1, tokens: ['state.tasks.push(nouvelleTache);'] },
          { indent: 1, tokens: ['sauvegarder();'] },
          { indent: 1, tokens: ['afficherTaches();'] },
          { indent: 1, tokens: ['formulaire.reset();'] },
          { indent: 1, tokens: ['input.focus();'] },
          { indent: 0, tokens: ['});'] },
        ],
        distractors: ['state.tasks.pop()'],
        coachTip:
          'formulaire.reset() + input.focus() offrent une saisie fluide à la chaîne sans reprendre la souris.',
      },
    },
    {
      stepNumber: 8,
      title: '8. Filtrer et trier les données',
      analysisNote:
        'Appliquez .filter() (recherche + statut) puis .sort() selon state.sort sans muter le tableau source.',
      puzzle: {
        id: 'gt-s08',
        type: 'puzzle',
        xp: 55,
        title: '8. Filtrer et trier les données',
        instruction: 'Construisez obtenirTaches() avec filter() combiné et switch de tri.',
        concepts: ['Array.filter()', 'Array.sort()', 'localeCompare()'],
        lines: [
          { indent: 0, tokens: ['function', 'obtenirTaches()', '{'] },
          { indent: 1, tokens: ['const', 'donnees', '=', 'state.tasks.filter(t', '=>'] },
          { indent: 2, tokens: ['t.title.toLowerCase().includes(state.search.toLowerCase())', '&&'] },
          { indent: 2, tokens: ['(state.filter === "all"', '||', '(state.filter === "todo" && !t.completed)', '||', '(state.filter === "done" && t.completed))'] },
          { indent: 1, tokens: [');'] },
          { indent: 1, tokens: ['return', 'donnees.sort((a,', 'b)', '=>', '{'] },
          { indent: 2, tokens: ['if (state.sort === "recent") return b.id - a.id;'] },
          { indent: 2, tokens: ['if (state.sort === "old") return a.id - b.id;'] },
          { indent: 2, tokens: ['if (state.sort === "az") return a.title.localeCompare(b.title);'] },
          { indent: 2, tokens: ['return b.title.localeCompare(a.title);'] },
          { indent: 1, tokens: ['});'] },
          { indent: 0, tokens: ['}'] },
        ],
        distractors: ['state.tasks.splice('],
        coachTip:
          'filter() retourne un nouveau tableau, donc .sort() ne mute pas state.tasks !',
      },
    },
    {
      stepNumber: 9,
      title: "9. Créer la fonction d'affichage",
      analysisNote:
        'Videz #liste avec replaceChildren(), gérez l’Empty State dans #message, puis bouclez sur donnees avec for...of.',
      puzzle: {
        id: 'gt-s09',
        type: 'puzzle',
        xp: 45,
        title: "9. Créer la fonction d'affichage",
        instruction: 'Structurez afficherTaches() avec replaceChildren() et la gestion de liste vide.',
        concepts: ['replaceChildren()', 'Empty State', 'for...of'],
        lines: [
          { indent: 0, tokens: ['function', 'afficherTaches()', '{'] },
          { indent: 1, tokens: ['liste.replaceChildren();'] },
          { indent: 1, tokens: ['const', 'donnees', '=', 'obtenirTaches();'] },
          { indent: 1, tokens: ['if', '(donnees.length === 0)', '{'] },
          { indent: 2, tokens: ['message.textContent', '=', 'state.tasks.length === 0 ? "Aucune tâche." : "Aucun résultat.";'] },
          { indent: 2, tokens: ['afficherStatistiques();', 'return;'] },
          { indent: 1, tokens: ['}'] },
          { indent: 1, tokens: ['message.textContent', '=', '"";'] },
        ],
        distractors: ['liste.innerHTML = "";'],
        coachTip:
          'Distinguer "aucune tâche créée" et "aucun résultat pour ce filtre" améliore immédiatement l’UX.',
      },
    },
    {
      stepNumber: 10,
      title: '10. Créer les éléments HTML',
      analysisNote:
        'Pour chaque tâche, créez les nœuds (li, checkbox, span, modifier, supprimer) via createElement, textContent et append.',
      puzzle: {
        id: 'gt-s10',
        type: 'puzzle',
        xp: 55,
        title: '10. Créer les éléments HTML',
        instruction: 'Assemblez la boucle for...of qui crée et insère chaque <li> dans #liste.',
        concepts: ['document.createElement()', 'textContent', 'dataset', 'append()'],
        lines: [
          { indent: 1, tokens: ['for', '(const', 'task', 'of', 'donnees)', '{'] },
          { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");'] },
          { indent: 2, tokens: ['li.dataset.id', '=', 'String(task.id);'] },
          { indent: 2, tokens: ['if (task.completed)', 'li.classList.add("terminee");'] },
          { indent: 2, tokens: ['const', 'cb', '=', 'document.createElement("input");', 'cb.type = "checkbox";', 'cb.checked = task.completed;', 'cb.dataset.action = "toggle";'] },
          { indent: 2, tokens: ['const', 'span', '=', 'document.createElement("span");', 'span.textContent = task.title;'] },
          { indent: 2, tokens: ['const', 'del', '=', 'document.createElement("button");', 'del.textContent = "Supprimer";', 'del.dataset.action = "delete";'] },
          { indent: 2, tokens: ['li.append(cb,', 'span,', 'del);', 'liste.append(li);'] },
          { indent: 1, tokens: ['}'] },
          { indent: 1, tokens: ['afficherStatistiques();'] },
          { indent: 0, tokens: ['}'] },
        ],
        distractors: ['span.innerHTML = task.title;'],
        coachTip:
          'textContent protège contre toute faille XSS ; dataset.action prépare la délégation d’événements de l’étape 11.',
      },
    },
    {
      stepNumber: 11,
      title: '11. Gérer les interactions CRUD',
      analysisNote:
        'Utilisez Event Delegation sur #liste avec closest("[data-action]") pour delete et matches(\'[data-action="toggle"]\') pour toggle.',
      puzzle: {
        id: 'gt-s11',
        type: 'puzzle',
        xp: 55,
        title: '11. Gérer les interactions CRUD',
        instruction: 'Assemblez la suppression via filter() et le toggle via find().',
        concepts: ['Event Delegation', 'closest()', 'matches()', 'filter()', 'find()'],
        lines: [
          { indent: 0, tokens: ['liste.addEventListener("click",', 'e', '=>', '{'] },
          { indent: 1, tokens: ['const', 'btn', '=', 'e.target.closest("[data-action]");'] },
          { indent: 1, tokens: ['if (!btn', '||', 'btn.dataset.action !== "delete")', 'return;'] },
          { indent: 1, tokens: ['const', 'id', '=', 'Number(btn.closest("li").dataset.id);'] },
          { indent: 1, tokens: ['state.tasks', '=', 'state.tasks.filter(t', '=>', 't.id !== id);'] },
          { indent: 1, tokens: ['sauvegarder();', 'afficherTaches();'] },
          { indent: 0, tokens: ['});'] },
          { indent: 0, tokens: ['liste.addEventListener("change",', 'e', '=>', '{'] },
          { indent: 1, tokens: ['if (!e.target.matches(\'[data-action="toggle"]\'))', 'return;'] },
          { indent: 1, tokens: ['const', 'task', '=', 'state.tasks.find(t', '=>', 't.id === Number(e.target.closest("li").dataset.id));'] },
          { indent: 1, tokens: ['if (task)', '{', 'task.completed = e.target.checked;', 'sauvegarder();', 'afficherTaches();', '}'] },
          { indent: 0, tokens: ['});'] },
        ],
        distractors: ['t.id === id);'],
        coachTip:
          'Un seul listener sur le parent <ul> gère toutes les lignes existantes et futures sans fuite mémoire.',
      },
    },
    {
      stepNumber: 12,
      title: '12. Calculer les statistiques',
      analysisNote:
        'Mettez à jour #total, #terminees et #enCours à partir de state.tasks avec .filter().length.',
      puzzle: {
        id: 'gt-s12',
        type: 'puzzle',
        xp: 35,
        title: '12. Calculer les statistiques',
        instruction: 'Complétez afficherStatistiques() pour actualiser les 3 compteurs DOM.',
        concepts: ['Array.filter()', 'textContent'],
        lines: [
          { indent: 0, tokens: ['function', 'afficherStatistiques()', '{'] },
          { indent: 1, tokens: ['const', 'totalTaches', '=', 'state.tasks.length;'] },
          { indent: 1, tokens: ['const', 'nbTerminees', '=', 'state.tasks.filter(t', '=>', 't.completed).length;'] },
          { indent: 1, tokens: ['total.textContent', '=', 'totalTaches;'] },
          { indent: 1, tokens: ['terminees.textContent', '=', 'nbTerminees;'] },
          { indent: 1, tokens: ['enCours.textContent', '=', 'totalTaches - nbTerminees;'] },
          { indent: 0, tokens: ['}'] },
        ],
        distractors: ['state.tasks.map('],
        coachTip:
          'Calculer les compteurs directement depuis state.tasks évite toute désynchronisation manuelle (+1 / -1).',
      },
    },
    {
      stepNumber: 13,
      title: '13. Sauvegarder et initialiser',
      analysisNote:
        'Sérialisez state.tasks dans localStorage avec JSON.stringify(), puis lancez le premier rendu afficherTaches().',
      puzzle: {
        id: 'gt-s13',
        type: 'puzzle',
        xp: 35,
        title: '13. Sauvegarder et initialiser',
        instruction: 'Écrivez sauvegarder() et l’appel d’initialisation final.',
        concepts: ['localStorage.setItem()', 'JSON.stringify()', 'Initialisation'],
        lines: [
          { indent: 0, tokens: ['function', 'sauvegarder()', '{'] },
          { indent: 1, tokens: ['localStorage.setItem("tasks",', 'JSON.stringify(state.tasks));'] },
          { indent: 0, tokens: ['}'] },
          { indent: 0, tokens: ['afficherTaches();'] },
        ],
        distractors: ['JSON.parse(state.tasks)'],
        coachTip:
          'Bravo ! Vous venez de reconstruire les 13 étapes logiques complètes du Todo Manager uniquement à partir de la structure HTML.',
      },
    },
  ],
};
