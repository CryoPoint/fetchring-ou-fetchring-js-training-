export type CampDivision =
  | 'fondations'
  | 'reseau'
  | 'optimisation'
  | 'championnat';

export type BoxerPhase =
  | 'Échauffement'
  | 'Sac de frappe'
  | "Pattes d'ours"
  | 'Sparring'
  | 'Championnat';

export interface CodeLineTemplate {
  indent: number;
  tokens: string[];
}

export interface CodePuzzleChallenge {
  id: string;
  type: 'puzzle';
  title: string;
  instruction: string;
  concepts: string[];
  htmlContext?: string;
  contextBefore?: string;
  targetSectionLabel?: string;
  lines: CodeLineTemplate[];
  contextAfter?: string;
  distractors?: string[];
  coachTip: string;
  xp: number;
}

export interface TacticalQuizChallenge {
  id: string;
  type: 'quiz';
  title: string;
  instruction: string;
  codeSnippet?: string;
  concepts: string[];
  options: string[];
  correctIndex: number;
  coachTip: string;
  xp: number;
}

export type RoundChallenge = CodePuzzleChallenge | TacticalQuizChallenge;

export interface TrainingRound {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  division: CampDivision;
  phase: BoxerPhase;
  estimatedMinutes: number;
  conceptsCovered: string[];
  challenges: RoundChallenge[];
}

export type MiniProjectApiId =
  | 'todomanager'
  | 'jsonplaceholder'
  | 'dummyjson'
  | 'reqres'
  | 'restcountries'
  | 'openmeteo';

export interface MiniProjectDefinition {
  id: MiniProjectApiId;
  matchNumber: number;
  apiName: string;
  title: string;
  subtitle: string;
  endpointPreview: string;
  skillsApplied: string[];
  puzzle: CodePuzzleChallenge;
  xp: number;
}

export interface GuidedProjectStep {
  stepNumber: number;
  title: string;
  analysisNote: string;
  puzzle: CodePuzzleChallenge;
}

export type GuidedProjectCategory =
  | 'dom-crud'
  | 'recherche-abort'
  | 'resilience-cache'
  | 'securite-pro';

export interface GuidedFullProject {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  category: GuidedProjectCategory;
  apiLabel: string;
  htmlStructure: string;
  steps: GuidedProjectStep[];
}

export interface DebugChallenge {
  id: string;
  number: number;
  title: string;
  category: string;
  context: string;
  codeLines: string[];
  symptomQuestion: string;
  symptomOptions: string[];
  correctSymptomIndex: number;
  buggyLineIndex: number; // 0-indexed into codeLines
  fixOptions: string[];
  correctFixIndex: number;
  coachTip: string;
  xp: number;
}

export type FullFreeCategory =
  | 'fondamentaux-async'
  | 'fetch-http'
  | 'controle-optimisation'
  | 'binaire-securite-tests';

export interface FullFreeProject {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  category: FullFreeCategory;
  topics: string[];
  htmlStructure: string;
  puzzle: CodePuzzleChallenge;
}

export type ExampleCategory =
  | 'jwt'
  | 'erreurs'
  | 'render'
  | 'boucles'
  | 'objets-tableaux'
  | 'url-params'
  | 'pagination'
  | 'fetch-pro';

export interface CodeExampleItem {
  id: string;
  category: ExampleCategory;
  categoryLabel: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  code: string;
}

export interface BoxerProgress {
  completedChallengeIds: string[];
  completedMiniProjectIds: string[];
  completedGuidedStepIds: string[];
  completedDebugIds: string[];
  completedFullFreeIds: string[];
  xp: number;
  streak: number;
  bestStreak: number;
  soundEnabled: boolean;
  lastPlayedRoundId: string | null;
}

export interface BoxerRank {
  title: string;
  weightClass: string;
  minXp: number;
  nextXp: number | null;
}
