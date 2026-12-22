import React, { useState } from 'react';
import { CheckCircle2, Code2, Play } from 'lucide-react';
import { MINI_PROJECTS } from '../data/curriculum';
import { MiniProjectApiId } from '../types/training';
import { CodePuzzleBoard } from './CodePuzzleBoard';
import { LiveApiLab } from './LiveApiLab';
import { playBellSound } from '../utils/sound';

interface MiniProjectsRingProps {
  completedMiniProjectIds: string[];
  soundEnabled: boolean;
  onCompleteMiniProject: (id: string, xp: number) => void;
}

export const MiniProjectsRing: React.FC<MiniProjectsRingProps> = ({
  completedMiniProjectIds,
  soundEnabled,
  onCompleteMiniProject,
}) => {
  const [selectedId, setSelectedId] = useState<MiniProjectApiId>('todomanager');
  const [activeTab, setActiveTab] = useState<'puzzle' | 'live'>('puzzle');
  const [beltImgError, setBeltImgError] = useState(false);

  const activeProject =
    MINI_PROJECTS.find((p) => p.id === selectedId) ?? MINI_PROJECTS[0];
  const isCompleted = completedMiniProjectIds.includes(activeProject.id);

  const handlePuzzleComplete = () => {
    playBellSound(soundEnabled);
    onCompleteMiniProject(activeProject.id, activeProject.xp);
  };

  return (
    <section className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Header Split with Championship Belt Photo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8 flex flex-col justify-center space-y-3">
          <p className="text-xs font-medium text-[#B91C1C]">
            Combats de Championnat · Projet DOM complet + 5 API réelles
          </p>
          <h2 className="font-display-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] [text-wrap:balance]">
            Mini-Projets sur le Ring : assemblez la fonction, puis exécutez en direct
          </h2>
          <p className="text-sm text-zinc-600 leading-relaxed max-w-2xl">
            Chaque combat affiche le contexte complet du programme, vous fait assembler la section ciblée par clics (.map, .filter, Debounce, AbortController, Retry) puis exécute le rendu en direct.
          </p>
        </div>

        <div className="lg:col-span-4 relative rounded-xl overflow-hidden border border-[#E4E4DF] bg-zinc-900 min-h-[180px]">
          {!beltImgError ? (
            <img
              src="/src/assets/images/championship_belt_emblem_1796719420425.jpg"
              alt="Ceinture de championnat FetchRing"
              referrerPolicy="no-referrer"
              onError={() => setBeltImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-zinc-800" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex flex-col justify-end p-5 text-white">
            <p className="text-xs text-zinc-300 font-mono tabular-nums">
              {completedMiniProjectIds.length} / {MINI_PROJECTS.length} ceintures remportées
            </p>
          </div>
        </div>
      </div>

      {/* 6 Mini-Project Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {MINI_PROJECTS.map((proj) => {
          const isCurrent = proj.id === activeProject.id;
          const done = completedMiniProjectIds.includes(proj.id);
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => {
                setSelectedId(proj.id);
                setActiveTab('puzzle');
              }}
              className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-[#141413] border-[#141413] text-white'
                  : 'bg-white border-[#E4E4DF] text-[#141413] hover:border-zinc-400'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono opacity-75">
                <span>Combat 0{proj.matchNumber}</span>
                {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
              </div>
              <p className="font-semibold text-sm mt-1 truncate">{proj.apiName}</p>
            </button>
          );
        })}
      </div>

      {/* Active Mini-Project Workspace */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-8 space-y-6 min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E4E4DF]">
          <div className="space-y-1.5 max-w-2xl min-w-0 w-full sm:flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-semibold text-[#B91C1C]">{activeProject.apiName}</span>
              <span aria-hidden="true">·</span>
              <span>{activeProject.skillsApplied.join(' · ')}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">+{activeProject.xp} XP</span>
            </div>
            <h3 className="font-display-heading text-2xl sm:text-3xl font-bold text-[#141413]">
              {activeProject.title}
            </h3>
            <p className="text-sm text-zinc-600">{activeProject.subtitle}</p>
            <p className="font-mono text-xs text-zinc-400 truncate">
              {activeProject.endpointPreview}
            </p>
          </div>

          {/* Mode Segmented Toggle */}
          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('puzzle')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'puzzle'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>1. Assembler</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('live')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'live'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              <span>2. Exécuter Live</span>
            </button>
          </div>
        </div>

        {activeTab === 'puzzle' ? (
          <div className="space-y-5">
            <CodePuzzleBoard
              key={activeProject.id}
              challenge={activeProject.puzzle}
              soundEnabled={soundEnabled}
              onSuccess={handlePuzzleComplete}
              actionLabel="Valider la fonction Fetch"
            />
            {isCompleted && (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-emerald-900">
                  <span className="font-semibold">Fonction validée !</span>{' '}
                  {activeProject.puzzle.coachTip}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('live')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F766E] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Tester en direct sur le Ring</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <LiveApiLab apiId={activeProject.id} />
        )}
      </div>
    </section>
  );
};
