import React, { useState } from 'react';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { BoxerProgress } from '../types/training';
import { getBoxerRank } from '../utils/storage';
import { TOTAL_CHALLENGES_COUNT, MINI_PROJECTS } from '../data/curriculum';

interface HeroCampProps {
  progress: BoxerProgress;
  nextRoundLabel: string;
  onStartNextRound: () => void;
  onOpenMiniProjects: () => void;
  onResetProgress: () => void;
}

export const HeroCamp: React.FC<HeroCampProps> = ({
  progress,
  nextRoundLabel,
  onStartNextRound,
  onOpenMiniProjects,
  onResetProgress,
}) => {
  const [imgError, setImgError] = useState(false);
  const rank = getBoxerRank(progress.xp);
  const completedCount = progress.completedChallengeIds.length;
  const completedProjects = progress.completedMiniProjectIds.length;
  const percent = Math.round((completedCount / TOTAL_CHALLENGES_COUNT) * 100);

  return (
    <section className="max-w-6xl mx-auto pt-8 pb-6 px-4 sm:px-6 space-y-6">
      {/* 2-Column Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Athletic Progression Brief */}
        <div className="lg:col-span-7 bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-zinc-500">
              Camp d’entraînement Fetch API · {rank.weightClass} · {rank.title}
            </p>
            <h1 className="font-display-heading text-4xl sm:text-5xl font-bold tracking-tight text-[#141413] leading-[1.03] [text-wrap:balance]">
              Préparez vos réflexes Fetch API avant d’entrer sur le ring
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-xl">
              Pas de saisie longue : cliquez sur les blocs dans le bon ordre pour reconstruire
              Debounce, AbortController, Retry Backoff, Event Loop, DOM et 5 vrais mini-projets API en un temps record.
            </p>
          </div>

          <div className="space-y-4">
            {/* Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-zinc-600">
                <span>Progression globale du camp</span>
                <span className="font-mono font-medium text-[#141413] tabular-nums">
                  {completedCount}/{TOTAL_CHALLENGES_COUNT} défis · {percent}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                <div
                  className="h-full bg-[#B91C1C] transition-all duration-300"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onStartNextRound}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{nextRoundLabel}</span>
              </button>
              <button
                type="button"
                onClick={onOpenMiniProjects}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-zinc-300 hover:border-[#141413] text-[#141413] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Projets HTML → JS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {progress.xp > 0 && (
                <button
                  type="button"
                  onClick={onResetProgress}
                  title="Réinitialiser votre progression"
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-xs text-zinc-500 hover:text-[#B91C1C] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Réinitialiser</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Boxing Ring Documentary Photo */}
        <div className="lg:col-span-5 relative rounded-xl overflow-hidden border border-[#E4E4DF] bg-zinc-900 min-h-[260px]">
          {!imgError ? (
            <img
              src="/src/assets/images/hero_boxing_ring_1796719420098.jpg"
              alt="Ring de boxe dans une salle d’entraînement"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent flex flex-col justify-end p-6 text-white">
            <p className="text-xs text-zinc-300">
              Prochain palier · {rank.nextXp ? `${rank.nextXp} XP` : 'Titre maximal'}
            </p>
            <p className="font-display-heading text-2xl font-bold tracking-tight mt-0.5">
              {rank.title}
            </p>
          </div>
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E4E4DF] rounded-xl px-5 py-4">
          <p className="text-xs text-zinc-500">Défis réussis</p>
          <p className="font-mono text-2xl font-semibold text-[#141413] mt-1 tabular-nums">
            {completedCount} <span className="text-sm font-normal text-zinc-400">/ {TOTAL_CHALLENGES_COUNT}</span>
          </p>
        </div>
        <div className="bg-white border border-[#E4E4DF] rounded-xl px-5 py-4">
          <p className="text-xs text-zinc-500">Combats Mini-Projets</p>
          <p className="font-mono text-2xl font-semibold text-[#141413] mt-1 tabular-nums">
            {completedProjects} <span className="text-sm font-normal text-zinc-400">/ {MINI_PROJECTS.length}</span>
          </p>
        </div>
        <div className="bg-white border border-[#E4E4DF] rounded-xl px-5 py-4">
          <p className="text-xs text-zinc-500">Expérience accumulée</p>
          <p className="font-mono text-2xl font-semibold text-[#141413] mt-1 tabular-nums">
            {progress.xp} <span className="text-sm font-normal text-zinc-400">XP</span>
          </p>
        </div>
        <div className="bg-white border border-[#E4E4DF] rounded-xl px-5 py-4">
          <p className="text-xs text-zinc-500">Meilleure série</p>
          <p className="font-mono text-2xl font-semibold text-[#141413] mt-1 tabular-nums">
            {progress.bestStreak} <span className="text-sm font-normal text-zinc-400">coups</span>
          </p>
        </div>
      </div>
    </section>
  );
};
