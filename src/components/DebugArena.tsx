import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  CheckCircle2,
  MousePointerClick,
  RotateCcw,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { DEBUG_CHALLENGES } from '../data/curriculum';
import { playBellSound, playHitSound, playMissSound, playTapSound } from '../utils/sound';

interface DebugArenaProps {
  completedDebugIds: string[];
  soundEnabled: boolean;
  onCompleteDebug: (debugId: string, xp: number) => void;
}

type DiagnosticPhase = 1 | 2 | 3 | 'solved';

export const DebugArena: React.FC<DebugArenaProps> = ({
  completedDebugIds,
  soundEnabled,
  onCompleteDebug,
}) => {
  const [selectedId, setSelectedId] = useState(DEBUG_CHALLENGES[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [phase, setPhase] = useState<DiagnosticPhase>(1);
  const [wrongSymptomIndices, setWrongSymptomIndices] = useState<number[]>([]);
  const [wrongLineIndices, setWrongLineIndices] = useState<number[]>([]);
  const [wrongFixIndices, setWrongFixIndices] = useState<number[]>([]);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const filteredChallenges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DEBUG_CHALLENGES;
    return DEBUG_CHALLENGES.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.context.toLowerCase().includes(q) ||
        String(c.number).padStart(2, '0').includes(q)
    );
  }, [searchQuery]);

  const selectedIndex = Math.max(
    0,
    DEBUG_CHALLENGES.findIndex((c) => c.id === selectedId)
  );
  const challenge = DEBUG_CHALLENGES[selectedIndex] ?? DEBUG_CHALLENGES[0];
  const totalChallenges = DEBUG_CHALLENGES.length;
  const isAlreadyCompleted = completedDebugIds.includes(challenge.id);

  const solvedCount = useMemo(
    () => DEBUG_CHALLENGES.filter((c) => completedDebugIds.includes(c.id)).length,
    [completedDebugIds]
  );

  const resetChallengeState = () => {
    setPhase(1);
    setWrongSymptomIndices([]);
    setWrongLineIndices([]);
    setWrongFixIndices([]);
    setFeedbackError(null);
  };

  const handleSelectChallenge = (id: string) => {
    setSelectedId(id);
    resetChallengeState();
  };

  const handleSelectSymptom = (optIdx: number) => {
    if (phase !== 1) return;
    if (optIdx === challenge.correctSymptomIndex) {
      playTapSound(soundEnabled);
      setFeedbackError(null);
      setPhase(2);
    } else {
      playMissSound(soundEnabled);
      setWrongSymptomIndices((prev) => (prev.includes(optIdx) ? prev : [...prev, optIdx]));
      setFeedbackError(
        'Ce n’est pas le comportement produit par ce code. Relisez attentivement chaque ligne.'
      );
    }
  };

  const handleSelectLine = (lineIdx: number) => {
    if (phase !== 2) return;
    if (lineIdx === challenge.buggyLineIndex) {
      playTapSound(soundEnabled);
      setFeedbackError(null);
      setPhase(3);
    } else {
      playMissSound(soundEnabled);
      setWrongLineIndices((prev) => (prev.includes(lineIdx) ? prev : [...prev, lineIdx]));
      setFeedbackError(
        `La ligne ${String(lineIdx + 1).padStart(2, '0')} n’est pas la cause du bug. Cherchez la ligne défectueuse ou manquante.`
      );
    }
  };

  const handleSelectFix = (fixIdx: number) => {
    if (phase !== 3) return;
    if (fixIdx === challenge.correctFixIndex) {
      setFeedbackError(null);
      setPhase('solved');
      if (selectedIndex + 1 === totalChallenges) {
        playBellSound(soundEnabled);
      } else {
        playHitSound(soundEnabled);
      }
      onCompleteDebug(challenge.id, challenge.xp);
    } else {
      playMissSound(soundEnabled);
      setWrongFixIndices((prev) => (prev.includes(fixIdx) ? prev : [...prev, fixIdx]));
      setFeedbackError(
        'Ce correctif ne résout pas le problème (ou introduit un autre effet de bord).'
      );
    }
  };

  const handleNextChallenge = () => {
    const nextIdx = (selectedIndex + 1) % totalChallenges;
    handleSelectChallenge(DEBUG_CHALLENGES[nextIdx].id);
  };

  return (
    <section className="max-w-6xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium text-[#B91C1C]">
            Arène Diagnostic &amp; Correctif · Analyse de code buggé
          </p>
          <span className="text-xs font-mono text-zinc-500 tabular-nums">
            {solvedCount} / {totalChallenges} bugs corrigés
          </span>
        </div>
        <h2 className="font-display-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#141413] [text-wrap:balance]">
          Identifiez l’erreur retournée, pointez la ligne coupable et appliquez le patch
        </h2>
        <p className="text-sm text-zinc-600 leading-relaxed max-w-3xl">
          Protocole pro en 3 étapes sans saisie clavier : 1) sélectionnez l’erreur exacte produite par le snippet (ex. Debounce, AbortController, 404, 304…), 2) cliquez sur la ligne fautive dans l’éditeur, 3) choisissez le correctif qui répare le code en direct.
        </p>
      </div>

      {/* Challenge Stepper Grid */}
      <div className="bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span>Choisir un cas clinique à diagnostiquer</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Cas {String(challenge.number).padStart(2, '0')} / {totalChallenges}
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer (JWT, Pagination, CORS, Clone...)"
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[#E4E4DF] bg-[#F7F7F5] text-xs text-[#141413] placeholder:text-zinc-400 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>
        {filteredChallenges.length === 0 ? (
          <p className="text-xs text-zinc-500 py-4 text-center">
            Aucun cas ne correspond à votre recherche.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 max-h-[220px] overflow-y-auto pr-1">
            {filteredChallenges.map((item) => {
              const isActive = item.id === challenge.id;
              const isDone = completedDebugIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectChallenge(item.id)}
                  title={item.title}
                  className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#141413] border-[#141413] text-white'
                      : isDone
                      ? 'bg-emerald-50 border-[#0F766E]/35 text-[#141413] hover:border-[#0F766E]'
                      : 'bg-[#F7F7F5] border-[#E4E4DF] text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span>#{String(item.number).padStart(2, '0')}</span>
                    {isDone && (
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-[#0F766E]'}`}
                      />
                    )}
                  </div>
                  <p className="text-[11px] font-medium truncate mt-0.5">{item.title}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Diagnostic Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Code Viewer / Interactive Line Picker */}
        <div className="lg:col-span-6 min-w-0 bg-[#141416] border border-zinc-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-zinc-800">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
              <Bug className="w-4 h-4 text-[#B91C1C]" />
              <span>Code sous observation</span>
            </div>
            <span className="text-[11px] font-mono text-zinc-400">
              {phase === 2
                ? 'Cliquez sur la ligne erronée'
                : phase === 3
                ? `Ligne ${String(challenge.buggyLineIndex + 1).padStart(2, '0')} isolée`
                : phase === 'solved'
                ? 'Patch appliqué'
                : 'Lecture seule · Étape 1'}
            </span>
          </div>

          <div className="p-4 space-y-1 font-mono text-xs leading-6 overflow-x-auto">
            {challenge.codeLines.map((rawLine, idx) => {
              const isBuggyTarget = idx === challenge.buggyLineIndex;
              const isWrongClicked = wrongLineIndices.includes(idx);
              const displayLine =
                phase === 'solved' && isBuggyTarget
                  ? challenge.fixOptions[challenge.correctFixIndex]
                  : rawLine;

              let rowClass = 'text-zinc-200 border-transparent';
              if (phase === 'solved' && isBuggyTarget) {
                rowClass = 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200';
              } else if ((phase === 3) && isBuggyTarget) {
                rowClass = 'bg-amber-950/60 border-amber-500/60 text-amber-200';
              } else if (phase === 2 && isWrongClicked) {
                rowClass = 'bg-red-950/50 border-red-500/50 text-red-200';
              } else if (phase === 2) {
                rowClass =
                  'text-zinc-200 border-transparent hover:bg-zinc-800/80 hover:border-zinc-700';
              }

              if (phase === 2) {
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectLine(idx)}
                    className={`w-full flex items-start gap-3 px-2.5 py-1 rounded border text-left transition-colors cursor-pointer ${rowClass}`}
                  >
                    <span className="w-6 shrink-0 text-right text-[11px] text-zinc-500 select-none tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="whitespace-pre">{displayLine}</span>
                  </button>
                );
              }

              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 px-2.5 py-1 rounded border ${rowClass}`}
                >
                  <span className="w-6 shrink-0 text-right text-[11px] text-zinc-500 select-none tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-pre">{displayLine}</span>
                </div>
              );
            })}
          </div>

          <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/50 text-xs text-zinc-400">
            {challenge.context}
          </div>
        </div>

        {/* Right: 3-Stage Decision Panel */}
        <div className="lg:col-span-6 min-w-0 bg-white border border-[#E4E4DF] rounded-xl p-4 sm:p-6 space-y-5">
          {/* Top Metadata & 3-Step Progress */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#B91C1C]">
                {challenge.category} · +{challenge.xp} XP
              </span>
              {isAlreadyCompleted && (
                <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Déjà validé
                </span>
              )}
            </div>
            <h3 className="font-display-heading text-2xl sm:text-3xl font-bold text-[#141413]">
              {challenge.title}
            </h3>

            {/* 3-Step Horizontal Indicator */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-medium">
              <div
                className={`px-3 py-2 rounded-lg border ${
                  phase === 1
                    ? 'bg-[#141413] border-[#141413] text-white'
                    : 'bg-emerald-50 border-[#0F766E]/35 text-[#0F766E]'
                }`}
              >
                1. Retour en erreur
              </div>
              <div
                className={`px-3 py-2 rounded-lg border ${
                  phase === 2
                    ? 'bg-[#141413] border-[#141413] text-white'
                    : phase === 3 || phase === 'solved'
                    ? 'bg-emerald-50 border-[#0F766E]/35 text-[#0F766E]'
                    : 'bg-[#F7F7F5] border-[#E4E4DF] text-zinc-400'
                }`}
              >
                2. Ligne coupable
              </div>
              <div
                className={`px-3 py-2 rounded-lg border ${
                  phase === 3
                    ? 'bg-[#141413] border-[#141413] text-white'
                    : phase === 'solved'
                    ? 'bg-emerald-50 border-[#0F766E]/35 text-[#0F766E]'
                    : 'bg-[#F7F7F5] border-[#E4E4DF] text-zinc-400'
                }`}
              >
                3. Correctif
              </div>
            </div>
          </div>

          {/* Feedback banner on wrong click */}
          {feedbackError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-[#B91C1C]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{feedbackError}</span>
            </div>
          )}

          {/* Stage 1: Predict the Symptom / Error Return */}
          {phase === 1 && (
            <div className="space-y-3 pt-2 border-t border-[#E4E4DF]">
              <p className="text-sm font-semibold text-[#141413]">
                {challenge.symptomQuestion}
              </p>
              <div className="space-y-2">
                {challenge.symptomOptions.map((opt, idx) => {
                  const isWrong = wrongSymptomIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectSymptom(idx)}
                      className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors cursor-pointer ${
                        isWrong
                          ? 'bg-red-50 border-red-300 text-red-900'
                          : 'bg-[#F7F7F5] border-[#E4E4DF] text-[#141413] hover:border-zinc-400 hover:bg-white'
                      }`}
                    >
                      <span className="font-mono text-xs text-zinc-400 mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stage 2: Click the Buggy Line in the Code Panel */}
          {phase === 2 && (
            <div className="space-y-4 pt-2 border-t border-[#E4E4DF]">
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-[#0F766E]">
                Symptôme confirmé :{' '}
                <span className="font-semibold">
                  {challenge.symptomOptions[challenge.correctSymptomIndex]}
                </span>
              </div>
              <div className="p-5 rounded-lg bg-[#F7F7F5] border border-[#E4E4DF] flex items-start gap-3">
                <MousePointerClick className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-[#141413]">
                    Pointez la ligne défectueuse dans l’éditeur à gauche
                  </p>
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    Cliquez directement sur la ligne numérotée du bloc noir qui provoque ou laisse passer ce bug.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Stage 3: Pick the Exact Patch */}
          {phase === 3 && (
            <div className="space-y-3 pt-2 border-t border-[#E4E4DF]">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                <Wrench className="w-4 h-4" />
                <span>
                  Ligne {String(challenge.buggyLineIndex + 1).padStart(2, '0')} isolée · Choisissez le remplacement exact :
                </span>
              </div>
              <div className="space-y-2">
                {challenge.fixOptions.map((fixCode, idx) => {
                  const isWrong = wrongFixIndices.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectFix(idx)}
                      className={`w-full text-left p-3.5 rounded-lg border font-mono text-xs transition-colors cursor-pointer overflow-x-auto ${
                        isWrong
                          ? 'bg-red-50 border-red-300 text-red-900'
                          : 'bg-[#141416] border-zinc-800 text-zinc-100 hover:border-[#B91C1C]'
                      }`}
                    >
                      <span className="whitespace-pre">{fixCode}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Solved State */}
          {phase === 'solved' && (
            <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#0F766E]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Bug diagnostiqué et corrigé · Coin du Coach</span>
              </div>
              <p className="text-sm text-zinc-800 leading-relaxed">{challenge.coachTip}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={resetChallengeState}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-300 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Rejouer ce cas</span>
                </button>
                <button
                  type="button"
                  onClick={handleNextChallenge}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141413] hover:bg-zinc-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {selectedIndex + 1 < totalChallenges
                      ? `Cas ${String(selectedIndex + 2).padStart(2, '0')} →`
                      : 'Revenir au Cas 01'}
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
