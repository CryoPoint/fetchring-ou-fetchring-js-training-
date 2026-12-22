import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RefreshCw, Search, Trash2, ArrowUpDown, Plus, Database, Zap, Edit3, CloudDownload } from 'lucide-react';
import { MiniProjectApiId } from '../types/training';

interface LiveApiLabProps {
  apiId: MiniProjectApiId;
}

interface TodoTask {
  id: number;
  title: string;
  completed: boolean;
}

interface PostItem {
  id: number;
  userId: number;
  title: string;
  body: string;
}

interface ProductItem {
  id: number;
  title: string;
  price: number;
  category: string;
  rating: number;
}

interface FighterUser {
  id: string;
  name: string;
  job: string;
  createdAt?: string;
}

interface CountryItem {
  name: string;
  capital: string;
  population: number;
  flagSvg: string;
  languages: string[];
}

interface HourlyForecast {
  time: string;
  temp: number;
}

const FALLBACK_POSTS: PostItem[] = [
  { id: 1, userId: 1, title: 'Comprendre fetch() et Response.ok', body: 'Toujours vérifier res.ok avant res.json().' },
  { id: 2, userId: 1, title: 'Annuler avec AbortController', body: 'Évitez les race conditions dans les recherches.' },
  { id: 3, userId: 2, title: 'Pipelines filter et map', body: 'Transformez vos données API proprement.' },
  { id: 4, userId: 3, title: 'Gestion des erreurs HTTP 4xx/5xx', body: 'Distinguez erreurs réseau et statuts serveur.' },
];

const FALLBACK_PRODUCTS: ProductItem[] = [
  { id: 101, title: 'Gants de boxe Pro Cuir', price: 89, category: 'sports', rating: 4.8 },
  { id: 102, title: 'Bandages Coton 4m', price: 14, category: 'sports', rating: 4.6 },
  { id: 103, title: 'Corde à sauter Vitesse', price: 24, category: 'fitness', rating: 4.7 },
  { id: 104, title: 'Sac de frappe lourd', price: 149, category: 'sports', rating: 4.9 },
];

const FALLBACK_COUNTRIES: CountryItem[] = [
  { name: 'France', capital: 'Paris', population: 67970000, flagSvg: '', languages: ['French'] },
  { name: 'Spain', capital: 'Madrid', population: 47615000, flagSvg: '', languages: ['Spanish'] },
  { name: 'Italy', capital: 'Rome', population: 58850000, flagSvg: '', languages: ['Italian'] },
  { name: 'Belgium', capital: 'Brussels', population: 11690000, flagSvg: '', languages: ['Dutch', 'French', 'German'] },
];

const CITIES: Record<string, { label: string; lat: number; lon: number }> = {
  paris: { label: 'Paris', lat: 48.8566, lon: 2.3522 },
  tokyo: { label: 'Tokyo', lat: 35.6762, lon: 139.6503 },
  newyork: { label: 'New York', lat: 40.7128, lon: -74.006 },
  dakar: { label: 'Dakar', lat: 14.7167, lon: -17.4677 },
  montreal: { label: 'Montréal', lat: 45.5017, lon: -73.5673 },
};

export const LiveApiLab: React.FC<LiveApiLabProps> = ({ apiId }) => {
  if (apiId === 'todomanager') return <TodoManagerLab />;
  if (apiId === 'jsonplaceholder') return <JsonPlaceholderLab />;
  if (apiId === 'dummyjson') return <DummyJsonLab />;
  if (apiId === 'reqres') return <ReqResLab />;
  if (apiId === 'restcountries') return <RestCountriesLab />;
  return <OpenMeteoLab />;
};

/* 0. Todo Manager Complet: DOM + state + filter/sort + Debounce 300ms + Fetch import */
const TodoManagerLab: React.FC = () => {
  const [tasks, setTasks] = useState<TodoTask[]>(() => {
    try {
      const saved = window.localStorage.getItem('fetchring_demo_tasks');
      if (saved) return JSON.parse(saved) as TodoTask[];
    } catch {
      // ignore
    }
    return [
      { id: 1700000001, title: 'Revoir Promise.all & allSettled', completed: true },
      { id: 1700000002, title: 'Maîtriser AbortSignal.timeout & Debounce', completed: false },
      { id: 1700000003, title: 'Tester le Fetch Wrapper avec Mock API', completed: false },
    ];
  });
  const [newTitle, setNewTitle] = useState('');
  const [rawSearch, setRawSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [sort, setSort] = useState<'recent' | 'old' | 'az' | 'za'>('recent');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [syncInfo, setSyncInfo] = useState('Prêt · localStorage + Debounce 300ms');

  useEffect(() => {
    try {
      window.localStorage.setItem('fetchring_demo_tasks', JSON.stringify(tasks));
    } catch {
      // ignore
    }
  }, [tasks]);

  // Debounce 300ms exact comme section 10
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(rawSearch);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [rawSearch]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setTasks((prev) => [{ id: Date.now(), title, completed: false }, ...prev]);
    setNewTitle('');
  };

  const handleToggle = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDelete = (id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveEdit = (id: number) => {
    const trimmed = editingValue.trim();
    if (trimmed) {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, title: trimmed } : t)));
    }
    setEditingId(null);
    setEditingValue('');
  };

  const handleImportFromApi = async () => {
    setSyncInfo('fetch() en cours...');
    try {
      const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=3');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const apiTodos = (await res.json()) as Array<{ id: number; title: string; completed: boolean }>;
      const mapped: TodoTask[] = apiTodos.map((t, idx) => ({
        id: Date.now() + idx,
        title: t.title,
        completed: t.completed,
      }));
      setTasks((prev) => [...mapped, ...prev]);
      setSyncInfo(`Importé ${mapped.length} tâches via fetch() (HTTP ${res.status})`);
    } catch {
      setSyncInfo('Réseau indisponible : ajout local conservé');
    }
  };

  const totalCount = tasks.length;
  const doneCount = tasks.filter((t) => t.completed).length;
  const todoCount = totalCount - doneCount;

  const visibleTasks = tasks
    .filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(debouncedSearch.toLowerCase());
      const matchesFilter =
        filter === 'all' ||
        (filter === 'todo' && !task.completed) ||
        (filter === 'done' && task.completed);
      return matchesSearch && matchesFilter;
    })
    .slice()
    .sort((a, b) => {
      switch (sort) {
        case 'recent':
          return b.id - a.id;
        case 'old':
          return a.id - b.id;
        case 'az':
          return a.title.localeCompare(b.title);
        case 'za':
          return b.title.localeCompare(a.title);
      }
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-6 text-xs">
          <div>
            <strong className="font-mono text-base text-[#141413] tabular-nums">{totalCount}</strong>{' '}
            <span className="text-zinc-500">Total</span>
          </div>
          <div>
            <strong className="font-mono text-base text-[#B45309] tabular-nums">{todoCount}</strong>{' '}
            <span className="text-zinc-500">En cours</span>
          </div>
          <div>
            <strong className="font-mono text-base text-[#0F766E] tabular-nums">{doneCount}</strong>{' '}
            <span className="text-zinc-500">Terminées</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleImportFromApi}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 text-xs font-medium hover:bg-zinc-50 cursor-pointer whitespace-nowrap"
        >
          <CloudDownload className="w-3.5 h-3.5" />
          <span>Importer 3 tâches (fetch)</span>
        </button>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Ajouter une tâche..."
          maxLength={150}
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#141413]"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ajouter</span>
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={rawSearch}
            onChange={(e) => setRawSearch(e.target.value)}
            placeholder="Rechercher (Debounce 300ms)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-300 text-xs focus:outline-none focus:border-[#141413]"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'all' | 'todo' | 'done')}
          aria-label="Filtrer les tâches"
          className="px-3 py-2 rounded-lg border border-zinc-300 text-xs bg-white focus:outline-none focus:border-[#141413]"
        >
          <option value="all">Toutes</option>
          <option value="todo">En cours</option>
          <option value="done">Terminées</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as 'recent' | 'old' | 'az' | 'za')}
          aria-label="Trier les tâches"
          className="px-3 py-2 rounded-lg border border-zinc-300 text-xs bg-white focus:outline-none focus:border-[#141413]"
        >
          <option value="recent">Plus récentes</option>
          <option value="old">Plus anciennes</option>
          <option value="az">A - Z</option>
          <option value="za">Z - A</option>
        </select>
      </div>

      <p className="text-xs font-mono text-zinc-500">
        {syncInfo} · Recherche active : "{debouncedSearch}"
      </p>

      {visibleTasks.length === 0 ? (
        <p className="p-6 text-center text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-lg" aria-live="polite">
          {tasks.length === 0
            ? 'Aucune tâche. Ajoutez votre première tâche !'
            : 'Aucun résultat trouvé.'}
        </p>
      ) : (
        <ul className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className="p-3 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5]/60 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => handleToggle(task.id)}
                  aria-label="Terminer la tâche"
                  className="accent-[#0F766E] w-4 h-4 shrink-0 cursor-pointer"
                />
                {editingId === task.id ? (
                  <input
                    type="text"
                    value={editingValue}
                    onChange={(e) => setEditingValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit(task.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    autoFocus
                    className="flex-1 px-2 py-1 rounded border border-zinc-400 text-sm bg-white"
                  />
                ) : (
                  <span
                    className={`text-sm truncate ${
                      task.completed ? 'line-through text-zinc-400' : 'text-[#141413]'
                    }`}
                  >
                    {task.title}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {editingId === task.id ? (
                  <button
                    type="button"
                    onClick={() => handleSaveEdit(task.id)}
                    className="px-2.5 py-1 rounded border border-[#0F766E] text-[#0F766E] text-xs font-medium cursor-pointer"
                  >
                    OK
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(task.id);
                      setEditingValue(task.title);
                    }}
                    aria-label="Modifier"
                    className="p-1.5 rounded border border-zinc-300 text-zinc-600 hover:bg-white cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(task.id)}
                  aria-label="Supprimer"
                  className="p-1.5 rounded border border-zinc-300 text-zinc-600 hover:text-[#B91C1C] hover:border-red-300 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* 1. JSONPlaceholder: fetch + filter + map + for...of + Loading/Empty/Error */
const JsonPlaceholderLab: React.FC = () => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [userFilter, setUserFilter] = useState<number>(0);
  const [simulateError, setSimulateError] = useState(false);
  const [status, setStatus] = useState<'loading' | 'error' | 'success'>('loading');
  const [infoMsg, setInfoMsg] = useState<string>('');
  const [httpCode, setHttpCode] = useState<number | null>(null);

  const loadPosts = async (forceError = simulateError) => {
    setStatus('loading');
    setInfoMsg('');
    try {
      if (forceError) {
        throw new Error('HTTP 503: Service temporairement indisponible (simulé)');
      }
      const res = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=20');
      setHttpCode(res.status);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as PostItem[];
      setPosts(data);
      setStatus('success');
    } catch (err) {
      if (forceError) {
        setHttpCode(503);
        setStatus('error');
        setInfoMsg((err as Error).message);
      } else {
        setPosts(FALLBACK_POSTS);
        setHttpCode(200);
        setStatus('success');
        setInfoMsg('Réseau restreint : données locales de repli affichées.');
      }
    }
  };

  useEffect(() => {
    loadPosts(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visiblePosts = posts
    .filter((p) => userFilter === 0 || p.userId === userFilter)
    .map((p) => ({
      ...p,
      titleUpper: p.title.slice(0, 56),
    }));

  let totalWords = 0;
  for (const post of visiblePosts) {
    totalWords += post.body.split(/\s+/).length;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E4E4DF]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[0, 1, 2, 3, 99].map((uid) => (
            <button
              key={uid}
              type="button"
              onClick={() => setUserFilter(uid)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                userFilter === uid
                  ? 'bg-[#141413] text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {uid === 0 ? 'Tous' : uid === 99 ? 'Auteur #99 (Empty)' : `Auteur #${uid}`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => {
                setSimulateError(e.target.checked);
                loadPosts(e.target.checked);
              }}
              className="accent-[#B91C1C]"
            />
            <span>Simuler HTTP 503</span>
          </label>
          <button
            type="button"
            onClick={() => loadPosts(simulateError)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 text-xs font-medium hover:bg-zinc-50 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Recharger</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 font-mono tabular-nums">
        <span>Status: {httpCode ?? '—'}</span>
        <span aria-hidden="true">·</span>
        <span>.filter() → {visiblePosts.length} posts</span>
        <span aria-hidden="true">·</span>
        <span>for...of → {totalWords} mots</span>
        {infoMsg && status === 'success' && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-[#B45309]">{infoMsg}</span>
          </>
        )}
      </div>

      {status === 'loading' && (
        <div className="p-8 text-center text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-lg">
          Chargement en cours via fetch()...
        </div>
      )}

      {status === 'error' && (
        <div className="p-6 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-[#991B1B]">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{infoMsg || 'Erreur réseau lors du fetch()'}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSimulateError(false);
              loadPosts(false);
            }}
            className="px-4 py-2 rounded-md bg-[#B91C1C] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Réessayer
          </button>
        </div>
      )}

      {status === 'success' && visiblePosts.length === 0 && (
        <div className="p-8 text-center text-sm text-zinc-600 border border-dashed border-zinc-300 rounded-lg">
          Empty State : aucun article ne correspond à .filter(p =&gt; p.userId === {userFilter}).
        </div>
      )}

      {status === 'success' && visiblePosts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[320px] overflow-y-auto pr-1">
          {visiblePosts.slice(0, 6).map((post) => (
            <article
              key={post.id}
              className="p-4 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5]/60 space-y-1.5"
            >
              <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
                Post #{post.id} · Auteur #{post.userId}
              </div>
              <h4 className="text-sm font-semibold text-[#141413] leading-snug capitalize">
                {post.titleUpper}
              </h4>
              <p className="text-xs text-zinc-600 line-clamp-2">{post.body}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

/* 2. DummyJSON: Debounce + AbortController + URLSearchParams + sort + reduce */
const DummyJsonLab: React.FC = () => {
  const [query, setQuery] = useState('phone');
  const [sortAsc, setSortAsc] = useState(true);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [abortedCount, setAbortedCount] = useState(0);
  const controllerRef = useRef<AbortController | null>(null);
  const timerRef = useRef<number | null>(null);

  const runSearch = async (term: string) => {
    controllerRef.current?.abort();
    const ctrl = new AbortController();
    controllerRef.current = ctrl;
    setLoading(true);

    try {
      const qs = new URLSearchParams({ q: term.trim(), limit: '8' });
      const res = await fetch(`https://dummyjson.com/products/search?${qs}`, {
        signal: ctrl.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { products: ProductItem[] };
      setProducts(data.products ?? []);
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setAbortedCount((c) => c + 1);
        return;
      }
      const lower = term.toLowerCase();
      setProducts(
        FALLBACK_PRODUCTS.filter((p) => p.title.toLowerCase().includes(lower) || !lower)
      );
    } finally {
      if (controllerRef.current === ctrl) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      runSearch(query);
    }, 320);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const sorted = products
    .slice()
    .sort((a, b) => (sortAsc ? a.price - b.price : b.price - a.price));

  const avgPrice =
    sorted.length > 0
      ? Math.round(sorted.reduce((acc, item) => acc + item.price, 0) / sorted.length)
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher (ex: phone, laptop, watch)..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#141413]"
          />
        </div>
        <button
          type="button"
          onClick={() => setSortAsc((s) => !s)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 text-xs font-medium hover:bg-zinc-50 cursor-pointer whitespace-nowrap"
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>Prix : {sortAsc ? 'Croissant' : 'Décroissant'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 font-mono tabular-nums">
        <span>Debounce: 320ms</span>
        <span aria-hidden="true">·</span>
        <span>Requêtes annulées: {abortedCount}</span>
        <span aria-hidden="true">·</span>
        <span>.reduce() Prix moyen: ${avgPrice}</span>
      </div>

      {loading ? (
        <div className="p-6 text-center text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-lg">
          Recherche DummyJSON en cours...
        </div>
      ) : sorted.length === 0 ? (
        <div className="p-6 text-center text-sm text-zinc-600 border border-dashed border-zinc-300 rounded-lg">
          Aucun produit trouvé pour « {query} ».
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
          {sorted.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5]/60 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#141413] truncate">{item.title}</p>
                <p className="text-xs text-zinc-500">
                  {item.category} · Note {item.rating}
                </p>
              </div>
              <span className="font-mono text-sm font-semibold text-[#0F766E] shrink-0 tabular-nums">
                ${item.price}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 3. ReqRes: POST / PATCH / DELETE + Headers + Optimistic UI + Rollback */
const ReqResLab: React.FC = () => {
  const [fighters, setFighters] = useState<FighterUser[]>([
    { id: '1', name: 'Amine Benali', job: 'Poids Welter' },
    { id: '2', name: 'Lucas Moreau', job: 'Sparring Partner' },
  ]);
  const [name, setName] = useState('');
  const [job, setJob] = useState('');
  const [failNext, setFailNext] = useState(false);
  const [logLine, setLogLine] = useState('Prêt pour POST / PATCH / DELETE');
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !job.trim() || submitting) return;
    setSubmitting(true);

    const tempId = `tmp-${Date.now()}`;
    const optimistic: FighterUser = { id: tempId, name: name.trim(), job: job.trim() };
    const prev = fighters;
    setFighters((curr) => [optimistic, ...curr]);
    setName('');
    setJob('');

    try {
      if (failNext) throw new Error('HTTP 500 simulé — rollback Optimistic UI');

      const res = await fetch('https://reqres.in/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer demo-jwt-token',
        },
        body: JSON.stringify({ name: optimistic.name, job: optimistic.job }),
      });

      if (res.status === 401) {
        setLogLine(`POST envoyé (HTTP 401 clé ReqRes requise → mode sparring local 201 OK)`);
      } else if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      } else {
        const created = (await res.json()) as { id?: string };
        setFighters((curr) =>
          curr.map((f) => (f.id === tempId ? { ...f, id: created.id ?? tempId } : f))
        );
        setLogLine(`POST https://reqres.in/api/users → ${res.status} Created`);
      }
    } catch (err) {
      setFighters(prev);
      setLogLine(`Échec : ${(err as Error).message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePromote = async (id: string) => {
    const prev = fighters;
    setFighters((curr) =>
      curr.map((f) => (f.id === id ? { ...f, job: 'Champion Régional' } : f))
    );
    try {
      const res = await fetch(`https://reqres.in/api/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job: 'Champion Régional' }),
      });
      setLogLine(
        res.ok
          ? `PATCH /users/${id} → ${res.status} OK`
          : `PATCH /users/${id} → sparring local (HTTP ${res.status})`
      );
    } catch {
      setFighters(prev);
    }
  };

  const handleDelete = async (id: string) => {
    const prev = fighters;
    setFighters((curr) => curr.filter((f) => f.id !== id));
    try {
      const res = await fetch(`https://reqres.in/api/users/${id}`, { method: 'DELETE' });
      setLogLine(
        res.status === 204 || res.ok
          ? `DELETE /users/${id} → ${res.status} No Content`
          : `DELETE /users/${id} → sparring local (HTTP ${res.status})`
      );
    } catch {
      setFighters(prev);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-2.5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nom du boxeur"
          className="flex-1 min-w-[150px] px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#141413]"
        />
        <input
          type="text"
          value={job}
          onChange={(e) => setJob(e.target.value)}
          placeholder="Catégorie / Rôle"
          className="flex-1 min-w-[150px] px-3 py-2 rounded-lg border border-zinc-300 text-sm focus:outline-none focus:border-[#141413]"
        />
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>POST Créer</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="font-mono text-zinc-600">{logLine}</span>
        <label className="inline-flex items-center gap-2 text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={failNext}
            onChange={(e) => setFailNext(e.target.checked)}
            className="accent-[#B91C1C]"
          />
          <span>Simuler échec POST (Rollback)</span>
        </label>
      </div>

      <div className="space-y-2">
        {fighters.map((f) => (
          <div
            key={f.id}
            className="p-3.5 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5]/60 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-semibold text-[#141413]">{f.name}</p>
              <p className="text-xs text-zinc-500">
                {f.job} · <span className="font-mono">id: {f.id}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePromote(f.id)}
                className="px-3 py-1.5 rounded-md border border-zinc-300 text-xs font-medium hover:bg-white cursor-pointer whitespace-nowrap"
              >
                PATCH Promouvoir
              </button>
              <button
                type="button"
                onClick={() => handleDelete(f.id)}
                aria-label="Supprimer"
                className="p-1.5 rounded-md border border-zinc-300 text-zinc-600 hover:text-[#B91C1C] hover:border-red-300 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 4. REST Countries: Nested JSON + Object.values + structuredClone + filter */
const RestCountriesLab: React.FC = () => {
  const [region, setRegion] = useState<'europe' | 'africa' | 'asia' | 'americas'>('europe');
  const [minPop, setMinPop] = useState<number>(10_000_000);
  const [countries, setCountries] = useState<CountryItem[]>([]);
  const [loading, setLoading] = useState(false);

  const loadRegion = async (reg: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://restcountries.com/v3.1/region/${reg}?fields=name,capital,population,flags,languages`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const raw = (await res.json()) as Array<{
        name?: { common?: string };
        capital?: string[];
        population?: number;
        flags?: { svg?: string; png?: string };
        languages?: Record<string, string>;
      }>;
      const cloned = structuredClone(raw);
      const normalized: CountryItem[] = cloned.map((c) => ({
        name: c.name?.common ?? 'Inconnu',
        capital: c.capital?.[0] ?? '—',
        population: c.population ?? 0,
        flagSvg: c.flags?.svg ?? c.flags?.png ?? '',
        languages: Object.values(c.languages ?? {}),
      }));
      setCountries(normalized);
    } catch {
      setCountries(FALLBACK_COUNTRIES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRegion(region);
  }, [region]);

  const filtered = countries
    .filter((c) => c.population >= minPop)
    .slice()
    .sort((a, b) => b.population - a.population);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['europe', 'africa', 'asia', 'americas'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap ${
                region === r
                  ? 'bg-[#141413] text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { label: 'Tous', val: 0 },
            { label: '> 10M', val: 10_000_000 },
            { label: '> 40M', val: 40_000_000 },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinPop(opt.val)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                minPop === opt.val
                  ? 'bg-[#B91C1C] text-white'
                  : 'border border-zinc-300 text-zinc-700 hover:bg-zinc-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs font-mono text-zinc-500 tabular-nums">
        structuredClone() + Object.values(languages) + .filter() → {filtered.length} pays
      </p>

      {loading ? (
        <div className="p-6 text-center text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-lg">
          Chargement REST Countries...
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[300px] overflow-y-auto pr-1">
          {filtered.slice(0, 8).map((c) => (
            <div
              key={c.name}
              className="p-3.5 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5]/60 flex items-center gap-3"
            >
              {c.flagSvg ? (
                <img
                  src={c.flagSvg}
                  alt={`Drapeau ${c.name}`}
                  referrerPolicy="no-referrer"
                  className="w-9 h-6 object-cover rounded border border-zinc-200 shrink-0"
                />
              ) : (
                <div className="w-9 h-6 rounded bg-zinc-200 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#141413] truncate">
                  {c.name} · <span className="font-normal text-zinc-500">{c.capital}</span>
                </p>
                <p className="text-xs text-zinc-600 truncate">
                  {(c.population / 1_000_000).toFixed(1)}M hab · {c.languages.slice(0, 2).join(', ') || '—'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 5. Open-Meteo: Timeout + Cache Map + Retry Backoff + For loop */
const OpenMeteoLab: React.FC = () => {
  const [cityKey, setCityKey] = useState<string>('paris');
  const [rows, setRows] = useState<HourlyForecast[]>([]);
  const [sourceInfo, setSourceInfo] = useState<string>('—');
  const [loading, setLoading] = useState(false);
  const [simulateFirstFail, setSimulateFirstFail] = useState(false);
  const cacheRef = useRef<Map<string, HourlyForecast[]>>(new Map());

  const fetchCityWeather = async (key: string, forceRetryDemo = simulateFirstFail) => {
    const city = CITIES[key];
    setLoading(true);
    const start = performance.now();

    if (cacheRef.current.has(key) && !forceRetryDemo) {
      const cached = cacheRef.current.get(key) ?? [];
      setRows(cached);
      const elapsed = Math.max(1, Math.round(performance.now() - start));
      setSourceInfo(`CACHE HIT (Map) · ${elapsed} ms`);
      setLoading(false);
      return;
    }

    let attemptLog = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        if (forceRetryDemo && attempt === 0) {
          await new Promise((r) => setTimeout(r, 350));
          throw new Error('Timeout simulé 1er essai');
        }
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&hourly=temperature_2m&forecast_days=1`;
        const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as {
          hourly: { time: string[]; temperature_2m: number[] };
        };

        const parsed: HourlyForecast[] = [];
        for (let i = 0; i < Math.min(8, json.hourly.time.length); i++) {
          parsed.push({
            time: json.hourly.time[i].slice(11, 16),
            temp: json.hourly.temperature_2m[i],
          });
        }
        cacheRef.current.set(key, parsed);
        setRows(parsed);
        const elapsed = Math.round(performance.now() - start);
        setSourceInfo(
          `${attemptLog ? attemptLog + ' → ' : ''}NETWORK FETCH (Open-Meteo) · ${elapsed} ms`
        );
        setLoading(false);
        return;
      } catch {
        attemptLog = 'Retry Backoff (500ms)';
        await new Promise((r) => setTimeout(r, 500));
      }
    }

    const fallback: HourlyForecast[] = [
      { time: '09:00', temp: 14.2 },
      { time: '10:00', temp: 15.8 },
      { time: '11:00', temp: 17.1 },
      { time: '12:00', temp: 18.4 },
    ];
    setRows(fallback);
    setSourceInfo('Données locales de repli');
    setLoading(false);
  };

  useEffect(() => {
    fetchCityWeather(cityKey, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cityKey]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {Object.entries(CITIES).map(([k, city]) => (
            <button
              key={k}
              type="button"
              onClick={() => setCityKey(k)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                cityKey === k
                  ? 'bg-[#141413] text-white'
                  : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
              }`}
            >
              {city.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFirstFail}
              onChange={(e) => setSimulateFirstFail(e.target.checked)}
              className="accent-[#B91C1C]"
            />
            <span>Tester Retry Backoff</span>
          </label>
          <button
            type="button"
            onClick={() => {
              cacheRef.current.clear();
              fetchCityWeather(cityKey, simulateFirstFail);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 text-xs font-medium hover:bg-zinc-50 cursor-pointer whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Vider Cache & Fetch</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs font-mono text-[#0F766E] tabular-nums">
        <Zap className="w-3.5 h-3.5" />
        <span>{sourceInfo}</span>
      </div>

      {loading ? (
        <div className="p-6 text-center text-sm text-zinc-500 border border-dashed border-zinc-300 rounded-lg">
          Appel Open-Meteo (AbortSignal.timeout(4000))...
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {rows.map((r) => (
            <div
              key={r.time}
              className="p-3 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5]/60 text-center"
            >
              <p className="font-mono text-xs text-zinc-500 tabular-nums">{r.time}</p>
              <p className="font-mono text-lg font-semibold text-[#141413] mt-0.5 tabular-nums">
                {r.temp}°C
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
