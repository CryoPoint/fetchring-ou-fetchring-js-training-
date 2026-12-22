import { useEffect, useMemo, useState } from 'react';
import { TRAINING_ROUNDS } from './data/curriculum';
import { BoxerProgress, TrainingRound } from './types/training';
import { loadProgress, resetProgress, saveProgress } from './utils/storage';
import { AppSection, TopBar } from './components/TopBar';
import { HeroCamp } from './components/HeroCamp';
import { TrainingProgramGrid } from './components/TrainingProgramGrid';
import { RoundArena } from './components/RoundArena';
import { MiniProjectsRing } from './components/MiniProjectsRing';
import { CoachGlossary } from './components/CoachGlossary';
import { GuidedProjectsArena } from './components/GuidedProjectsArena';
import { DebugArena } from './components/DebugArena';
import { FullProjectFreeArena } from './components/FullProjectFreeArena';

export default function App() {
  const [progress, setProgress] = useState<BoxerProgress>(() => loadProgress());
  const [activeSection, setActiveSection] = useState<AppSection>('camp');
  const [activeRound, setActiveRound] = useState<TrainingRound | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const nextRecommendedRound = useMemo(() => {
    const unfinished = TRAINING_ROUNDS.find((r) =>
      r.challenges.some((c) => !progress.completedChallengeIds.includes(c.id))
    );
    return unfinished ?? TRAINING_ROUNDS[0];
  }, [progress.completedChallengeIds]);

  const nextRoundLabel = useMemo(() => {
    const hasStarted = progress.completedChallengeIds.length > 0;
    if (!hasStarted) return 'Démarrer le Round 01';
    return `Reprendre : Round ${String(nextRecommendedRound.number).padStart(2, '0')}`;
  }, [progress.completedChallengeIds.length, nextRecommendedRound.number]);

  const handleSelectRound = (round: TrainingRound) => {
    setActiveRound(round);
    setProgress((prev) => ({ ...prev, lastPlayedRoundId: round.id }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartNextRound = () => {
    setActiveSection('camp');
    handleSelectRound(nextRecommendedRound);
  };

  const handleNavigate = (section: AppSection) => {
    setActiveRound(null);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteChallenge = (
    challengeId: string,
    xp: number,
    isCorrectFirstTry: boolean
  ) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedChallengeIds.includes(challengeId);
      const nextCompleted = alreadyDone
        ? prev.completedChallengeIds
        : [...prev.completedChallengeIds, challengeId];
      const nextStreak = isCorrectFirstTry ? prev.streak + 1 : 1;
      const nextBest = Math.max(prev.bestStreak, nextStreak);
      const addedXp = alreadyDone ? 5 : xp;

      return {
        ...prev,
        completedChallengeIds: nextCompleted,
        xp: prev.xp + addedXp,
        streak: nextStreak,
        bestStreak: nextBest,
      };
    });
  };

  const handleCompleteMiniProject = (projectId: string, xp: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedMiniProjectIds.includes(projectId);
      const nextProjects = alreadyDone
        ? prev.completedMiniProjectIds
        : [...prev.completedMiniProjectIds, projectId];
      return {
        ...prev,
        completedMiniProjectIds: nextProjects,
        xp: prev.xp + (alreadyDone ? 10 : xp),
        streak: prev.streak + 1,
        bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
      };
    });
  };

  const handleCompleteGuidedStep = (stepPuzzleId: string, xp: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedGuidedStepIds.includes(stepPuzzleId);
      const nextSteps = alreadyDone
        ? prev.completedGuidedStepIds
        : [...prev.completedGuidedStepIds, stepPuzzleId];
      return {
        ...prev,
        completedGuidedStepIds: nextSteps,
        xp: prev.xp + (alreadyDone ? 5 : xp),
        streak: prev.streak + 1,
        bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
      };
    });
  };

  const handleCompleteDebug = (debugId: string, xp: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedDebugIds.includes(debugId);
      const nextDebugIds = alreadyDone
        ? prev.completedDebugIds
        : [...prev.completedDebugIds, debugId];
      return {
        ...prev,
        completedDebugIds: nextDebugIds,
        xp: prev.xp + (alreadyDone ? 5 : xp),
        streak: prev.streak + 1,
        bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
      };
    });
  };

  const handleCompleteFullFree = (projectId: string, xp: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedFullFreeIds.includes(projectId);
      const nextIds = alreadyDone
        ? prev.completedFullFreeIds
        : [...prev.completedFullFreeIds, projectId];
      return {
        ...prev,
        completedFullFreeIds: nextIds,
        xp: prev.xp + (alreadyDone ? 10 : xp),
        streak: prev.streak + 1,
        bestStreak: Math.max(prev.bestStreak, prev.streak + 1),
      };
    });
  };

  const handleToggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleResetProgress = () => {
    setProgress(resetProgress());
  };

  const nextRoundAfterActive = useMemo(() => {
    if (!activeRound) return null;
    const idx = TRAINING_ROUNDS.findIndex((r) => r.id === activeRound.id);
    if (idx === -1 || idx + 1 >= TRAINING_ROUNDS.length) return null;
    return TRAINING_ROUNDS[idx + 1];
  }, [activeRound]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141413]">
      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onStartNextRound={handleStartNextRound}
      />

      <main className="flex-1">
        {activeRound ? (
          <RoundArena
            key={activeRound.id}
            round={activeRound}
            completedChallengeIds={progress.completedChallengeIds}
            streak={progress.streak}
            soundEnabled={progress.soundEnabled}
            onToggleSound={handleToggleSound}
            onCompleteChallenge={handleCompleteChallenge}
            onExit={() => setActiveRound(null)}
            onNextRound={
              nextRoundAfterActive
                ? () => handleSelectRound(nextRoundAfterActive)
                : null
            }
          />
        ) : activeSection === 'camp' ? (
          <>
            <HeroCamp
              progress={progress}
              nextRoundLabel={nextRoundLabel}
              onStartNextRound={handleStartNextRound}
              onOpenMiniProjects={() => handleNavigate('guided')}
              onResetProgress={handleResetProgress}
            />
            <TrainingProgramGrid
              completedChallengeIds={progress.completedChallengeIds}
              onSelectRound={handleSelectRound}
              onOpenMiniProjects={() => handleNavigate('miniprojects')}
            />
          </>
        ) : activeSection === 'guided' ? (
          <GuidedProjectsArena
            completedStepIds={progress.completedGuidedStepIds}
            soundEnabled={progress.soundEnabled}
            onCompleteStep={handleCompleteGuidedStep}
          />
        ) : activeSection === 'fullfree' ? (
          <FullProjectFreeArena
            completedProjectIds={progress.completedFullFreeIds}
            soundEnabled={progress.soundEnabled}
            onCompleteProject={handleCompleteFullFree}
          />
        ) : activeSection === 'debug' ? (
          <DebugArena
            completedDebugIds={progress.completedDebugIds}
            soundEnabled={progress.soundEnabled}
            onCompleteDebug={handleCompleteDebug}
          />
        ) : activeSection === 'miniprojects' ? (
          <MiniProjectsRing
            completedMiniProjectIds={progress.completedMiniProjectIds}
            soundEnabled={progress.soundEnabled}
            onCompleteMiniProject={handleCompleteMiniProject}
          />
        ) : (
          <CoachGlossary />
        )}
      </main>

      <footer className="border-t border-[#E4E4DF] bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500">
          <span>FetchRing · Camp d’entraînement interactif Fetch API</span>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => handleNavigate('camp')}
              className="hover:text-[#141413] cursor-pointer"
            >
              13 Rounds
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('guided')}
              className="hover:text-[#141413] cursor-pointer"
            >
              56 Projets HTML→JS
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('fullfree')}
              className="hover:text-[#141413] cursor-pointer"
            >
              32 Projets Complets
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('debug')}
              className="hover:text-[#141413] cursor-pointer"
            >
              32 Diagnostics
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('miniprojects')}
              className="hover:text-[#141413] cursor-pointer"
            >
              6 Mini-Projets
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('glossary')}
              className="hover:text-[#141413] cursor-pointer"
            >
              Exemples Complets
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
