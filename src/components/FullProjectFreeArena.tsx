import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  FileCode2,
  Search,
  Trophy,
} from 'lucide-react';
import { FULL_FREE_PROJECTS } from '../data/curriculum';
import { FullFreeCategory } from '../types/training';
import { CodePuzzleBoard } from './CodePuzzleBoard';
import { playBellSound } from '../utils/sound';

interface FullProjectFreeArenaProps {
  completedProjectIds: string[];
  soundEnabled: boolean;
  onCompleteProject: (projectId: string, xp: number) => void;
}

const FREE_CATEGORY_TABS: { id: 'all' | FullFreeCategory; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'fondamentaux-async', label: 'Fondamentaux & Async' },
  { id: 'fetch-http', label: 'Fetch & HTTP' },
  { id: 'controle-optimisation', label: 'Contrôle & Optimisation' },
  { id: 'binaire-securite-tests', label: 'Binaires, Sécurité & Tests' },
];

export const FullProjectFreeArena: React.FC<FullProjectFreeArenaProps> = ({
  completedProjectIds,
  soundEnabled,
  onCompleteProject,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState(FULL_FREE_PROJECTS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<'all' | FullFreeCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [leftTab, setLeftTab] = useState<'html' | 'js'>('html');
  const [justSolved, setJustSolved] = useState(false);
  const [copied, setCopied] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FULL_FREE_PROJECTS.filter((proj) => {
      const matchesCat = categoryFilter === 'all' || proj.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.subtitle.toLowerCase().includes(q) ||
        proj.topics.some((t) => t.toLowerCase().includes(q)) ||
        String(proj.number).padStart(2, '0').includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const completedCount = useMemo(
    () => FULL_FREE_PROJECTS.filter((p) => completedProjectIds.includes(p.id)).length,
    [completedProjectIds]
  );

  const projectIndex = FULL_FREE_PROJECTS.findIndex((p) => p.id === selectedProjectId);
  const project =
    (projectIndex >= 0 ? FULL_FREE_PROJECTS[projectIndex] : FULL_FREE_PROJECTS[0]) ??
    FULL_FREE_PROJECTS[0];

  const isDone = completedProjectIds.includes(project.id);

  const htmlLines = useMemo(
    () => project.htmlStructure.split('\n'),
    [project.htmlStructure]
  );

  const completeJsCode = useMemo(() => {
    return project.puzzle.lines
      .map((l) => `${'  '.repeat(l.indent)}${l.tokens.join(' ')}`)
      .join('\n');
  }, [project.puzzle.lines]);

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setJustSolved(false);
    setLeftTab('html');
  };

  const handleSuccess = () => {
    setJustSolved(true);
    if (projectIndex + 1 === FULL_FREE_PROJECTS.length) {
      playBellSound(soundEnabled);
    }
    onCompleteProject(project.id, project.puzzle.xp);
  };

  const handleNextProject = () => {
    const nextIdx = (Math.max(0, projectIndex) + 1) % FULL_FREE_PROJECTS.length;
    handleSelectProject(FULL_FREE_PROJECTS[nextIdx].id);
  };

  const handleCopyJs = async () => {
    try {
      await navigator.clipboard.writeText(completeJsCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <section className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#B91C1C]">
            Projet Complet Sans Étapes · Tous les boutons du fichier entier réunis
          </p>
          <span className="text-xs font-mono text-zinc-500 tabular-nums">
            {completedCount} / {FULL_FREE_PROJECTS.length} projets maîtrisés
          </span>
        </div>
        <h2 className="font-display-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] [text-wrap:balance]">
          Reconstruisez le projet JavaScript entier sans ordre imposé
        </h2>
        <p className="text-sm text-zinc-600 leading-relaxed max-w-3xl">
          Contrairement aux projets par étapes, aucune séquence d’analyse n’est imposée : tous les blocs du script complet sont disponibles en même temps. Cliquez sur n’importe quel emplacement numéroté (ou enchaînez dans votre propre ordre) pour rebâtir chaque cas Fetch de A à Z.
        </p>
      </div>

      {/* Category Tabs + Search + Project Grid */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {FREE_CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? FULL_FREE_PROJECTS.length
                  : FULL_FREE_PROJECTS.filter((p) => p.category === tab.id).length;
              const isSelected = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#141413] border-[#141413] text-white'
                      : 'bg-[#F7F7F5] border-[#E4E4DF] text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer (Event Loop, ETag, MSW, JWT...)"
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5] text-xs text-[#141413] placeholder:text-zinc-400 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">
            Aucun projet complet ne correspond à ce filtre.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[272px] overflow-y-auto pr-1">
            {filteredProjects.map((proj) => {
              const isCurrent = proj.id === project.id;
              const projDone = completedProjectIds.includes(proj.id);
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleSelectProject(proj.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#141413] border-[#141413] text-white'
                      : projDone
                      ? 'bg-emerald-50/70 border-[#0F766E]/35 text-[#141413] hover:border-[#0F766E]'
                      : 'bg-[#F7F7F5] border-[#E4E4DF] text-[#141413] hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono opacity-80 tabular-nums">
                    <span>Complet {String(proj.number).padStart(2, '0')}</span>
                    <span className={projDone && !isCurrent ? 'text-[#0F766E] font-semibold' : ''}>
                      {projDone ? 'Validé' : `+${proj.puzzle.xp} XP`}
                    </span>
                  </div>
                  <p className="font-semibold text-sm mt-1 truncate">{proj.title}</p>
                  <p className="text-[11px] opacity-75 mt-0.5 truncate">
                    {proj.topics.slice(0, 3).join(' · ')}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2-Column Split Workbench: HTML (Left) + Complete Free-Order JS Board (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: HTML + Unlocked Solution JS */}
        <div className="lg:col-span-4 min-w-0 bg-[#141416] border border-zinc-800 rounded-xl overflow-hidden lg:sticky lg:top-20">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-zinc-800">
            <div className="flex items-center gap-1 p-0.5 bg-zinc-900 rounded-md">
              <button
                type="button"
                onClick={() => setLeftTab('html')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  leftTab === 'html'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>HTML</span>
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('js')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  leftTab === 'js'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>JS Validé</span>
              </button>
            </div>

            {leftTab === 'js' && (isDone || justSolved) && (
              <button
                type="button"
                onClick={handleCopyJs}
                className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white cursor-pointer whitespace-nowrap"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
            )}
          </div>

          <div className="p-4 max-h-[480px] overflow-y-auto font-mono text-xs leading-6">
            {leftTab === 'html' ? (
              <div className="space-y-0.5">
                {htmlLines.map((line, idx) => (
                  <div key={idx} className="flex items-start gap-3 text-zinc-200">
                    <span className="w-6 shrink-0 text-right text-[11px] text-zinc-600 select-none tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="whitespace-pre">{line}</span>
                  </div>
                ))}
              </div>
            ) : isDone || justSolved ? (
              <pre className="text-emerald-200 whitespace-pre-wrap leading-relaxed">
                {completeJsCode}
              </pre>
            ) : (
              <p className="text-zinc-400 py-8 text-center">
                Validez le fichier complet à droite pour débloquer et copier la solution propre ici.
              </p>
            )}
          </div>

          <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/60 text-xs text-zinc-400 leading-relaxed">
            Notions couvertes : {project.topics.join(' · ')}
          </div>
        </div>

        {/* Right: Single Full-Project Board (all tokens at once, free slot targeting) */}
        <div className="lg:col-span-8 min-w-0 bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-6 space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span className="font-semibold text-[#B91C1C]">
                Cas {String(project.number).padStart(2, '0')} / {FULL_FREE_PROJECTS.length} · Sans étapes
              </span>
              <span className="font-mono tabular-nums">+{project.puzzle.xp} XP</span>
            </div>
            <h3 className="font-display-heading text-2xl sm:text-3xl font-bold text-[#141413]">
              {project.title}
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed">{project.subtitle}</p>
          </div>

          <CodePuzzleBoard
            key={project.id}
            challenge={project.puzzle}
            soundEnabled={soundEnabled}
            onSuccess={handleSuccess}
            actionLabel="Valider tout le projet"
            allowFreeSlotSelection={true}
            tallBench={true}
          />

          {(justSolved || isDone) && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                {projectIndex + 1 === FULL_FREE_PROJECTS.length ? (
                  <Trophy className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>Projet complet validé · Coin du Coach</span>
              </div>
              <p className="text-sm text-zinc-800 leading-relaxed">{project.puzzle.coachTip}</p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextProject}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {projectIndex + 1 < FULL_FREE_PROJECTS.length
                      ? `Projet complet ${String(projectIndex + 2).padStart(2, '0')} →`
                      : 'Revenir au Projet 01'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
