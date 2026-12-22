import React, { useEffect, useMemo, useState } from 'react';
import { Check, Lightbulb, RotateCcw, Undo2, AlertCircle, FileCode2, Eye, EyeOff } from 'lucide-react';
import { CodePuzzleChallenge } from '../types/training';
import { playHitSound, playMissSound, playTapSound } from '../utils/sound';

interface TokenItem {
  uid: string;
  text: string;
  isDistractor: boolean;
}

interface CodePuzzleBoardProps {
  challenge: CodePuzzleChallenge;
  soundEnabled: boolean;
  onSuccess: () => void;
  actionLabel?: string;
  allowFreeSlotSelection?: boolean;
  tallBench?: boolean;
}

function seededShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function getTokenColorClass(token: string): string {
  const keywords = new Set([
    'const',
    'let',
    'var',
    'async',
    'function',
    'return',
    'await',
    'if',
    'else',
    'try',
    'catch',
    'finally',
    'throw',
    'new',
    'export',
    'import',
    'class',
    'extends',
    'for',
    'switch',
    'case',
  ]);
  if (keywords.has(token)) return 'text-rose-400';
  if (token.startsWith("'") || token.startsWith('`') || token.startsWith('"')) {
    return 'text-emerald-300';
  }
  if (
    token.includes('fetch') ||
    token.includes('Abort') ||
    token.includes('Promise') ||
    token.includes('JSON') ||
    token.includes('URL') ||
    token.includes('setTimeout') ||
    token.includes('clearTimeout') ||
    token.includes('Object.') ||
    token.includes('document.') ||
    token.includes('expect(') ||
    token.includes('vi.')
  ) {
    return 'text-amber-300';
  }
  return 'text-zinc-100';
}

export const CodePuzzleBoard: React.FC<CodePuzzleBoardProps> = ({
  challenge,
  soundEnabled,
  onSuccess,
  actionLabel = 'Valider le combo',
  allowFreeSlotSelection = false,
  tallBench = false,
}) => {
  const hasFullContext = Boolean(
    challenge.contextBefore || challenge.contextAfter || challenge.htmlContext
  );
  const [showContext, setShowContext] = useState(true);
  const [showHtml, setShowHtml] = useState(false);

  const expectedTokens = useMemo(
    () => challenge.lines.flatMap((line) => line.tokens),
    [challenge]
  );

  const bankItems = useMemo<TokenItem[]>(() => {
    const validItems: TokenItem[] = expectedTokens.map((text, idx) => ({
      uid: `${challenge.id}-v-${idx}`,
      text,
      isDistractor: false,
    }));
    const distractorItems: TokenItem[] = (challenge.distractors ?? []).map((text, idx) => ({
      uid: `${challenge.id}-d-${idx}`,
      text,
      isDistractor: true,
    }));
    return seededShuffle([...validItems, ...distractorItems], challenge.id);
  }, [challenge, expectedTokens]);

  const [placedUids, setPlacedUids] = useState<(string | null)[]>(() =>
    Array(expectedTokens.length).fill(null)
  );
  const [targetedSlotIdx, setTargetedSlotIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [usedHintCount, setUsedHintCount] = useState(0);

  useEffect(() => {
    setPlacedUids(Array(expectedTokens.length).fill(null));
    setTargetedSlotIdx(null);
    setStatus('idle');
    setErrorMsg(null);
    setUsedHintCount(0);
    setShowHtml(false);
    setShowContext(true);
  }, [challenge.id, expectedTokens.length]);

  const usedSet = useMemo(
    () => new Set(placedUids.filter((u): u is string => u !== null)),
    [placedUids]
  );

  const nextEmptyIndex = placedUids.findIndex((u) => u === null);
  const activeTargetIndex =
    allowFreeSlotSelection &&
    targetedSlotIdx !== null &&
    placedUids[targetedSlotIdx] === null
      ? targetedSlotIdx
      : nextEmptyIndex;
  const isComplete = nextEmptyIndex === -1;

  const tokenByUid = useMemo(() => {
    const map = new Map<string, TokenItem>();
    for (const item of bankItems) {
      map.set(item.uid, item);
    }
    return map;
  }, [bankItems]);

  const handleSelectToken = (uid: string) => {
    if (status === 'success') return;
    if (usedSet.has(uid)) return;
    const targetIdx = activeTargetIndex;
    if (targetIdx === -1) return;

    playTapSound(soundEnabled);
    const updated = [...placedUids];
    updated[targetIdx] = uid;
    setPlacedUids(updated);
    setTargetedSlotIdx(null);
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleSelectEmptySlot = (slotIdx: number) => {
    if (!allowFreeSlotSelection || status === 'success') return;
    if (placedUids[slotIdx] !== null) return;
    playTapSound(soundEnabled);
    setTargetedSlotIdx(slotIdx);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (status === 'success') return;
    if (!placedUids[slotIdx]) return;
    playTapSound(soundEnabled);
    const updated = [...placedUids];
    updated[slotIdx] = null;
    setPlacedUids(updated);
    if (allowFreeSlotSelection) {
      setTargetedSlotIdx(slotIdx);
    }
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleUndo = () => {
    if (status === 'success') return;
    let lastFilled = -1;
    for (let i = placedUids.length - 1; i >= 0; i--) {
      if (placedUids[i] !== null) {
        lastFilled = i;
        break;
      }
    }
    if (lastFilled === -1) return;
    playTapSound(soundEnabled);
    const updated = [...placedUids];
    updated[lastFilled] = null;
    setPlacedUids(updated);
    setTargetedSlotIdx(null);
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleReset = () => {
    playTapSound(soundEnabled);
    setPlacedUids(Array(expectedTokens.length).fill(null));
    setTargetedSlotIdx(null);
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleHintNext = () => {
    if (status === 'success') return;
    const targetIdx = placedUids.findIndex(
      (uid, idx) => uid === null || tokenByUid.get(uid)?.text !== expectedTokens[idx]
    );
    if (targetIdx === -1) return;

    const neededText = expectedTokens[targetIdx];
    const candidate = bankItems.find(
      (item) => item.text === neededText && !usedSet.has(item.uid)
    );
    if (!candidate) {
      const misplacedIdx = placedUids.findIndex(
        (uid) => uid !== null && tokenByUid.get(uid)?.text === neededText
      );
      if (misplacedIdx !== -1) {
        const updated = [...placedUids];
        const movedUid = updated[misplacedIdx];
        updated[misplacedIdx] = updated[targetIdx];
        updated[targetIdx] = movedUid;
        setPlacedUids(updated);
        setUsedHintCount((c) => c + 1);
        playTapSound(soundEnabled);
        return;
      }
      return;
    }

    playTapSound(soundEnabled);
    const updated = [...placedUids];
    updated[targetIdx] = candidate.uid;
    setPlacedUids(updated);
    setUsedHintCount((c) => c + 1);
    setStatus('idle');
    setErrorMsg(null);
  };

  const handleValidate = () => {
    if (!isComplete) {
      playMissSound(soundEnabled);
      setStatus('error');
      setErrorMsg('Complétez tous les emplacements du code avant de valider.');
      return;
    }

    const wrongIndices: number[] = [];
    for (let i = 0; i < expectedTokens.length; i++) {
      const uid = placedUids[i];
      const placedText = uid ? tokenByUid.get(uid)?.text : '';
      if (placedText !== expectedTokens[i]) {
        wrongIndices.push(i);
      }
    }

    if (wrongIndices.length === 0) {
      playHitSound(soundEnabled);
      setStatus('success');
      setErrorMsg(null);
      onSuccess();
    } else {
      playMissSound(soundEnabled);
      setStatus('error');
      const firstWrong = wrongIndices[0] + 1;
      setErrorMsg(
        `${wrongIndices.length} bloc${wrongIndices.length > 1 ? 's' : ''} mal placé${
          wrongIndices.length > 1 ? 's' : ''
        } (à partir du slot #${firstWrong}). Cliquez sur un bloc rouge pour le retirer.`
      );
    }
  };

  const beforeLines = useMemo(
    () => (challenge.contextBefore ? challenge.contextBefore.split('\n') : []),
    [challenge.contextBefore]
  );
  const afterLines = useMemo(
    () => (challenge.contextAfter ? challenge.contextAfter.split('\n') : []),
    [challenge.contextAfter]
  );

  const lineStartOffset = showContext ? beforeLines.length : 0;
  let runningSlotIndex = 0;

  return (
    <div className="space-y-5 min-w-0">
      {/* Code Bench */}
      <div className="rounded-xl bg-[#141416] border border-zinc-800 overflow-hidden min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-zinc-800/90 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span className="font-mono text-zinc-300">
              {challenge.targetSectionLabel ?? `Banc d’assemblage · ${expectedTokens.length} blocs`}
            </span>
            {hasFullContext && (
              <button
                type="button"
                onClick={() => setShowContext((s) => !s)}
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                {showContext ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showContext ? 'Masquer contexte' : 'Voir fichier complet'}</span>
              </button>
            )}
            {challenge.htmlContext && (
              <button
                type="button"
                onClick={() => setShowHtml((h) => !h)}
                className={`inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  showHtml ? 'text-amber-300' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>{showHtml ? 'Masquer HTML' : 'Voir HTML'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleHintNext}
              disabled={status === 'success'}
              className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Indice{usedHintCount > 0 ? ` (${usedHintCount})` : ''}</span>
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={status === 'success'}
              className="inline-flex items-center gap-1 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Annuler</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={status === 'success'}
              className="inline-flex items-center gap-1 text-zinc-300 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Vider</span>
            </button>
          </div>
        </div>

        {/* Optional Collapsible HTML Structure */}
        {showHtml && challenge.htmlContext && (
          <div className="border-b border-zinc-800 bg-zinc-950/80 p-4 max-h-[240px] overflow-y-auto">
            <p className="text-[11px] font-mono text-amber-300 mb-2">index.html</p>
            <pre className="font-mono text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {challenge.htmlContext}
            </pre>
          </div>
        )}

        <div
          className={`p-4 sm:p-5 space-y-1.5 overflow-x-auto font-mono text-xs sm:text-sm ${
            tallBench ? 'max-h-[620px]' : 'max-h-[480px]'
          } overflow-y-auto`}
        >
          {/* Context Before */}
          {showContext && beforeLines.length > 0 && (
            <div className="space-y-0.5 pb-2 border-b border-zinc-800/70">
              {beforeLines.map((rawLine, idx) => (
                <div key={`pre-${idx}`} className="flex items-start gap-3 text-zinc-400 leading-6">
                  <span className="w-6 shrink-0 text-right text-[11px] text-zinc-600 select-none tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-pre">{rawLine}</span>
                </div>
              ))}
            </div>
          )}

          {/* Active Editable Target Block */}
          <div className="py-2 px-2 -mx-2 rounded-lg bg-zinc-900/90 border border-zinc-700/80 space-y-2">
            {challenge.targetSectionLabel && (
              <div className="text-[11px] font-mono text-amber-300 px-1">
                À compléter ici · {challenge.targetSectionLabel}
              </div>
            )}
            {challenge.lines.map((line, lineIdx) => {
              const lineStartSlot = runningSlotIndex;
              runningSlotIndex += line.tokens.length;

              return (
                <div key={lineIdx} className="flex items-center gap-3 min-h-[34px]">
                  <span className="w-6 shrink-0 text-right text-[11px] text-zinc-500 select-none tabular-nums">
                    {String(lineStartOffset + lineIdx + 1).padStart(2, '0')}
                  </span>
                  <div
                    className="flex flex-wrap items-center gap-1.5"
                    style={{ paddingLeft: `${line.indent * 20}px` }}
                  >
                    {line.tokens.map((expected, tokenOffset) => {
                      const slotIdx = lineStartSlot + tokenOffset;
                      const uid = placedUids[slotIdx];
                      const item = uid ? tokenByUid.get(uid) : null;
                      const isNextTarget = slotIdx === activeTargetIndex;
                      const isWrongOnCheck =
                        status === 'error' && item && item.text !== expected;
                      const isRightOnSuccess = status === 'success';

                      if (item) {
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => handleRemoveSlot(slotIdx)}
                            title="Cliquer pour retirer ce bloc"
                            className={`px-2.5 py-1 rounded border font-mono text-xs sm:text-sm text-left max-w-full break-all sm:break-normal transition-transform active:scale-95 cursor-pointer ${
                              isRightOnSuccess
                                ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                                : isWrongOnCheck
                                ? 'bg-red-950/80 border-red-500 text-red-200'
                                : 'bg-zinc-800/90 border-zinc-700 hover:border-zinc-500 ' +
                                  getTokenColorClass(item.text)
                            }`}
                          >
                            {item.text}
                          </button>
                        );
                      }

                      if (allowFreeSlotSelection) {
                        return (
                          <button
                            key={slotIdx}
                            type="button"
                            onClick={() => handleSelectEmptySlot(slotIdx)}
                            title={`Cibler l'emplacement #${slotIdx + 1}`}
                            className={`inline-flex items-center justify-center min-w-[52px] h-[30px] px-2 rounded border border-dashed text-[11px] tabular-nums transition-colors cursor-pointer ${
                              isNextTarget
                                ? 'border-[#DC2626] bg-[#DC2626]/20 text-red-200'
                                : 'border-zinc-700 bg-zinc-950/60 text-zinc-500 hover:border-zinc-400 hover:text-zinc-200'
                            }`}
                          >
                            {slotIdx + 1}
                          </button>
                        );
                      }

                      return (
                        <span
                          key={slotIdx}
                          className={`inline-flex items-center justify-center min-w-[52px] h-[30px] px-2 rounded border border-dashed text-[11px] tabular-nums transition-colors ${
                            isNextTarget
                              ? 'border-[#DC2626] bg-[#DC2626]/15 text-red-300'
                              : 'border-zinc-700 bg-zinc-950/60 text-zinc-600'
                          }`}
                        >
                          {slotIdx + 1}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Context After */}
          {showContext && afterLines.length > 0 && (
            <div className="space-y-0.5 pt-2 border-t border-zinc-800/70">
              {afterLines.map((rawLine, idx) => (
                <div key={`post-${idx}`} className="flex items-start gap-3 text-zinc-400 leading-6">
                  <span className="w-6 shrink-0 text-right text-[11px] text-zinc-600 select-none tabular-nums">
                    {String(lineStartOffset + challenge.lines.length + idx + 1).padStart(2, '0')}
                  </span>
                  <span className="whitespace-pre">{rawLine}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Feedback Message */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-[#991B1B]">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Token Bank */}
      <div>
        <div className="flex items-center justify-between mb-2.5 text-xs text-zinc-600">
          <span>Cliquez sur les blocs dans l’ordre pour compléter la zone encadrée</span>
          <span className="font-mono tabular-nums">
            {placedUids.filter(Boolean).length} / {expectedTokens.length} placés
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {bankItems.map((item) => {
            const isUsed = usedSet.has(item.uid);
            return (
              <button
                key={item.uid}
                type="button"
                disabled={isUsed || status === 'success'}
                onClick={() => handleSelectToken(item.uid)}
                className={`min-h-[42px] px-3 py-2 rounded-lg border font-mono text-xs sm:text-sm text-left max-w-full break-all sm:break-normal transition-all sm:whitespace-nowrap ${
                  isUsed
                    ? 'bg-zinc-100 border-zinc-200 text-zinc-300 cursor-default scale-95'
                    : 'bg-white border-zinc-300 text-[#141413] hover:border-[#B91C1C] hover:bg-red-50/40 active:scale-95 cursor-pointer shadow-[0_1px_0_rgba(0,0,0,0.06)]'
                }`}
              >
                {item.text}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action */}
      {status !== 'success' && (
        <div className="flex items-center justify-end pt-2">
          <button
            type="button"
            onClick={handleValidate}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-4 h-4" />
            <span>{actionLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
};
