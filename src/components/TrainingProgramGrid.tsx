import React, { useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { TRAINING_ROUNDS } from '../data/curriculum';
import { CampDivision, TrainingRound } from '../types/training';

interface TrainingProgramGridProps {
  completedChallengeIds: string[];
  onSelectRound: (round: TrainingRound) => void;
  onOpenMiniProjects: () => void;
}

type DivisionFilter = 'all' | CampDivision;

const DIVISION_TABS: { id: DivisionFilter; label: string }[] = [
  { id: 'all', label: 'Tous les rounds (13)' },
  { id: 'fondations', label: 'Fondations JS & Async' },
  { id: 'reseau', label: 'Fetch, Erreurs & Abort' },
  { id: 'optimisation', label: 'Optimisation & DOM' },
  { id: 'championnat', label: 'Architecture, Sécurité & Pro' },
];

export const TrainingProgramGrid: React.FC<TrainingProgramGridProps> = ({
  completedChallengeIds,
  onSelectRound,
  onOpenMiniProjects,
}) => {
  const [filter, setFilter] = useState<DivisionFilter>('all');
  const [mittsError, setMittsError] = useState(false);

  const visibleRounds =
    filter === 'all'
      ? TRAINING_ROUNDS
      : TRAINING_ROUNDS.filter((r) => r.division === filter);

  return (
    <section className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Section Header + Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-[#E4E4DF]">
        <div className="space-y-1">
          <p className="text-xs font-medium text-zinc-500">
            Programme complet · 13 Rounds progressifs
          </p>
          <h2 className="font-display-heading text-3xl font-bold tracking-tight text-[#141413]">
            Séances au sac et pattes d’ours
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-zinc-200/70 rounded-lg">
          {DIVISION_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-zinc-600 hover:text-[#141413]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rounds Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleRounds.map((round) => {
          const total = round.challenges.length;
          const doneCount = round.challenges.filter((c) =>
            completedChallengeIds.includes(c.id)
          ).length;
          const isRoundDone = doneCount === total && total > 0;

          return (
            <article
              key={round.id}
              className="bg-white border border-[#E4E4DF] rounded-xl p-6 flex flex-col justify-between gap-5 hover:border-zinc-400 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span className="font-mono font-medium text-[#141413] tabular-nums">
                    Round {String(round.number).padStart(2, '0')} · {round.phase}
                  </span>
                  {isRoundDone ? (
                    <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Validé
                    </span>
                  ) : (
                    <span className="font-mono tabular-nums">
                      {doneCount}/{total} défis
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display-heading text-2xl font-bold text-[#141413] leading-tight">
                    {round.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {round.subtitle}
                  </p>
                </div>

                <p className="text-xs text-zinc-500 leading-relaxed">
                  {round.conceptsCovered.slice(0, 4).join(' · ')}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#E4E4DF]/70">
                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isRoundDone ? 'bg-[#0F766E]' : 'bg-[#B91C1C]'
                    }`}
                    style={{ width: `${Math.round((doneCount / total) * 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs text-zinc-500 tabular-nums">
                    ~{round.estimatedMinutes} min
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectRound(round)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      isRoundDone
                        ? 'border border-zinc-300 text-[#141413] hover:bg-zinc-50'
                        : 'bg-[#141413] text-white hover:bg-zinc-800'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>
                      {doneCount === 0
                        ? 'Démarrer'
                        : isRoundDone
                        ? 'Rejouer'
                        : 'Continuer'}
                    </span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sparring / Mini-Projects Callout Band */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-5 min-h-[200px] bg-zinc-900">
          {!mittsError ? (
            <img
              src="/src/assets/images/coach_mitts_training_1796719420492.jpg"
              alt="Pattes d’ours et bandages de boxe"
              referrerPolicy="no-referrer"
              onError={() => setMittsError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-zinc-800" />
          )}
        </div>
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <p className="text-xs font-medium text-[#B91C1C]">
            Passage sur le Ring · Application concrète
          </p>
          <h3 className="font-display-heading text-3xl font-bold text-[#141413] [text-wrap:balance]">
            Enchaînez avec les 6 Mini-Projets en direct
          </h3>
          <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
            Todo Manager complet (DOM + Debounce), JSONPlaceholder, DummyJSON, ReqRes, REST Countries et Open-Meteo : assemblez chaque section ciblée dans le code complet et testez le rendu réel.
          </p>
          <div>
            <button
              type="button"
              onClick={onOpenMiniProjects}
              className="px-5 py-2.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Ouvrir les Mini-Projets
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
