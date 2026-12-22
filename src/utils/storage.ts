import { BoxerProgress, BoxerRank } from '../types/training';

const STORAGE_KEY = 'fetchring_boxer_progress_v1';

export const DEFAULT_PROGRESS: BoxerProgress = {
  completedChallengeIds: [],
  completedMiniProjectIds: [],
  completedGuidedStepIds: [],
  completedDebugIds: [],
  completedFullFreeIds: [],
  xp: 0,
  streak: 0,
  bestStreak: 0,
  soundEnabled: true,
  lastPlayedRoundId: null,
};

export function loadProgress(): BoxerProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<BoxerProgress>;
    return {
      completedChallengeIds: Array.isArray(parsed.completedChallengeIds)
        ? parsed.completedChallengeIds
        : [],
      completedMiniProjectIds: Array.isArray(parsed.completedMiniProjectIds)
        ? parsed.completedMiniProjectIds
        : [],
      completedGuidedStepIds: Array.isArray(parsed.completedGuidedStepIds)
        ? parsed.completedGuidedStepIds
        : [],
      completedDebugIds: Array.isArray(parsed.completedDebugIds)
        ? parsed.completedDebugIds
        : [],
      completedFullFreeIds: Array.isArray(parsed.completedFullFreeIds)
        ? parsed.completedFullFreeIds
        : [],
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      lastPlayedRoundId:
        typeof parsed.lastPlayedRoundId === 'string'
          ? parsed.lastPlayedRoundId
          : null,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: BoxerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgress(): BoxerProgress {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  return { ...DEFAULT_PROGRESS };
}

export const BOXER_RANKS: BoxerRank[] = [
  { title: 'Débutant au Gym', weightClass: 'Poids Mouche', minXp: 0, nextXp: 250 },
  { title: 'Espoir Technique', weightClass: 'Poids Plume', minXp: 250, nextXp: 650 },
  { title: 'Boxeur Confirmé', weightClass: 'Poids Léger', minXp: 650, nextXp: 1200 },
  { title: 'Challenger Officiel', weightClass: 'Poids Welter', minXp: 1200, nextXp: 1900 },
  { title: 'Prétendant au Titre', weightClass: 'Poids Moyen', minXp: 1900, nextXp: 2600 },
  { title: 'Champion du Ring', weightClass: 'Poids Lourd', minXp: 2600, nextXp: null },
];

export function getBoxerRank(xp: number): BoxerRank {
  let current = BOXER_RANKS[0];
  for (const rank of BOXER_RANKS) {
    if (xp >= rank.minXp) {
      current = rank;
    }
  }
  return current;
}
