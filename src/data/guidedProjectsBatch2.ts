import { GuidedFullProject } from '../types/training';

export const GUIDED_PROJECTS_BATCH_2: GuidedFullProject[] = [
  {
    id: 'guided-notes',
    number: 10,
    title: 'Gestionnaire de Notes Sécurisé (HttpError + Validation)',
    subtitle:
      'Custom HttpError, validation stricte formulaire + réponse JSON, POST/DELETE avec verrou anti-double-clic et protection XSS.',
    category: 'dom-crud',
    apiLabel: 'Custom HttpError · POST/DELETE · Validation · XSS-Safe DOM',
    htmlStructure: `<main class="container">
    <h1>Notes Sécurisées</h1>
    <form id="noteForm">
        <input type="text" id="titreNote" placeholder="Titre (3-80 car.)" required>
        <button type="submit" id="btnSave">Enregistrer</button>
    </form>
    <p id="erreur" aria-live="polite"></p>
    <ul id="notesListe"></ul>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Classe HttpError personnalisée',
        analysisNote: 'Définissez HttpError(status, message) pour distinguer précisément erreurs 4xx, 5xx et réseau.',
        puzzle: {
          id: 'gp10-s1',
          type: 'puzzle',
          xp: 45,
          title: '1. DOM & Classe HttpError',
          instruction: 'Capturez le DOM et créez class HttpError extends Error.',
          concepts: ['Custom Errors', 'querySelector()', 'Response.status'],
          lines: [
            { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#noteForm");'] },
            { indent: 0, tokens: ['const', 'titreInput', '=', 'document.querySelector("#titreNote");'] },
            { indent: 0, tokens: ['const', 'btnSave', '=', 'document.querySelector("#btnSave");'] },
            { indent: 0, tokens: ['const', 'erreurEl', '=', 'document.querySelector("#erreur");'] },
            { indent: 0, tokens: ['const', 'notesListe', '=', 'document.querySelector("#notesListe");'] },
            { indent: 0, tokens: ['class', 'HttpError', 'extends', 'Error', '{'] },
            { indent: 1, tokens: ['constructor(status,', 'msg)', '{', 'super(msg);', 'this.status = status;', '}'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Avoir err.status sur une instance HttpError permet d’afficher des messages métier adaptés (ex: 422 vs 500).',
        },
      },
      {
        stepNumber: 2,
        title: '2. State & Soumission validée avec verrou isSubmitting',
        analysisNote: 'Validez la longueur (3..80), verrouillez btnSave.disabled = true et levez HttpError si !res.ok.',
        puzzle: {
          id: 'gp10-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Validation, Verrou & POST',
          instruction: 'Assemblez le submit sécurisé avec try/catch/finally.',
          concepts: ['Form Validation', 'POST', 'JSON.stringify()', 'finally()'],
          lines: [
            { indent: 0, tokens: ['let', 'notes', '=', '[];', 'let', 'isSubmitting', '=', 'false;'] },
            { indent: 0, tokens: ['form.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'title', '=', 'titreInput.value.trim();'] },
            { indent: 1, tokens: ['if (title.length < 3 || title.length > 80 || isSubmitting)', 'return;'] },
            { indent: 1, tokens: ['isSubmitting = true;', 'btnSave.disabled = true;', 'erreurEl.textContent = "";'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts",', '{', 'method:', '"POST",', 'headers:', '{ "Content-Type": "application/json" },', 'body:', 'JSON.stringify({ title }),', 'signal:', 'AbortSignal.timeout(4000)', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'HttpError(res.status,', '`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['const', 'created', '=', 'await', 'res.json();'] },
            { indent: 2, tokens: ['notes.unshift({', 'id:', 'created.id ?? Date.now(),', 'title', '});', 'afficherNotes();', 'form.reset();'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'erreurEl.textContent = err instanceof HttpError ? `Erreur serveur (${err.status})` : "Erreur réseau";', '}', 'finally', '{', 'isSubmitting = false;', 'btnSave.disabled = false;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Le double verrou (isSubmitting + btnSave.disabled) élimine toute création en double.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Rendu DOM XSS-Safe & Suppression DELETE',
        analysisNote: 'Utilisez textContent (jamais innerHTML) et la délégation closest() pour supprimer une note.',
        puzzle: {
          id: 'gp10-s3',
          type: 'puzzle',
          xp: 45,
          title: '3. Rendu XSS-Safe & Délégation',
          instruction: 'Écrivez afficherNotes() et le listener de suppression.',
          concepts: ['textContent', 'replaceChildren()', 'closest()', 'DELETE'],
          lines: [
            { indent: 0, tokens: ['function', 'afficherNotes()', '{'] },
            { indent: 1, tokens: ['notesListe.replaceChildren();'] },
            { indent: 1, tokens: ['for', '(const', 'n', 'of', 'notes)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.dataset.id = String(n.id);'] },
            { indent: 2, tokens: ['const', 'span', '=', 'document.createElement("span");', 'span.textContent = n.title;'] },
            { indent: 2, tokens: ['const', 'del', '=', 'document.createElement("button");', 'del.textContent = "Supprimer";', 'del.dataset.action = "del";'] },
            { indent: 2, tokens: ['li.append(span,', 'del);', 'notesListe.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['notesListe.addEventListener("click",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['const', 'btn', '=', 'e.target.closest(\'[data-action="del"]\');'] },
            { indent: 1, tokens: ['if (!btn)', 'return;'] },
            { indent: 1, tokens: ['const', 'id', '=', 'Number(btn.closest("li").dataset.id);'] },
            { indent: 1, tokens: ['notes', '=', 'notes.filter(n', '=>', 'n.id !== id);', 'afficherNotes();'] },
            { indent: 1, tokens: ['await', 'fetch(`https://jsonplaceholder.typicode.com/posts/${id}`,', '{', 'method:', '"DELETE"', '}).catch(() => {});'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'Même si titre contenait <script>, textContent l’affiche comme du texte brut sans jamais l’exécuter.',
        },
      },
    ],
  },
  {
    id: 'guided-upload',
    number: 11,
    title: 'Upload Profil & Avatar (FormData + Validation Fichier)',
    subtitle:
      'Validation MIME et taille (< 2 Mo), envoi multipart via new FormData(form) sans fixer Content-Type et annulation AbortController.',
    category: 'dom-crud',
    apiLabel: 'FormData · Validation fichier · AbortController · Blob preview',
    htmlStructure: `<main class="container">
    <h1>Mise à jour Avatar</h1>
    <form id="uploadForm">
        <input type="text" id="pseudo" name="pseudo" placeholder="Pseudo" required>
        <input type="file" id="avatar" name="avatar" accept="image/png,image/jpeg" required>
        <button type="submit">Envoyer</button>
        <button type="button" id="btnAnnulerUpload">Annuler upload</button>
    </form>
    <img id="apercu" alt="Aperçu avatar" hidden>
    <p id="statut" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & Validation fichier côté client',
        analysisNote: 'Vérifiez le type MIME et la taille (<= 2 Mo) dès la sélection et créez un aperçu avec URL.createObjectURL.',
        puzzle: {
          id: 'gp11-s1',
          type: 'puzzle',
          xp: 45,
          title: '1. DOM & Validation taille/MIME',
          instruction: 'Sélectionnez les éléments et validez le fichier choisi.',
          concepts: ['File validation', 'URL.createObjectURL()', 'querySelector()'],
          lines: [
            { indent: 0, tokens: ['const', 'uploadForm', '=', 'document.querySelector("#uploadForm");'] },
            { indent: 0, tokens: ['const', 'fileInput', '=', 'document.querySelector("#avatar");'] },
            { indent: 0, tokens: ['const', 'apercu', '=', 'document.querySelector("#apercu");'] },
            { indent: 0, tokens: ['const', 'statut', '=', 'document.querySelector("#statut");'] },
            { indent: 0, tokens: ['let', 'uploadCtrl', '=', 'null;'] },
            { indent: 0, tokens: ['function', 'validerFichier(file)', '{'] },
            { indent: 1, tokens: ['if (!file)', 'return', '"Aucun fichier.";'] },
            { indent: 1, tokens: ['if (!["image/png", "image/jpeg"].includes(file.type))', 'return', '"Format PNG ou JPEG requis.";'] },
            { indent: 1, tokens: ['if (file.size > 2 * 1024 * 1024)', 'return', '"Fichier trop lourd (max 2 Mo).";'] },
            { indent: 1, tokens: ['return', 'null;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Valider MIME + taille avant d’envoyer économise de la bande passante et donne un retour instantané.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Aperçu immédiat & libération mémoire',
        analysisNote: 'Affichez l’image avec URL.createObjectURL(file) et révoquez l’ancienne URL avec revokeObjectURL.',
        puzzle: {
          id: 'gp11-s2',
          type: 'puzzle',
          xp: 40,
          title: '2. Aperçu Blob & Memory cleanup',
          instruction: 'Gérez change sur #avatar et libérez l’URL précédente.',
          concepts: ['URL.createObjectURL()', 'URL.revokeObjectURL()', 'Memory Leaks'],
          lines: [
            { indent: 0, tokens: ['let', 'previewUrl', '=', 'null;'] },
            { indent: 0, tokens: ['fileInput.addEventListener("change",', '()', '=>', '{'] },
            { indent: 1, tokens: ['const', 'file', '=', 'fileInput.files[0];'] },
            { indent: 1, tokens: ['const', 'err', '=', 'validerFichier(file);'] },
            { indent: 1, tokens: ['if (err)', '{', 'statut.textContent = err;', 'apercu.hidden = true;', 'return;', '}'] },
            { indent: 1, tokens: ['if (previewUrl)', 'URL.revokeObjectURL(previewUrl);'] },
            { indent: 1, tokens: ['previewUrl', '=', 'URL.createObjectURL(file);'] },
            { indent: 1, tokens: ['apercu.src = previewUrl;', 'apercu.hidden = false;', 'statut.textContent = "";'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'URL.revokeObjectURL() évite les fuites mémoire quand l’utilisateur change plusieurs fois de photo.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Envoi FormData annulable (sans Content-Type manuel)',
        analysisNote: 'Passez new FormData(uploadForm) dans body et laissez le navigateur générer la boundary multipart.',
        puzzle: {
          id: 'gp11-s3',
          type: 'puzzle',
          xp: 55,
          title: '3. Submit FormData + AbortController',
          instruction: 'Envoyez le FormData avec AbortController et bouton d’annulation.',
          concepts: ['FormData', 'POST', 'AbortController', 'Response.ok'],
          lines: [
            { indent: 0, tokens: ['uploadForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'errMsg', '=', 'validerFichier(fileInput.files[0]);'] },
            { indent: 1, tokens: ['if (errMsg)', '{', 'statut.textContent = errMsg;', 'return;', '}'] },
            { indent: 1, tokens: ['uploadCtrl?.abort();', 'uploadCtrl', '=', 'new', 'AbortController();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'body', '=', 'new', 'FormData(e.currentTarget);'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("/api/avatar",', '{', 'method:', '"POST",', 'body,', 'signal:', 'uploadCtrl.signal', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 2, tokens: ['statut.textContent', '=', '"Avatar mis à jour !";'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'statut.textContent = err.name === "AbortError" ? "Upload annulé." : err.message;', '}'] },
            { indent: 0, tokens: ['});'] },
            { indent: 0, tokens: ['document.querySelector("#btnAnnulerUpload").addEventListener("click",', '()', '=>', 'uploadCtrl?.abort());'] },
          ],
          distractors: ['"Content-Type": "multipart/form-data"'],
          coachTip: 'Règle d’or : avec FormData, ne définissez jamais Content-Type dans headers !',
        },
      },
    ],
  },
  {
    id: 'guided-jwt',
    number: 12,
    title: 'Espace Membre JWT & Refresh Automatique (401 vs 403)',
    subtitle:
      'Gérer accessToken en mémoire, credentials: "include" pour le cookie refresh HttpOnly, intercepteur 401 avec 1 seul retry et déconnexion sur 403/échec.',
    category: 'securite-pro',
    apiLabel: 'JWT · Bearer · credentials: include · Refresh 401',
    htmlStructure: `<main class="container">
    <h1>Espace Membre</h1>
    <button id="btnProfil">Charger mon profil</button>
    <button id="btnLogout">Déconnexion</button>
    <section id="profilCard"></section>
    <p id="authStatus" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. DOM & Stockage mémoire du JWT (pas localStorage)',
        analysisNote: 'Gardez accessToken en mémoire JS (protégé contre XSS) et préparez le verrou de refresh.',
        puzzle: {
          id: 'gp12-s1',
          type: 'puzzle',
          xp: 40,
          title: '1. DOM & Token en mémoire',
          instruction: 'Initialisez les sélecteurs et le state auth en mémoire.',
          concepts: ['JWT', 'XSS protection', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'btnProfil', '=', 'document.querySelector("#btnProfil");'] },
            { indent: 0, tokens: ['const', 'btnLogout', '=', 'document.querySelector("#btnLogout");'] },
            { indent: 0, tokens: ['const', 'profilCard', '=', 'document.querySelector("#profilCard");'] },
            { indent: 0, tokens: ['const', 'authStatus', '=', 'document.querySelector("#authStatus");'] },
            { indent: 0, tokens: ['let', 'accessToken', '=', 'null;', 'let', 'refreshPromise', '=', 'null;'] },
          ],
          coachTip: 'Stocker refreshPromise évite de lancer 3 appels /refresh simultanés si 3 requêtes reçoivent 401 ensemble.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Fonction refreshAccessToken() dédupliquée + credentials',
        analysisNote: 'Appelez POST /auth/refresh avec credentials: "include" pour envoyer le cookie HttpOnly.',
        puzzle: {
          id: 'gp12-s2',
          type: 'puzzle',
          xp: 55,
          title: '2. Refresh JWT dédupliqué',
          instruction: 'Écrivez refreshAccessToken() en partageant la promesse en cours.',
          concepts: ['Token Refresh', 'credentials: include', 'Request Deduplication', 'finally()'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'refreshAccessToken()', '{'] },
            { indent: 1, tokens: ['if (refreshPromise)', 'return', 'refreshPromise;'] },
            { indent: 1, tokens: ['refreshPromise', '=', 'fetch("/api/auth/refresh",', '{', 'method:', '"POST",', 'credentials:', '"include"', '})'] },
            { indent: 2, tokens: ['.then(async res', '=>', '{', 'if (!res.ok) throw new Error("Session expirée");', 'const { token } = await res.json();', 'accessToken = token;', 'return token;', '})'] },
            { indent: 2, tokens: ['.finally(()', '=>', '{', 'refreshPromise = null;', '});'] },
            { indent: 1, tokens: ['return', 'refreshPromise;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'credentials: "include" est indispensable pour transmettre les cookies HttpOnly cross-origin.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Fetch Wrapper Auth : 401 -> Refresh -> Retry unique',
        analysisNote: 'Injectez Authorization Bearer ; si status === 401, rafraîchissez 1 fois et rejouez. Jamais sur 403 !',
        puzzle: {
          id: 'gp12-s3',
          type: 'puzzle',
          xp: 55,
          title: '3. Intercepteur 401 & Rendu Profil',
          instruction: 'Complétez authFetch(url) et le chargement du profil.',
          concepts: ['Authorization', 'Bearer Token', '401 vs 403', 'textContent'],
          lines: [
            { indent: 0, tokens: ['async', 'function', 'authFetch(url,', 'signal)', '{'] },
            { indent: 1, tokens: ['const', 'exec', '=', '(tok)', '=>', 'fetch(url,', '{', 'signal,', 'headers:', '{', 'Authorization:', '`Bearer ${tok}`', '}', '});'] },
            { indent: 1, tokens: ['let', 'res', '=', 'await', 'exec(accessToken);'] },
            { indent: 1, tokens: ['if (res.status === 401)', '{', 'const newTok = await refreshAccessToken();', 'res = await exec(newTok);', '}'] },
            { indent: 1, tokens: ['if (res.status === 403)', 'throw', 'new', 'Error("Accès interdit (droits insuffisants).");'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['return', 'res.json();'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['btnProfil.addEventListener("click",', 'async', '()', '=>', '{', 'try { const u = await authFetch("/api/me", AbortSignal.timeout(4000)); profilCard.textContent = u.email; } catch (e) { authStatus.textContent = e.message; }', '});'] },
            { indent: 0, tokens: ['btnLogout.addEventListener("click",', '()', '=>', '{', 'accessToken = null;', 'profilCard.replaceChildren();', 'authStatus.textContent = "Déconnecté.";', '});'] },
          ],
          coachTip: 'Distinguer 401 (rafraîchir) de 403 (stop) évite les boucles infinies.',
        },
      },
    ],
  },
  {
    id: 'guided-comments',
    number: 13,
    title: 'Modération Commentaires (Optimistic UI + Idempotency-Key)',
    subtitle:
      'Mise à jour instantanée avant réponse serveur, clé Idempotency-Key contre les doubles envois et rollback structuredClone si échec.',
    category: 'dom-crud',
    apiLabel: 'Optimistic UI · Idempotency-Key · structuredClone · Rollback',
    htmlStructure: `<main class="container">
    <h1>Modération</h1>
    <form id="commentForm">
        <input type="text" id="texteComment" placeholder="Ajouter un commentaire..." required>
        <button type="submit">Publier</button>
    </form>
    <ul id="commentaires"></ul>
    <p id="alerte" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Constantes DOM & State',
        analysisNote: 'Capturez #commentForm, #texteComment, #commentaires, #alerte et initialisez state.comments.',
        puzzle: {
          id: 'gp13-s1',
          type: 'puzzle',
          xp: 35,
          title: '1. DOM & State commentaires',
          instruction: 'Déclarez les sélecteurs et la liste initiale.',
          concepts: ['querySelector()', 'State'],
          lines: [
            { indent: 0, tokens: ['const', 'form', '=', 'document.querySelector("#commentForm");'] },
            { indent: 0, tokens: ['const', 'champ', '=', 'document.querySelector("#texteComment");'] },
            { indent: 0, tokens: ['const', 'liste', '=', 'document.querySelector("#commentaires");'] },
            { indent: 0, tokens: ['const', 'alerte', '=', 'document.querySelector("#alerte");'] },
            { indent: 0, tokens: ['let', 'comments', '=', '[];'] },
          ],
          coachTip: 'Toujours garder une référence simple au tableau source pour pouvoir en faire un snapshot avant mutation.',
        },
      },
      {
        stepNumber: 2,
        title: '2. POST Optimiste + Idempotency-Key + Rollback',
        analysisNote: 'Sauvegardez prev avec structuredClone(), affichez tout de suite, envoyez POST avec crypto.randomUUID(), et restaurez prev en catch().',
        puzzle: {
          id: 'gp13-s2',
          type: 'puzzle',
          xp: 60,
          title: '2. Optimistic UI + Idempotency-Key',
          instruction: 'Assemblez la soumission optimiste avec rollback sur échec.',
          concepts: ['Optimistic UI', 'Idempotency-Key', 'structuredClone()', 'Response.ok'],
          lines: [
            { indent: 0, tokens: ['form.addEventListener("submit",', 'async', 'e', '=>', '{'] },
            { indent: 1, tokens: ['e.preventDefault();'] },
            { indent: 1, tokens: ['const', 'bodyText', '=', 'champ.value.trim();'] },
            { indent: 1, tokens: ['if (bodyText.length < 2)', 'return;'] },
            { indent: 1, tokens: ['const', 'prev', '=', 'structuredClone(comments);'] },
            { indent: 1, tokens: ['const', 'tempId', '=', 'Date.now();'] },
            { indent: 1, tokens: ['comments.unshift({', 'id:', 'tempId,', 'body:', 'bodyText,', 'approved:', 'false', '});'] },
            { indent: 1, tokens: ['afficher();', 'form.reset();'] },
            { indent: 1, tokens: ['try', '{'] },
            { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/comments",', '{', 'method:', '"POST",', 'headers:', '{ "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },', 'body:', 'JSON.stringify({ body: bodyText })', '});'] },
            { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['}', 'catch', '(err)', '{', 'comments = prev;', 'afficher();', 'alerte.textContent = `Annulé : ${err.message}`;', '}'] },
            { indent: 0, tokens: ['});'] },
          ],
          coachTip: 'crypto.randomUUID() produit une Idempotency-Key unique par action pour éviter tout doublon côté serveur.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Rendu DOM, Approbation PATCH & Init',
        analysisNote: 'Rendez les commentaires avec bouton Approuver (PATCH) et lancez le chargement GET initial.',
        puzzle: {
          id: 'gp13-s3',
          type: 'puzzle',
          xp: 45,
          title: '3. Rendu DOM, PATCH & Init',
          instruction: 'Assemblez afficher(), l’approbation optimiste PATCH et le GET initial.',
          concepts: ['PATCH', 'replaceChildren()', 'closest()', 'GET'],
          lines: [
            { indent: 0, tokens: ['function', 'afficher()', '{'] },
            { indent: 1, tokens: ['liste.replaceChildren();'] },
            { indent: 1, tokens: ['for', '(const', 'c', 'of', 'comments)', '{'] },
            { indent: 2, tokens: ['const', 'li', '=', 'document.createElement("li");', 'li.dataset.id = String(c.id);'] },
            { indent: 2, tokens: ['const', 'span', '=', 'document.createElement("span");', 'span.textContent = `${c.approved ? "[OK] " : ""}${c.body}`;'] },
            { indent: 2, tokens: ['const', 'btn', '=', 'document.createElement("button");', 'btn.textContent = "Approuver";', 'btn.dataset.action = "approve";'] },
            { indent: 2, tokens: ['li.append(span,', 'btn);', 'liste.append(li);'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['liste.addEventListener("click",', 'async', 'e', '=>', '{', 'const b = e.target.closest(\'[data-action="approve"]\'); if (!b) return; const id = Number(b.closest("li").dataset.id); const item = comments.find(x => x.id === id); if (item) { item.approved = true; afficher(); await fetch(`https://jsonplaceholder.typicode.com/comments/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ approved: true }) }).catch(() => {}); }', '});'] },
            { indent: 0, tokens: ['fetch("https://jsonplaceholder.typicode.com/comments?_limit=5").then(r => r.json()).then(d => { comments = d; afficher(); });'] },
          ],
          coachTip: 'L’interface répond instantanément tout en restant synchronisée avec le backend.',
        },
      },
    ],
  },
  {
    id: 'guided-orders',
    number: 14,
    title: 'Tableau Commandes (Service Layer + Séparation des responsabilités)',
    subtitle:
      'Architecture pro en 3 couches : apiClient (réseau + erreurs centralisées) → OrdersRepo (métier) → Vue DOM (rendu + stats).',
    category: 'securite-pro',
    apiLabel: 'API Service Layer · Repository Pattern · Separation of Concerns',
    htmlStructure: `<main class="container">
    <h1>Suivi Commandes</h1>
    <select id="filtreStatut">
        <option value="all">Toutes</option>
        <option value="paid">Payées</option>
        <option value="pending">En attente</option>
    </select>
    <p id="caTotal">CA : 0 €</p>
    <ul id="commandes"></ul>
    <p id="erreur" aria-live="polite"></p>
</main>`,
    steps: [
      {
        stepNumber: 1,
        title: '1. Couche Réseau : apiClient avec gestion centralisée des erreurs',
        analysisNote: 'Isolez fetch(), timeout, validation Content-Type JSON et normalisation des erreurs dans apiClient.',
        puzzle: {
          id: 'gp14-s1',
          type: 'puzzle',
          xp: 55,
          title: '1. Fetch Wrapper & Erreurs centralisées',
          instruction: 'Écrivez apiClient(path, options) sans aucune référence DOM.',
          concepts: ['Fetch Wrapper', 'Gestion centralisée des erreurs', 'AbortSignal.timeout()'],
          lines: [
            { indent: 0, tokens: ['const', 'BASE_URL', '=', '"https://dummyjson.com";'] },
            { indent: 0, tokens: ['async', 'function', 'apiClient(path,', 'opts', '=', '{})', '{'] },
            { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(`${BASE_URL}${path}`,', '{', '...opts,', 'signal:', 'opts.signal ?? AbortSignal.timeout(5000)', '});'] },
            { indent: 1, tokens: ['const', 'ct', '=', 'res.headers.get("content-type")', '??', '"";'] },
            { indent: 1, tokens: ['const', 'payload', '=', 'ct.includes("application/json") ? await res.json() : null;'] },
            { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(payload?.message ?? `HTTP ${res.status}`);'] },
            { indent: 1, tokens: ['return', 'payload;'] },
            { indent: 0, tokens: ['}'] },
          ],
          coachTip: 'Vérifier content-type avant res.json() empêche les crashs quand un serveur renvoie du HTML 502.',
        },
      },
      {
        stepNumber: 2,
        title: '2. Couche Métier : OrdersRepo (Repository Pattern)',
        analysisNote: 'Transformez les données brutes de l’API en objets métier propres { id, total, status } dès la couche Repo.',
        puzzle: {
          id: 'gp14-s2',
          type: 'puzzle',
          xp: 45,
          title: '2. Repository Pattern OrdersRepo',
          instruction: 'Assemblez OrdersRepo.list() avec normalisation DTO.',
          concepts: ['Repository Pattern', 'API Service Layer', 'Data Transformation'],
          lines: [
            { indent: 0, tokens: ['const', 'OrdersRepo', '=', '{'] },
            { indent: 1, tokens: ['async', 'list(signal)', '{'] },
            { indent: 2, tokens: ['const', 'data', '=', 'await', 'apiClient("/carts?limit=10",', '{', 'signal', '});'] },
            { indent: 2, tokens: ['const', 'carts', '=', 'Array.isArray(data?.carts) ? data.carts : [];'] },
            { indent: 2, tokens: ['return', 'carts.map(c', '=>', '({', 'id:', 'c.id,', 'total:', 'Math.round(c.discountedTotal ?? 0),', 'status:', 'c.id % 2 === 0 ? "paid" : "pending"', '}));'] },
            { indent: 1, tokens: ['}'] },
            { indent: 0, tokens: ['};'] },
          ],
          coachTip: 'L’UI ne connaît jamais la structure brute "/carts" : elle consomme directement { id, total, status }.',
        },
      },
      {
        stepNumber: 3,
        title: '3. Couche UI DOM : Filtrer, calculer le CA & Initialiser',
        analysisNote: 'La vue DOM appelle OrdersRepo.list(), filtre selon #filtreStatut, calcule le CA via reduce() et rend la liste.',
        puzzle: {
          id: 'gp14-s3',
          type: 'puzzle',
          xp: 50,
          title: '3. Couche UI DOM séparée',
          instruction: 'Reliez #filtreStatut, afficherCommandes() et l’init.',
          concepts: ['Séparation des responsabilités', 'Array.filter()', 'Array.reduce()', 'replaceChildren()'],
          lines: [
            { indent: 0, tokens: ['const', 'filtre', '=', 'document.querySelector("#filtreStatut");'] },
            { indent: 0, tokens: ['const', 'liste', '=', 'document.querySelector("#commandes");'] },
            { indent: 0, tokens: ['const', 'caTotal', '=', 'document.querySelector("#caTotal");'] },
            { indent: 0, tokens: ['let', 'orders', '=', '[];'] },
            { indent: 0, tokens: ['function', 'afficherCommandes()', '{'] },
            { indent: 1, tokens: ['liste.replaceChildren();'] },
            { indent: 1, tokens: ['const', 'visibles', '=', 'orders.filter(o', '=>', 'filtre.value === "all" || o.status === filtre.value);'] },
            { indent: 1, tokens: ['for', '(const', 'o', 'of', 'visibles)', '{', 'const li = document.createElement("li"); li.textContent = `Cmd #${o.id} · ${o.total} € (${o.status})`; liste.append(li);', '}'] },
            { indent: 1, tokens: ['caTotal.textContent', '=', '`CA : ${visibles.reduce((a, o) => a + o.total, 0)} €`;'] },
            { indent: 0, tokens: ['}'] },
            { indent: 0, tokens: ['filtre.addEventListener("change",', 'afficherCommandes);'] },
            { indent: 0, tokens: ['OrdersRepo.list().then(d => { orders = d; afficherCommandes(); }).catch(e => { document.querySelector("#erreur").textContent = e.message; });'] },
          ],
          coachTip: 'Architecture 3 couches propre et immédiatement testable.',
        },
      },
    ],
  },
];
