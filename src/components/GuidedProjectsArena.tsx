import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  Copy,
  FileCode2,
  Check,
  Trophy,
  Search,
} from 'lucide-react';
import { GUIDED_PROJECTS } from '../data/curriculum';
import { GuidedProjectCategory } from '../types/training';
import { CodePuzzleBoard } from './CodePuzzleBoard';
import { playBellSound } from '../utils/sound';

interface GuidedProjectsArenaProps {
  completedStepIds: string[];
  soundEnabled: boolean;
  onCompleteStep: (stepPuzzleId: string, xp: number) => void;
}

const CATEGORY_TABS: { id: 'all' | GuidedProjectCategory; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'dom-crud', label: 'DOM & CRUD' },
  { id: 'recherche-abort', label: 'Recherche & Abort' },
  { id: 'resilience-cache', label: 'Résilience & Cache' },
  { id: 'securite-pro', label: 'Sécurité & Pro' },
];

export const GuidedProjectsArena: React.FC<GuidedProjectsArenaProps> = ({
  completedStepIds,
  soundEnabled,
  onCompleteStep,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState(GUIDED_PROJECTS[0].id);
  const [categoryFilter, setCategoryFilter] = useState<'all' | GuidedProjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [leftTab, setLeftTab] = useState<'html' | 'js'>('html');
  const [stepJustSolved, setStepJustSolved] = useState(false);
  const [copied, setCopied] = useState(false);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GUIDED_PROJECTS.filter((proj) => {
      const matchesCat = categoryFilter === 'all' || proj.category === categoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        proj.title.toLowerCase().includes(q) ||
        proj.subtitle.toLowerCase().includes(q) ||
        proj.apiLabel.toLowerCase().includes(q) ||
        String(proj.number).padStart(2, '0').includes(q)
      );
    });
  }, [categoryFilter, searchQuery]);

  const completedProjectsCount = useMemo(() => {
    return GUIDED_PROJECTS.filter((proj) =>
      proj.steps.every((s) => completedStepIds.includes(s.puzzle.id))
    ).length;
  }, [completedStepIds]);

  const project =
    GUIDED_PROJECTS.find((p) => p.id === selectedProjectId) ?? GUIDED_PROJECTS[0];
  const currentStep = project.steps[stepIndex] ?? project.steps[0];
  const totalSteps = project.steps.length;

  const htmlLines = useMemo(
    () => project.htmlStructure.split('\n'),
    [project.htmlStructure]
  );

  const assembledJs = useMemo(() => {
    const blocks: string[] = [];
    for (const step of project.steps) {
      if (completedStepIds.includes(step.puzzle.id)) {
        const codeLines = step.puzzle.lines
          .map((l) => `${'  '.repeat(l.indent)}${l.tokens.join(' ')}`)
          .join('\n');
        blocks.push(`// ${step.title}\n${codeLines}`);
      }
    }
    return blocks.join('\n\n');
  }, [project.steps, completedStepIds]);

  const completedInProject = project.steps.filter((s) =>
    completedStepIds.includes(s.puzzle.id)
  ).length;
  const isProjectDone = completedInProject === totalSteps;

  const handleStepSuccess = () => {
    setStepJustSolved(true);
    const isFinal = stepIndex + 1 === totalSteps;
    if (isFinal) {
      playBellSound(soundEnabled);
    }
    onCompleteStep(currentStep.puzzle.id, currentStep.puzzle.xp);
  };

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setStepIndex(0);
    setStepJustSolved(false);
    setLeftTab('html');
  };

  const handleNextStep = () => {
    if (stepIndex + 1 < totalSteps) {
      setStepIndex((i) => i + 1);
      setStepJustSolved(false);
    } else {
      setLeftTab('js');
    }
  };

  const handleCopyJs = async () => {
    if (!assembledJs) return;
    try {
      await navigator.clipboard.writeText(assembledJs);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <section className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#B91C1C]">
            Analyse logique HTML → JavaScript complet · {GUIDED_PROJECTS.length} projets pro
          </p>
          <span className="text-xs font-mono text-zinc-500 tabular-nums">
            {completedProjectsCount} / {GUIDED_PROJECTS.length} projets complétés
          </span>
        </div>
        <h2 className="font-display-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] [text-wrap:balance]">
          Partez du HTML seul et reconstruisez tout le JavaScript étape par étape
        </h2>
        <p className="text-sm text-zinc-600 leading-relaxed max-w-3xl">
          Aucun indice JS affiché d’avance : lisez uniquement la structure HTML à gauche, suivez l’ordre logique d’analyse (Constantes DOM → State → Événements → Validation &amp; Abort → Fetch &amp; Résilience → Rendu sécurisé → Init) et assemblez les blocs dans le bon ordre.
        </p>
      </div>

      {/* Category Filter + Search + Scrollable 56-Project Grid */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const count =
                tab.id === 'all'
                  ? GUIDED_PROJECTS.length
                  : GUIDED_PROJECTS.filter((p) => p.category === tab.id).length;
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
              placeholder="Filtrer (Abort, Retry, ETag, JWT...)"
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5] text-xs text-[#141413] placeholder:text-zinc-400 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">
            Aucun projet ne correspond à votre filtre.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 max-h-[272px] overflow-y-auto pr-1">
            {filteredProjects.map((proj) => {
              const isCurrent = proj.id === project.id;
              const doneCount = proj.steps.filter((s) =>
                completedStepIds.includes(s.puzzle.id)
              ).length;
              const allDone = doneCount === proj.steps.length;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => handleSelectProject(proj.id)}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#141413] border-[#141413] text-white'
                      : allDone
                      ? 'bg-emerald-50/70 border-[#0F766E]/35 text-[#141413] hover:border-[#0F766E]'
                      : 'bg-[#F7F7F5] border-[#E4E4DF] text-[#141413] hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono opacity-80 tabular-nums">
                    <span>Projet {String(proj.number).padStart(2, '0')}</span>
                    <span className={allDone && !isCurrent ? 'text-[#0F766E] font-semibold' : ''}>
                      {doneCount}/{proj.steps.length}
                    </span>
                  </div>
                  <p className="font-semibold text-sm mt-1 truncate">{proj.title}</p>
                  <p className="text-[11px] opacity-75 mt-0.5 truncate">{proj.apiLabel}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2-Column Split Workbench: HTML Structure (Left) + Ordered JS Steps (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: HTML Only (plus growing Assembled JS viewer) */}
        <div className="lg:col-span-5 min-w-0 bg-[#141416] border border-zinc-800 rounded-xl overflow-hidden lg:sticky lg:top-20">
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
                <span>Structure HTML</span>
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
                <span>JS assemblé ({completedInProject}/{totalSteps})</span>
              </button>
            </div>

            {leftTab === 'js' && assembledJs && (
              <button
                type="button"
                onClick={handleCopyJs}
                className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
            )}
          </div>

          <div className="p-4 max-h-[560px] overflow-y-auto font-mono text-xs leading-6">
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
            ) : assembledJs ? (
              <pre className="text-emerald-200 whitespace-pre-wrap leading-relaxed">
                {assembledJs}
              </pre>
            ) : (
              <p className="text-zinc-400 py-8 text-center">
                Complétez l’étape 1 à droite pour voir votre fichier JavaScript se construire progressivement ici.
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Ordered Step Builder */}
        <div className="lg:col-span-7 min-w-0 bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-6 space-y-5">
          {/* Stepper Pills */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span>Ordre logique d’analyse</span>
              <span className="font-mono tabular-nums">
                Étape {stepIndex + 1} / {totalSteps}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {project.steps.map((s, idx) => {
                const isActive = idx === stepIndex;
                const isDone = completedStepIds.includes(s.puzzle.id);
                return (
                  <button
                    key={s.puzzle.id}
                    type="button"
                    onClick={() => {
                      setStepIndex(idx);
                      setStepJustSolved(false);
                    }}
                    title={s.title}
                    className={`min-w-[36px] h-9 px-2.5 rounded-lg font-mono text-xs font-semibold border transition-colors cursor-pointer tabular-nums ${
                      isActive
                        ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                        : isDone
                        ? 'bg-emerald-50 border-[#0F766E]/40 text-[#0F766E]'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:border-zinc-400'
                    }`}
                  >
                    {s.stepNumber}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Current Step Header + Analysis Note */}
          <div className="space-y-2 pt-2 border-t border-[#E4E4DF]">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-semibold text-[#B91C1C]">
                {currentStep.puzzle.concepts.join(' · ')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">+{currentStep.puzzle.xp} XP</span>
            </div>
            <h3 className="font-display-heading text-2xl sm:text-3xl font-bold text-[#141413]">
              {currentStep.title}
            </h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              {currentStep.analysisNote}
            </p>
          </div>

          {/* Code Puzzle for Current Step */}
          <CodePuzzleBoard
            key={currentStep.puzzle.id}
            challenge={currentStep.puzzle}
            soundEnabled={soundEnabled}
            onSuccess={handleStepSuccess}
            actionLabel="Valider cette étape"
          />

          {/* Step Completion & Next Step */}
          {(stepJustSolved || completedStepIds.includes(currentStep.puzzle.id)) && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                {isProjectDone && stepIndex + 1 === totalSteps ? (
                  <Trophy className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>
                  {isProjectDone && stepIndex + 1 === totalSteps
                    ? 'Projet JavaScript 100% reconstruit !'
                    : 'Étape validée · Coin du Coach'}
                </span>
              </div>
              <p className="text-sm text-zinc-800">{currentStep.puzzle.coachTip}</p>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {stepIndex + 1 < totalSteps
                      ? `Étape ${stepIndex + 2} →`
                      : 'Voir tout le JS assemblé'}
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
