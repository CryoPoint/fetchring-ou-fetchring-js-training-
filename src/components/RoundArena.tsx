import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Flame, ShieldAlert, Trophy, Volume2, VolumeX } from 'lucide-react';
import { TrainingRound } from '../types/training';
import { CodePuzzleBoard } from './CodePuzzleBoard';
import { playBellSound, playHitSound, playMissSound } from '../utils/sound';

interface RoundArenaProps {
  round: TrainingRound;
  completedChallengeIds: string[];
  streak: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onCompleteChallenge: (challengeId: string, xp: number, isCorrectFirstTry: boolean) => void;
  onExit: () => void;
  onNextRound: (() => void) | null;
}

export const RoundArena: React.FC<RoundArenaProps> = ({
  round,
  completedChallengeIds,
  streak,
  soundEnabled,
  onToggleSound,
  onCompleteChallenge,
  onExit,
  onNextRound,
}) => {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [challengeSolved, setChallengeSolved] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizError, setQuizError] = useState(false);
  const [hadMistakeOnCurrent, setHadMistakeOnCurrent] = useState(false);
  const [roundFinished, setRoundFinished] = useState(false);

  const currentChallenge = round.challenges[challengeIndex];
  const totalChallenges = round.challenges.length;

  const handlePuzzleSuccess = () => {
    setChallengeSolved(true);
    onCompleteChallenge(currentChallenge.id, currentChallenge.xp, !hadMistakeOnCurrent);
  };

  const handleQuizChoice = (optIndex: number) => {
    if (challengeSolved || currentChallenge.type !== 'quiz') return;
    setSelectedQuizOption(optIndex);

    if (optIndex === currentChallenge.correctIndex) {
      playHitSound(soundEnabled);
      setQuizError(false);
      setChallengeSolved(true);
      onCompleteChallenge(currentChallenge.id, currentChallenge.xp, !hadMistakeOnCurrent);
    } else {
      playMissSound(soundEnabled);
      setQuizError(true);
      setHadMistakeOnCurrent(true);
    }
  };

  const handleNextChallenge = () => {
    if (challengeIndex + 1 < totalChallenges) {
      setChallengeIndex((i) => i + 1);
      setChallengeSolved(false);
      setSelectedQuizOption(null);
      setQuizError(false);
      setHadMistakeOnCurrent(false);
    } else {
      playBellSound(soundEnabled);
      setRoundFinished(true);
    }
  };

  const handleReplayRound = () => {
    setChallengeIndex(0);
    setChallengeSolved(false);
    setSelectedQuizOption(null);
    setQuizError(false);
    setHadMistakeOnCurrent(false);
    setRoundFinished(false);
  };

  if (roundFinished) {
    return (
      <section className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
        <div className="bg-white border border-[#E4E4DF] rounded-xl p-8 text-center space-y-6">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0F766E]">
            <Trophy className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#0F766E]">
              Round {String(round.number).padStart(2, '0')} terminé · {round.phase}
            </p>
            <h2 className="font-display-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#141413]">
              {round.title}
            </h2>
            <p className="text-sm text-zinc-600 max-w-md mx-auto">
              Tous les enchaînements de ce round sont validés. Vos réflexes sur cette séquence sont prêts pour le combat réel.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onExit}
              className="px-5 py-2.5 rounded-lg border border-zinc-300 text-sm font-medium text-[#141413] hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Retour au programme
            </button>
            <button
              type="button"
              onClick={handleReplayRound}
              className="px-5 py-2.5 rounded-lg border border-zinc-300 text-sm font-medium text-[#141413] hover:bg-zinc-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Rejouer ce round
            </button>
            {onNextRound && (
              <button
                type="button"
                onClick={onNextRound}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Round suivant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl mx-auto py-6 px-4 sm:px-6 space-y-6">
      {/* Arena Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E4E4DF]">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 hover:text-[#141413] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Programme</span>
        </button>

        <div className="flex items-center gap-4 text-xs font-medium text-zinc-600 tabular-nums">
          <span>
            Round {String(round.number).padStart(2, '0')} · {round.title}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-[#141413]">
            Défi {challengeIndex + 1}/{totalChallenges}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[#B45309] font-mono">
            <Flame className="w-3.5 h-3.5" />
            {streak}
          </span>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Couper le son' : 'Activer le son'}
            className="p-1.5 rounded-md border border-zinc-200 hover:bg-zinc-100 text-zinc-700 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Step Progress Bar */}
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${totalChallenges}, minmax(0, 1fr))` }}>
        {round.challenges.map((c, idx) => {
          const isCurrent = idx === challengeIndex;
          const isDone = completedChallengeIds.includes(c.id) || (isCurrent && challengeSolved);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setChallengeIndex(idx);
                setChallengeSolved(false);
                setSelectedQuizOption(null);
                setQuizError(false);
                setHadMistakeOnCurrent(false);
              }}
              aria-label={`Aller au défi ${idx + 1}`}
              className={`h-2 rounded-full transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-[#B91C1C]'
                  : isDone
                  ? 'bg-[#0F766E]'
                  : 'bg-zinc-200 hover:bg-zinc-300'
              }`}
            />
          );
        })}
      </div>

      {/* Active Challenge Card */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span className="font-semibold text-[#B91C1C]">
              {currentChallenge.type === 'puzzle' ? 'Combo Assemblage' : 'Esquive Tactique'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentChallenge.concepts.join(' · ')}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">+{currentChallenge.xp} XP</span>
          </div>
          <h2 className="font-display-heading text-2xl sm:text-3xl font-bold text-[#141413] tracking-tight">
            {currentChallenge.title}
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
            {currentChallenge.instruction}
          </p>
        </div>

        {/* Puzzle Mode */}
        {currentChallenge.type === 'puzzle' && (
          <CodePuzzleBoard
            key={currentChallenge.id}
            challenge={currentChallenge}
            soundEnabled={soundEnabled}
            onSuccess={handlePuzzleSuccess}
          />
        )}

        {/* Quiz Mode */}
        {currentChallenge.type === 'quiz' && (
          <div className="space-y-5">
            {currentChallenge.codeSnippet && (
              <pre className="p-4 rounded-xl bg-[#141416] text-zinc-100 font-mono text-xs sm:text-sm overflow-x-auto leading-relaxed border border-zinc-800">
                <code>{currentChallenge.codeSnippet}</code>
              </pre>
            )}

            <div className="grid grid-cols-1 gap-2.5">
              {currentChallenge.options.map((option, idx) => {
                const isSelected = selectedQuizOption === idx;
                const isCorrect = idx === currentChallenge.correctIndex;
                let btnStyle =
                  'bg-white border-zinc-300 text-[#141413] hover:border-[#141413] hover:bg-zinc-50';

                if (challengeSolved && isCorrect) {
                  btnStyle = 'bg-emerald-50 border-[#0F766E] text-[#065F46] font-medium';
                } else if (isSelected && quizError && !isCorrect) {
                  btnStyle = 'bg-red-50 border-[#B91C1C] text-[#991B1B]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={challengeSolved}
                    onClick={() => handleQuizChoice(idx)}
                    className={`w-full text-left min-h-[48px] px-4 py-3 rounded-lg border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer ${btnStyle}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-xs text-zinc-400 w-5 shrink-0 tabular-nums">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{option}</span>
                    </span>
                    {challengeSolved && isCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                    )}
                    {isSelected && quizError && !isCorrect && (
                      <ShieldAlert className="w-4 h-4 text-[#B91C1C] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {quizError && !challengeSolved && (
              <p className="text-sm text-[#B91C1C]">
                Esquive ratée — essayez une autre réponse pour contre-attaquer.
              </p>
            )}
          </div>
        )}

        {/* Coach Tip & Next Action on Success */}
        {challengeSolved && (
          <div className="pt-4 border-t border-[#E4E4DF] space-y-4">
            <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Coup validé · Coin du Coach</span>
              </div>
              <p className="text-sm text-zinc-800 leading-relaxed">
                {currentChallenge.coachTip}
              </p>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextChallenge}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#141413] hover:bg-zinc-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {challengeIndex + 1 < totalChallenges
                    ? 'Défi suivant'
                    : 'Terminer le round'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
