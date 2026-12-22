import { FullFreeProject } from '../types/training';

export const FULL_FREE_PROJECTS_2: FullFreeProject[] = [
  {
    id: 'ff-09-cache-etag-dedup',
    number: 9,
    title: 'Cache TTL, ETag 304 & Request Deduplication',
    subtitle:
      'Fusionnez 3 optimisations pro : déduplication des requêtes en vol (inFlight), cache mémoire avec TTL, validation conditionnelle ETag/304 Not Modified et invalidation.',
    category: 'controle-optimisation',
    topics: ['Request Deduplication', 'Cache TTL', 'Cache Invalidation', 'ETag / 304 Not Modified'],
    htmlStructure: `<main class="container">
    <h1>Moteur Cache + ETag + Déduplication</h1>
    <button id="btnLoad">Charger (dédupliqué + cache)</button>
    <button id="btnInvalidate">Invalider le cache</button>
    <p id="cacheMeta"></p>
</main>`,
    puzzle: {
      id: 'ffp-09',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : Cache TTL + ETag 304 + Deduplication',
      instruction: 'Reconstruisez la couche complète de cache et déduplication.',
      concepts: ['Deduplication', 'Cache TTL', 'ETag 304', 'finally()'],
      targetSectionLabel: 'smart-cache.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnLoad', '=', 'document.querySelector("#btnLoad");'] },
        { indent: 0, tokens: ['const', 'btnInvalidate', '=', 'document.querySelector("#btnInvalidate");'] },
        { indent: 0, tokens: ['const', 'cacheMeta', '=', 'document.querySelector("#cacheMeta");'] },
        { indent: 0, tokens: ['const', 'cache', '=', 'new', 'Map();', 'const', 'inFlight', '=', 'new', 'Map();'] },
        { indent: 0, tokens: ['function', 'getCached(url, ttlMs = 15000)', '{'] },
        { indent: 1, tokens: ['const', 'hit', '=', 'cache.get(url);'] },
        { indent: 1, tokens: ['if (hit && Date.now() < hit.expiresAt)', 'return', 'Promise.resolve(hit.data);'] },
        { indent: 1, tokens: ['if (inFlight.has(url))', 'return', 'inFlight.get(url);'] },
        { indent: 1, tokens: ['const', 'headers', '=', 'hit?.etag ? { "If-None-Match": hit.etag } : {};'] },
        { indent: 1, tokens: ['const', 'reqPromise', '=', 'fetch(url, { headers }).then(async res => {'] },
        { indent: 2, tokens: ['if (res.status === 304 && hit)', '{', 'hit.expiresAt = Date.now() + ttlMs;', 'return hit.data;', '}'] },
        { indent: 2, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 2, tokens: ['const', 'data', '=', 'await', 'res.json();'] },
        { indent: 2, tokens: ['cache.set(url, { data, etag: res.headers.get("ETag"), expiresAt: Date.now() + ttlMs });'] },
        { indent: 2, tokens: ['return', 'data;'] },
        { indent: 1, tokens: ['}).finally(()', '=>', 'inFlight.delete(url));'] },
        { indent: 1, tokens: ['inFlight.set(url, reqPromise);', 'return', 'reqPromise;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnLoad.addEventListener("click",', '()', '=>', 'getCached("https://jsonplaceholder.typicode.com/todos/1").then(d => { cacheMeta.textContent = d.title; }));'] },
        { indent: 0, tokens: ['btnInvalidate.addEventListener("click",', '()', '=>', '{ cache.clear(); cacheMeta.textContent = "Cache vidé"; });'] },
      ],
      coachTip:
        'Testez toujours res.status === 304 AVANT if (!res.ok) et nettoyez inFlight dans .finally() pour ne jamais bloquer le cache sur une erreur.',
    },
  },
  {
    id: 'ff-10-retry-queue',
    number: 10,
    title: 'Retry Exponential Backoff & Request Queue (Rate Limiting)',
    subtitle:
      'Relancez uniquement les erreurs 5xx/429 avec backoff exponentiel + Retry-After, et limitez la concurrence via une Request Queue.',
    category: 'controle-optimisation',
    topics: ['Retry Mechanism', 'Exponential Backoff', 'Rate Limiting (429)', 'Request Queue'],
    htmlStructure: `<main class="container">
    <h1>Résilience : Retry &amp; File d’Attente</h1>
    <button id="btnBatch">Lancer 6 tâches (max 2 parallèles)</button>
    <p id="queueStatus"></p>
</main>`,
    puzzle: {
      id: 'ffp-10',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : Exponential Backoff + Queue',
      instruction: 'Assemblez fetchWithRetry() (avec 429/5xx) et enqueue() bornée.',
      concepts: ['Exponential Backoff', 'Retry-After 429', 'Request Queue'],
      targetSectionLabel: 'resilience-queue.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnBatch', '=', 'document.querySelector("#btnBatch");'] },
        { indent: 0, tokens: ['const', 'queueStatus', '=', 'document.querySelector("#queueStatus");'] },
        { indent: 0, tokens: ['const', 'sleep', '=', 'ms', '=>', 'new', 'Promise(r => setTimeout(r, ms));'] },
        { indent: 0, tokens: ['async', 'function', 'fetchWithRetry(url, retries = 3)', '{'] },
        { indent: 1, tokens: ['for', '(let i = 0; i <= retries; i++)', '{'] },
        { indent: 2, tokens: ['const', 'res', '=', 'await', 'fetch(url);'] },
        { indent: 2, tokens: ['if (res.ok)', 'return', 'res.json();'] },
        { indent: 2, tokens: ['if (res.status >= 400 && res.status < 500 && res.status !== 429)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 2, tokens: ['const', 'waitMs', '=', 'res.status === 429 ? Number(res.headers.get("Retry-After") ?? 1) * 1000 : 300 * 2 ** i;'] },
        { indent: 2, tokens: ['if (i < retries)', 'await', 'sleep(waitMs);'] },
        { indent: 1, tokens: ['}'] },
        { indent: 1, tokens: ['throw', 'new', 'Error("Échec après retries");'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['let', 'active', '=', '0;', 'const', 'queue', '=', '[];'] },
        { indent: 0, tokens: ['function', 'enqueue(task)', '{'] },
        { indent: 1, tokens: ['return', 'new', 'Promise((resolve, reject)', '=>', '{'] },
        { indent: 2, tokens: ['const', 'run', '=', 'async', '()', '=>', '{', 'active++; try { resolve(await task()); } catch (e) { reject(e); } finally { active--; const n = queue.shift(); if (n) n(); }', '};'] },
        { indent: 2, tokens: ['if (active < 2)', 'run();', 'else', 'queue.push(run);'] },
        { indent: 1, tokens: ['});'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnBatch.addEventListener("click",', 'async', '()', '=>', '{ const all = await Promise.all([1, 2, 3, 4].map(id => enqueue(() => fetchWithRetry(`https://jsonplaceholder.typicode.com/todos/${id}`)))); queueStatus.textContent = `${all.length} tâches finies`; });'] },
      ],
      coachTip:
        'Coupler une file bornée (max 2 parallèles) et un backoff exponentiel respectueux de Retry-After protège vos APIs contre l’effet avalanche.',
    },
  },
  {
    id: 'ff-11-formdata-blob-buffer',
    number: 11,
    title: 'FormData (Upload), Response.blob() & arrayBuffer()',
    subtitle:
      'Validez un fichier côté client, envoyez-le via FormData (sans fixer Content-Type), téléchargez via res.blob() + revokeObjectURL et inspectez les octets via arrayBuffer().',
    category: 'binaire-securite-tests',
    topics: ['FormData', 'Response.blob()', 'Response.arrayBuffer()', 'URL.createObjectURL / revokeObjectURL'],
    htmlStructure: `<main class="container">
    <h1>Upload &amp; Binaires Fetch</h1>
    <form id="upForm"><input type="file" id="file"><button type="submit">Envoyer</button></form>
    <button id="btnDl">Télécharger Blob &amp; Octets</button>
    <p id="binMsg"></p>
</main>`,
    puzzle: {
      id: 'ffp-11',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : FormData + Blob + arrayBuffer',
      instruction: 'Reconstruisez la validation/upload FormData et le téléchargement binaire.',
      concepts: ['FormData', 'Response.blob()', 'Response.arrayBuffer()', 'URL.revokeObjectURL()'],
      targetSectionLabel: 'binary-files.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'upForm', '=', 'document.querySelector("#upForm");'] },
        { indent: 0, tokens: ['const', 'fileInput', '=', 'document.querySelector("#file");'] },
        { indent: 0, tokens: ['const', 'btnDl', '=', 'document.querySelector("#btnDl");'] },
        { indent: 0, tokens: ['const', 'binMsg', '=', 'document.querySelector("#binMsg");'] },
        { indent: 0, tokens: ['upForm.addEventListener("submit",', 'async', 'e', '=>', '{'] },
        { indent: 1, tokens: ['e.preventDefault();'] },
        { indent: 1, tokens: ['const', 'f', '=', 'fileInput.files?.[0];'] },
        { indent: 1, tokens: ['if (!f || f.size > 2_000_000)', '{', 'binMsg.textContent = "Fichier requis (max 2 Mo)";', 'return;', '}'] },
        { indent: 1, tokens: ['const', 'fd', '=', 'new', 'FormData();', 'fd.append("file", f);'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://httpbin.org/post", { method: "POST", body: fd });'] },
        { indent: 1, tokens: ['binMsg.textContent = res.ok ? "Upload FormData réussi" : `HTTP ${res.status}`;'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['btnDl.addEventListener("click",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts/1");'] },
        { indent: 1, tokens: ['const', 'buf', '=', 'await', 'res.clone().arrayBuffer();'] },
        { indent: 1, tokens: ['const', 'blob', '=', 'await', 'res.blob();'] },
        { indent: 1, tokens: ['const', 'href', '=', 'URL.createObjectURL(blob);'] },
        { indent: 1, tokens: ['binMsg.textContent = `${buf.byteLength} octets · ${blob.type || "octet"}`;'] },
        { indent: 1, tokens: ['URL.revokeObjectURL(href);'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'Ne fixez jamais Content-Type avec FormData (pour garder le boundary), clonez avant de lire en arrayBuffer + blob, et libérez toujours l’ObjectURL.',
    },
  },
  {
    id: 'ff-12-stream-clone-keepalive',
    number: 12,
    title: 'ReadableStream, Response.clone(), bodyUsed & keepalive',
    subtitle:
      'Lisez un flux chunk par chunk (getReader + TextDecoder), contrôlez bodyUsed/clone() et envoyez vos métriques à la fermeture via keepalive: true.',
    category: 'binaire-securite-tests',
    topics: ['ReadableStream', 'getReader() / TextDecoder', 'Response.clone() / bodyUsed', 'keepalive: true'],
    htmlStructure: `<main class="container">
    <h1>Streaming, Clone &amp; Keepalive</h1>
    <button id="btnStream">Lire flux + keepalive</button>
    <p id="streamOut"></p>
</main>`,
    puzzle: {
      id: 'ffp-12',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : ReadableStream + clone + keepalive',
      instruction: 'Assemblez la lecture streamée, le clone sécurisé et le beacon keepalive.',
      concepts: ['ReadableStream', 'Response.clone()', 'bodyUsed', 'keepalive'],
      targetSectionLabel: 'stream-keepalive.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnStream', '=', 'document.querySelector("#btnStream");'] },
        { indent: 0, tokens: ['const', 'streamOut', '=', 'document.querySelector("#streamOut");'] },
        { indent: 0, tokens: ['async', 'function', 'readStreamSafe()', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("https://jsonplaceholder.typicode.com/posts?_limit=3");'] },
        { indent: 1, tokens: ['if (!res.ok || res.bodyUsed)', 'throw', 'new', 'Error("Flux invalide");'] },
        { indent: 1, tokens: ['const', 'backup', '=', 'res.clone();'] },
        { indent: 1, tokens: ['const', 'reader', '=', 'res.body.getReader();', 'const', 'dec', '=', 'new', 'TextDecoder();'] },
        { indent: 1, tokens: ['let', 'bytes', '=', '0;', 'let', 'txt', '=', '"";'] },
        { indent: 1, tokens: ['while (true)', '{', 'const { done, value } = await reader.read(); if (done) break; bytes += value.length; txt += dec.decode(value, { stream: true });', '}'] },
        { indent: 1, tokens: ['const', 'items', '=', 'await', 'backup.json();'] },
        { indent: 1, tokens: ['streamOut.textContent = `${bytes} octets · ${items.length} items · ${txt.slice(0, 40)}`;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['document.addEventListener("visibilitychange",', '()', '=>', '{'] },
        { indent: 1, tokens: ['if (document.visibilityState === "hidden")', 'fetch("https://jsonplaceholder.typicode.com/posts", { method: "POST", body: JSON.stringify({ event: "exit" }), headers: { "Content-Type": "application/json" }, keepalive: true });'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['btnStream.addEventListener("click",', '()', '=>', 'readStreamSafe().catch(e => { streamOut.textContent = e.message; }));'] },
      ],
      coachTip:
        'res.clone() permet à backup.json() de fonctionner même après lecture complète du stream original par reader.read().',
    },
  },
  {
    id: 'ff-13-advanced-options',
    number: 13,
    title: 'Config Avancée RequestInit (credentials, mode, cache, priority, integrity)',
    subtitle:
      'Toutes les options de configuration avancée de Fetch réunies : credentials, mode, cache, redirect, referrerPolicy, priority, integrity (SRI) et duplex.',
    category: 'fetch-http',
    topics: [
      'credentials / mode',
      'cache / redirect',
      'priority / referrerPolicy',
      'integrity (SRI)',
      'duplex: "half"',
    ],
    htmlStructure: `<main class="container">
    <h1>Matrice Options RequestInit</h1>
    <button id="btnCfg">Exécuter RequestInit complète</button>
    <p id="cfgOut"></p>
</main>`,
    puzzle: {
      id: 'ffp-13',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : Toutes les options RequestInit',
      instruction: 'Reconstruisez la requête configurée avec toutes les options avancées Fetch.',
      concepts: ['credentials', 'mode / cache / redirect', 'priority / referrerPolicy', 'integrity / duplex'],
      targetSectionLabel: 'advanced-init.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnCfg', '=', 'document.querySelector("#btnCfg");'] },
        { indent: 0, tokens: ['const', 'cfgOut', '=', 'document.querySelector("#cfgOut");'] },
        { indent: 0, tokens: ['async', 'function', 'sendConfigured()', '{'] },
        { indent: 1, tokens: ['const', 'req', '=', 'new', 'Request("https://jsonplaceholder.typicode.com/todos/1", {'] },
        { indent: 2, tokens: ['method:', '"GET",', 'mode:', '"cors",', 'credentials:', '"same-origin",'] },
        { indent: 2, tokens: ['cache:', '"no-store",', 'redirect:', '"follow",'] },
        { indent: 2, tokens: ['referrerPolicy:', '"strict-origin-when-cross-origin",', 'priority:', '"high",'] },
        { indent: 2, tokens: ['signal:', 'AbortSignal.timeout(4000)'] },
        { indent: 1, tokens: ['});'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(req);'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', 'todo', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['cfgOut.textContent', '=', '`OK ${res.status} · ${todo.title}`;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'uploadStreamDemo(stream)', '{'] },
        { indent: 1, tokens: ['return', 'fetch("/api/stream", { method: "POST", body: stream, duplex: "half", integrity: "sha256-abc" });'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnCfg.addEventListener("click",', '()', '=>', 'sendConfigured().catch(e => { cfgOut.textContent = e.message; }));'] },
      ],
      coachTip:
        'Vous maîtrisez désormais 100% des champs RequestInit : mode, credentials, cache, redirect, referrerPolicy, priority, keepalive, integrity, duplex et signal.',
    },
  },
  {
    id: 'ff-14-security-jwt-xss-csrf',
    number: 14,
    title: 'Sécurité Web : JWT (Refresh 401 vs 403), CSRF, CORS & Anti-XSS',
    subtitle:
      'Protégez votre application : token Bearer en mémoire, cookie refresh HttpOnly (credentials: "include"), retry unique sur 401, rejet 403, header X-CSRF-Token et rendu textContent.',
    category: 'binaire-securite-tests',
    topics: ['JWT Refresh 401 vs 403', 'credentials: include (CORS)', 'X-CSRF-Token', 'Anti-XSS textContent'],
    htmlStructure: `<main class="container">
    <h1>Client Sécurisé JWT / CSRF / XSS</h1>
    <button id="btnSecret">Charger profil protégé</button>
    <p id="secOut"></p>
</main>`,
    puzzle: {
      id: 'ffp-14',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : Sécurité JWT + CSRF + XSS',
      instruction: 'Assemblez authFetch() avec refresh 401 unique, garde 403, CSRF et rendu sûr.',
      concepts: ['JWT Refresh', '401 vs 403', 'CSRF', 'XSS-safe'],
      targetSectionLabel: 'security-client.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'btnSecret', '=', 'document.querySelector("#btnSecret");'] },
        { indent: 0, tokens: ['const', 'secOut', '=', 'document.querySelector("#secOut");'] },
        { indent: 0, tokens: ['let', 'accessToken', '=', 'null;', 'const', 'csrfToken', '=', '"csrf-xyz";'] },
        { indent: 0, tokens: ['async', 'function', 'refreshToken()', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("/api/auth/refresh", { method: "POST", credentials: "include", headers: { "X-CSRF-Token": csrfToken } });'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error("Session expirée");'] },
        { indent: 1, tokens: ['const', '{ token }', '=', 'await', 'res.json();', 'accessToken = token;', 'return token;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['async', 'function', 'authFetch(url, opts = {}, retried = false)', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(url, { ...opts, mode: "cors", credentials: "include", headers: { ...opts.headers, Authorization: `Bearer ${accessToken}`, "X-CSRF-Token": csrfToken } });'] },
        { indent: 1, tokens: ['if (res.status === 401 && !retried)', '{', 'await refreshToken();', 'return authFetch(url, opts, true);', '}'] },
        { indent: 1, tokens: ['if (res.status === 403)', 'throw', 'new', 'Error("Accès refusé (403)");'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['return', 'res.json();'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['btnSecret.addEventListener("click",', 'async', '()', '=>', '{ try { const u = await authFetch("/api/me"); secOut.textContent = u.name; } catch (e) { secOut.textContent = e.message; } });'] },
      ],
      coachTip:
        'Un refresh n’est tenté que sur 401 (avec retried = true pour éviter toute boucle infinie) ; jamais sur 403 ; et accessToken reste en RAM, jamais dans localStorage.',
    },
  },
  {
    id: 'ff-15-service-layer',
    number: 15,
    title: 'Architecture : Fetch Wrapper, Couche Service & Séparation DOM',
    subtitle:
      'Structurez comme en entreprise : client HTTP centralisé (baseURL, timeout, erreurs), API Service Layer métier pur et contrôleur UI découplé.',
    category: 'binaire-securite-tests',
    topics: ['Fetch Wrapper', 'API Service Layer', 'Gestion centralisée des erreurs', 'Séparation des responsabilités'],
    htmlStructure: `<main class="container">
    <h1>Architecture Service Layer</h1>
    <button id="btnOrders">Charger commandes</button>
    <ul id="ordersList"></ul>
    <p id="errMsg"></p>
</main>`,
    puzzle: {
      id: 'ffp-15',
      type: 'puzzle',
      xp: 85,
      title: 'Script complet : Client HTTP + Service + Contrôleur DOM',
      instruction: 'Reconstruisez les 3 couches séparées (httpClient, OrdersService, UI).',
      concepts: ['Fetch Wrapper', 'API Service Layer', 'Separation of Concerns'],
      targetSectionLabel: 'architecture.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['const', 'BASE_URL', '=', '"https://jsonplaceholder.typicode.com";'] },
        { indent: 0, tokens: ['async', 'function', 'httpClient(path, opts = {})', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch(`${BASE_URL}${path}`, { ...opts, signal: opts.signal ?? AbortSignal.timeout(5000), headers: { Accept: "application/json", ...opts.headers } });'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`API ${res.status}: ${res.statusText}`);'] },
        { indent: 1, tokens: ['return', 'res.status === 204 ? null : res.json();'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['const', 'OrdersService', '=', '{'] },
        { indent: 1, tokens: ['listByUser:', '(userId, signal)', '=>', 'httpClient(`/todos?userId=${encodeURIComponent(userId)}`, { signal }),'] },
        { indent: 1, tokens: ['markDone:', '(id)', '=>', 'httpClient(`/todos/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ completed: true }) })'] },
        { indent: 0, tokens: ['};'] },
        { indent: 0, tokens: ['const', 'btnOrders', '=', 'document.querySelector("#btnOrders");'] },
        { indent: 0, tokens: ['const', 'ordersList', '=', 'document.querySelector("#ordersList");'] },
        { indent: 0, tokens: ['const', 'errMsg', '=', 'document.querySelector("#errMsg");'] },
        { indent: 0, tokens: ['btnOrders.addEventListener("click",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['try', '{', 'const rows = await OrdersService.listByUser(1); ordersList.replaceChildren(...rows.slice(0, 5).map(r => { const li = document.createElement("li"); li.textContent = r.title; return li; }));', '}'] },
        { indent: 1, tokens: ['catch', '(e)', '{', 'errMsg.textContent = e.message;', '}'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'OrdersService ne touche jamais au DOM et le contrôleur UI ne construit jamais d’URL ni de headers : chaque couche reste testable isolément.',
    },
  },
  {
    id: 'ff-16-tests-mock-msw',
    number: 16,
    title: 'Tests Unitaires & Intégration Fetch (Mock API & MSW)',
    subtitle:
      'Testez votre couche Fetch : mock globalThis.fetch avec vi.spyOn() (200 OK, 500 HTTP Error, Network Error) et test d’intégration DOM avec Mock Service Worker (MSW).',
    category: 'binaire-securite-tests',
    topics: ['Tests unitaires', 'vi.spyOn(fetch)', 'Mock API (MSW)', 'Tests d’intégration DOM'],
    htmlStructure: `<main class="container">
    <h1>Banc de Tests Fetch &amp; DOM</h1>
    <ul id="alerts"></ul>
    <p id="testMsg"></p>
</main>`,
    puzzle: {
      id: 'ffp-16',
      type: 'puzzle',
      xp: 90,
      title: 'Script complet : Service + Tests Unitaires + Test MSW',
      instruction: 'Assemblez la fonction testée, les tests unitaires et le test d’intégration MSW.',
      concepts: ['Unit Tests', 'Integration Tests', 'MSW', 'vi.spyOn()'],
      targetSectionLabel: 'alerts.test.js (projet complet)',
      lines: [
        { indent: 0, tokens: ['async', 'function', 'loadAlerts()', '{'] },
        { indent: 1, tokens: ['const', 'res', '=', 'await', 'fetch("/api/alerts");'] },
        { indent: 1, tokens: ['if (!res.ok)', 'throw', 'new', 'Error(`HTTP ${res.status}`);'] },
        { indent: 1, tokens: ['const', 'list', '=', 'await', 'res.json();'] },
        { indent: 1, tokens: ['document.querySelector("#alerts").replaceChildren(...list.map(a', '=>', '{ const li = document.createElement("li"); li.textContent = a.label; return li; }));'] },
        { indent: 1, tokens: ['return', 'list;'] },
        { indent: 0, tokens: ['}'] },
        { indent: 0, tokens: ['it("unitaire: résout sur 200 OK",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({ ok: true, status: 200, json: async () => [{ label: "OK" }] });'] },
        { indent: 1, tokens: ['expect(await loadAlerts()).toHaveLength(1);'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['it("unitaire: rejette sur 500",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({ ok: false, status: 500 });'] },
        { indent: 1, tokens: ['await', 'expect(loadAlerts()).rejects.toThrow("HTTP 500");'] },
        { indent: 0, tokens: ['});'] },
        { indent: 0, tokens: ['it("intégration MSW: met à jour #alerts",', 'async', '()', '=>', '{'] },
        { indent: 1, tokens: ['server.use(http.get("/api/alerts", ()', '=>', 'HttpResponse.json([{ label: "Maintenance" }])));'] },
        { indent: 1, tokens: ['await', 'loadAlerts();'] },
        { indent: 1, tokens: ['expect(document.querySelector("#alerts").textContent).toContain("Maintenance");'] },
        { indent: 0, tokens: ['});'] },
      ],
      coachTip:
        'Testez toujours les 3 chemins : succès 200, erreur HTTP (ok: false) et intégration réelle avec MSW qui traverse tout le stack fetch → JSON → DOM.',
    },
  },
];
