import { ROUNDS_PART_1 } from './roundsPart1';
import { ROUNDS_PART_2 } from './roundsPart2';
import { MINI_PROJECTS } from './miniProjects';
import { CODE_EXAMPLES } from './glossary';
import { DEBUG_CHALLENGES } from './debugChallenges';
import { GUIDED_TODO_PROJECT } from './guidedTodoProject';
import { GUIDED_FETCH_PROJECTS } from './guidedFetchProjects';
import { GUIDED_PROJECTS_BATCH_1 } from './guidedProjectsBatch1';
import { GUIDED_PROJECTS_BATCH_2 } from './guidedProjectsBatch2';
import { GUIDED_PROJECTS_BATCH_3 } from './guidedProjectsBatch3';
import { GUIDED_PROJECTS_BATCH_4 } from './guidedProjectsBatch4';
import { GUIDED_PROJECTS_BATCH_5 } from './guidedProjectsBatch5';
import { GUIDED_PROJECTS_BATCH_6 } from './guidedProjectsBatch6';
import { GUIDED_PROJECTS_BATCH_7 } from './guidedProjectsBatch7';
import { GUIDED_PROJECTS_BATCH_8 } from './guidedProjectsBatch8';
import { GUIDED_PROJECTS_BATCH_9 } from './guidedProjectsBatch9';
import { FULL_FREE_PROJECTS } from './fullFreeProjects';
import { GuidedFullProject, TrainingRound } from '../types/training';

export const TRAINING_ROUNDS: TrainingRound[] = [...ROUNDS_PART_1, ...ROUNDS_PART_2];

export const GUIDED_PROJECTS: GuidedFullProject[] = [
  GUIDED_TODO_PROJECT,
  ...GUIDED_FETCH_PROJECTS,
  ...GUIDED_PROJECTS_BATCH_1,
  ...GUIDED_PROJECTS_BATCH_2,
  ...GUIDED_PROJECTS_BATCH_3,
  ...GUIDED_PROJECTS_BATCH_4,
  ...GUIDED_PROJECTS_BATCH_5,
  ...GUIDED_PROJECTS_BATCH_6,
  ...GUIDED_PROJECTS_BATCH_7,
  ...GUIDED_PROJECTS_BATCH_8,
  ...GUIDED_PROJECTS_BATCH_9,
];

export { MINI_PROJECTS, CODE_EXAMPLES, DEBUG_CHALLENGES, FULL_FREE_PROJECTS };

export const TOTAL_CHALLENGES_COUNT = TRAINING_ROUNDS.reduce(
  (acc, r) => acc + r.challenges.length,
  0
);
