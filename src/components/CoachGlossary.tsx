import React, { useMemo, useState } from 'react';
import { Check, Copy, Search } from 'lucide-react';
import { CODE_EXAMPLES } from '../data/curriculum';
import { ExampleCategory } from '../types/training';

type FilterTab = 'all' | ExampleCategory;

const CATEGORY_TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Tous les exemples' },
  { id: 'jwt', label: 'JWT' },
  { id: 'erreurs', label: 'Erreurs & Messages' },
  { id: 'render', label: 'Render & DOM' },
  { id: 'boucles', label: 'Boucles' },
  { id: 'objets-tableaux', label: 'Objets & Tableaux' },
  { id: 'url-params', label: 'URL & URLSearchParams' },
  { id: 'pagination', label: 'Pagination & Calculs' },
  { id: 'fetch-pro', label: 'Fetch Pro' },
];

export const CoachGlossary: React.FC = () => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterTab>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: CODE_EXAMPLES.length };
    for (const item of CODE_EXAMPLES) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODE_EXAMPLES.filter((item) => {
      const matchesCat =
        activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.keyTakeaways.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [query, activeCategory]);

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      <div className="space-y-2 pb-4 border-b border-[#E4E4DF]">
        <p className="text-xs font-medium text-[#B91C1C] tabular-nums">
          Référentiel Complet · {CODE_EXAMPLES.length} Exemples Prêts à Lire et Copier
        </p>
        <h2 className="font-display-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
          Exemples Complets : JWT, Erreurs, DOM, Boucles &amp; Pagination
        </h2>
        <p className="text-sm text-zinc-600 max-w-3xl">
          Consultez des implémentations complètes et commentées pour chaque cas réel : cycle de vie JWT, table exhaustive des codes et messages d’erreur, rendu DOM sécurisé, boucles sync/async, manipulation d’objets/tableaux, URLSearchParams et calculs de pagination.
        </p>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {CATEGORY_TABS.map((tab) => {
          const isActive = activeCategory === tab.id;
          const count = categoryCounts[tab.id] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveCategory(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isActive
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-white text-zinc-700 border-[#E4E4DF] hover:border-zinc-400 hover:text-[#141413]'
              }`}
            >
              {tab.label}{' '}
              <span className="opacity-70 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Instant Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un cas d'usage (ex: 401, 422, HttpOnly, DocumentFragment, while, groupBy, offset, totalPages)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-zinc-300 text-sm focus:outline-none focus:border-[#141413]"
        />
      </div>

      {/* Examples List */}
      {filtered.length === 0 ? (
        <div className="p-8 text-center bg-white border border-[#E4E4DF] rounded-xl text-sm text-zinc-600">
          Aucun exemple trouvé pour « {query} ».
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((item, idx) => {
            const isCopied = copiedId === item.id;
            return (
              <article
                key={item.id}
                className="bg-white border border-[#E4E4DF] rounded-xl overflow-hidden"
              >
                <div className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-[#B91C1C] tabular-nums">
                        {String(idx + 1).padStart(2, '0')} · {item.categoryLabel}
                      </p>
                      <h3 className="text-lg font-bold text-[#141413]">
                        {item.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(item.id, item.code)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 bg-[#F7F7F5] hover:bg-zinc-200/70 text-xs font-medium text-[#141413] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          Copié
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copier le code
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.summary}
                  </p>

                  <ul className="space-y-1 text-xs text-zinc-700 bg-[#F7F7F5] border border-[#E4E4DF] rounded-lg px-4 py-3">
                    {item.keyTakeaways.map((point) => (
                      <li key={point} className="leading-relaxed">
                        • {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#E4E4DF] bg-[#141416] px-5 py-4 overflow-x-auto">
                  <pre className="text-xs leading-relaxed font-mono text-zinc-100">
                    <code>{item.code}</code>
                  </pre>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
