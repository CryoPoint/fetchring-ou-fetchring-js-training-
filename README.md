# FetchRing

Camp d’entraînement interactif en français pour maîtriser **JavaScript asynchrone**, **Fetch API**, la **résilience réseau** et le **DOM sécurisé** par l’assemblage de blocs de code (sans saisie longue), le diagnostic de bugs et l’exécution en direct.

![FetchRing — Programme principal](./docs/screenshots/01-programme.png)

---

## Fonctionnalités et espaces d’entraînement

| Espace | Contenu | Description |
| --- | --- | --- |
| **Programme** | 13 rounds · 53 défis | Progression structurée des fondamentaux JS (`const`/`let`, `filter`/`map`/`reduce`, Event Loop, `Promise`) jusqu’aux architectures pro (ETag `304`, Optimistic UI, JWT, tests MSW). |
| **HTML → JS** | 56 projets · 155 étapes | Partez uniquement de la structure HTML et reconstruisez tout le JavaScript étape par étape en suivant l’ordre logique d’analyse. |
| **Projet Complet** | 32 projets libres | Tous les blocs du fichier entier sont disponibles en même temps, sans ordre imposé, avec ciblage libre des emplacements. |
| **Diagnostic** | 32 cas cliniques | Protocole en 3 étapes : identifier le symptôme/erreur retourné, cliquer sur la ligne fautive, puis choisir le correctif exact. |
| **Mini-Projets** | 6 combats live | Todo Manager complet + 5 intégrations d’API (JSONPlaceholder, DummyJSON, ReqRes, REST Countries, Open-Meteo) avec aperçu interactif en direct. |
| **Exemples** | 27 références copiables | Référentiel complet prêt à lire et copier : JWT, table exhaustive des erreurs & messages HTTP, rendu DOM anti-XSS, boucles sync/async, objets/tableaux, `URLSearchParams`, calculs de pagination et patterns Fetch avancés. |

---

## Captures d’écran

### Banc d’assemblage d’un round
![Round 01 — Puzzle interactif](./docs/screenshots/02-round-puzzle.png)

### Projets guidés HTML → JS (56 projets)
![HTML vers JS — 56 projets](./docs/screenshots/03-html-vers-js.png)

### Projets complets sans étapes (32 projets)
![Projet Complet — 32 projets](./docs/screenshots/04-projet-complet.png)

### Arène Diagnostic & Correctif (32 cas)
![Diagnostic — 32 bugs à corriger](./docs/screenshots/05-diagnostic.png)

### Mini-Projets sur le Ring (6 combats live)
![Mini-Projets — 6 combats](./docs/screenshots/06-mini-projets.png)

### Référentiel d’exemples complets (27 cas)
![Exemples Complets — JWT, Erreurs, DOM, Boucles et Pagination](./docs/screenshots/07-exemples.png)

---

## Concepts couverts

- **JavaScript & Tableaux/Objets** : `const`/`let`, destructuring, spread/rest, `?.`, `??`, `map`, `filter`, `reduce`, `groupBy`, `slice().sort()`, `find`, `some`, `every`, `Object.entries`/`fromEntries`, `structuredClone`.
- **Asynchrone & Event Loop** : Call Stack, Microtasks, Macrotasks, `Promise.resolve`/`reject`/`finally`, `async`/`await`, `Promise.all`/`allSettled`/`race`/`any`, boucles `for...of`, `while`, `for await...of`.
- **Fetch API & HTTP** : `Request`, `Response`, `Headers`, méthodes `GET`/`POST`/`PUT`/`PATCH`/`DELETE`, `URL` & `URLSearchParams`, statuts `2xx`/`3xx`/`4xx`/`5xx`, `parseResponseSafely` (`204`, HTML `502`).
- **Annulation & Optimisation** : `AbortController`, `AbortSignal.timeout()`, `AbortSignal.any()`, Debounce, Throttle, pagination par offset et par curseur, Infinite Scroll (`IntersectionObserver`), Retry avec Exponential Backoff & `Retry-After`, cache TTL, `ETag` (`304`), déduplication.
- **Binaires, Sécurité & Tests** : `FormData`, `Blob`, `ReadableStream`, `keepalive`, anti-XSS (`createElement`/`textContent`/`replaceChildren`), CORS/CSRF, cycle de vie JWT (`accessToken` en mémoire + cookie `HttpOnly` + refresh dédupliqué), couche service et tests unitaires / MSW.

---

## Stack technique

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React** (icônes)
- **Web Audio API** (retours sonores optionnels, sans assets externes)
- **Persistance locale** via `localStorage` (`fetchring_boxer_progress_v1`) : progression, XP, meilleure série et préférences sonores.

---

## Installation et commandes

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement (http://localhost:3000)
npm run dev

# Vérifier le typage TypeScript
npm run lint

# Construire le bundle de production (dist/)
npm run build

# Prévisualiser le build de production
npm run preview
```

---

## Structure du projet

```text
├── docs/screenshots/          # Captures d'écran utilisées dans ce README
├── src/
│   ├── assets/images/         # Illustrations locales copiées dans dist/ au build
│   ├── components/            # Interfaces des 6 onglets, banc de puzzle et lab API live
│   │   ├── CoachGlossary.tsx  # Onglet Exemples Complets (27 exemples copiables)
│   │   ├── CodePuzzleBoard.tsx
│   │   ├── DebugArena.tsx     # Onglet Diagnostic (32 bugs)
│   │   ├── FullProjectFreeArena.tsx
│   │   ├── GuidedProjectsArena.tsx
│   │   ├── HeroCamp.tsx
│   │   ├── LiveApiLab.tsx
│   │   ├── MiniProjectsRing.tsx
│   │   ├── RoundArena.tsx
│   │   ├── TopBar.tsx
│   │   └── TrainingProgramGrid.tsx
│   ├── data/                  # Rounds, projets guidés, projets libres, diagnostics et exemples
│   ├── types/training.ts      # Types TypeScript partagés
│   ├── utils/                 # Persistance localStorage et synthèse sonore
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Licence

Projet éducatif personnel — libre de consultation et d’adaptation pour votre apprentissage.
