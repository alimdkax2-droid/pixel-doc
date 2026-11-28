import type {
  CaseRequest, CaseStats, EndlessRun, Mission, MissionObjective, MissionTypeId, PlayerSave, ToolId,
} from '../types';
import { ILLNESSES, getIllness } from '../data/kb';
import { createRng, makeSeed, pick, shuffle } from '../core/rng';

interface MissionTemplate {
  id: MissionTypeId;
  title: string;
  description: string;
  objective: Omit<MissionObjective, 'target'>;
  targetPerCase: number;
  difficultyBias: number;
}

export const MISSION_TEMPLATES: MissionTemplate[] = [
  {
    id: 'quick_check',
    title: 'Quick Check Shift',
    description: 'Three patients, three stories. Work through each case carefully and send them home with the right plan.',
    objective: { id: 'cases', label: 'Complete patient cases', icon: '🩺' },
    targetPerCase: 1, difficultyBias: 0,
  },
  {
    id: 'clue_hunter',
    title: 'Clue Hunter',
    description: 'The chart is too thin. Hunt down the important clues before you commit to a diagnosis.',
    objective: { id: 'key_clues', label: 'Find key clues', icon: '🔍' },
    targetPerCase: 3, difficultyBias: 0,
  },
  {
    id: 'bedside_hero',
    title: 'Bedside Hero',
    description: 'Medicine is more than tests. Build trust with kind, respectful bedside manner.',
    objective: { id: 'empathy', label: 'Use empathy actions', icon: '🤝' },
    targetPerCase: 1, difficultyBias: -1,
  },
  {
    id: 'safe_hands',
    title: 'Safe Hands',
    description: 'Make safe choices in every case. One harmful decision is one too many.',
    objective: { id: 'safe_cases', label: 'Cases with no harmful choices', icon: '🛡️' },
    targetPerCase: 1, difficultyBias: 0,
  },
  {
    id: 'tool_expert',
    title: 'Toolbox Challenge',
    description: 'Use your examination tools with purpose. Every tool tells part of the story.',
    objective: { id: 'tools_used', label: 'Use examination tools', icon: '🩻' },
    targetPerCase: 2, difficultyBias: 0,
  },
  {
    id: 'differential_detective',
    title: 'Differential Detective',
    description: 'Look-alike illnesses are tricky. Compare the clues and choose the right diagnosis.',
    objective: { id: 'correct_dx', label: 'Correct first-time diagnoses', icon: '🧠' },
    targetPerCase: 0.7, difficultyBias: 1,
  },
  {
    id: 'recovery_route',
    title: 'Recovery Route',
    description: 'The right care plan matters. Choose safe, approved steps and avoid harmful actions.',
    objective: { id: 'safe_care', label: 'Safe care plans', icon: '💚' },
    targetPerCase: 1, difficultyBias: 0,
  },
  {
    id: 'studio_case',
    title: 'Studio Case',
    description: 'A case draft from the Case Studio, reviewed and approved for the ward.',
    objective: { id: 'cases', label: 'Complete the studio case', icon: '🛠️' },
    targetPerCase: 1, difficultyBias: 0,
  },
];

function templateFor(type: MissionTypeId): MissionTemplate {
  return MISSION_TEMPLATES.find((m) => m.id === type) ?? MISSION_TEMPLATES[0]!;
}

function clampDifficulty(d: number): 1 | 2 | 3 | 4 | 5 {
  return Math.max(1, Math.min(5, d)) as 1 | 2 | 3 | 4 | 5;
}

export interface MissionOptions {
  runLength?: number;
  difficulty?: 1 | 2 | 3 | 4 | 5;
  typeId?: MissionTypeId;
  weakIllnessIds?: string[];
  avoidIllnessIds?: string[];
  publishedDraft?: PlayerSave['publishedDrafts'][number];
}

export function generateMission(seed: number, opts: MissionOptions = {}): Mission {
  const rng = createRng(seed);
  const type = opts.typeId ?? pick(rng, MISSION_TEMPLATES.filter((t) => t.id !== 'studio_case')).id;
  const template = templateFor(type);
  const runLength = opts.runLength ?? 3;
  const difficulty = clampDifficulty(opts.difficulty ?? 2);

  let illnessIds: string[] = [];
  if (type === 'studio_case' && opts.publishedDraft) {
    illnessIds = [opts.publishedDraft.illnessId];
  } else {
    const pool = ILLNESSES.filter((i) => Math.abs(i.difficulty - difficulty) <= 2);
    const shuffled = shuffle(rng, pool.length > 0 ? pool : ILLNESSES);
    illnessIds = shuffled.slice(0, runLength).map((i) => i.id);
  }

  const caseRequests: CaseRequest[] = illnessIds.map((illnessId, idx) => ({
    seed: seed + idx * 7919,
    difficulty,
    mode: type === 'studio_case' ? 'studio' : 'normal',
    forcedIllnessId: illnessId,
    avoidIllnessIds: illnessIds.filter((id) => id !== illnessId),
    weakIllnessIds: opts.weakIllnessIds ?? [],
    source: type === 'studio_case' ? 'studio' : 'offline',
    patientFlavor: type === 'studio_case' && opts.publishedDraft ? {
      name: opts.publishedDraft.patientName,
      backstory: 'A patient from a reviewed Case Studio draft.',
    } : undefined,
  }));

  const target = Math.max(1, Math.round(template.targetPerCase * caseRequests.length));
  const objectives: MissionObjective[] = [{ ...template.objective, target }];
  const modifierIds = type === 'bedside_hero' ? ['kindness_first'] : type === 'clue_hunter' ? ['mystery_notes'] : [];

  return {
    id: `mission_${type}_${seed}`,
    seed,
    typeId: type,
    title: template.title,
    description: template.description,
    difficulty,
    objectives,
    caseRequests,
    modifierIds,
    rewardCoins: 18 + caseRequests.length * 10 + (difficulty - 1) * 6,
    rewardGems: type === 'differential_detective' ? 1 : 0,
    rewardXp: 45 + caseRequests.length * 25 + (difficulty - 1) * 20,
    estimatedMinutes: caseRequests.length * 3,
  };
}

export function generateMissionChoices(seed: number, weak: string[] = []): Mission[] {
  const types: MissionTypeId[] = ['quick_check', 'clue_hunter', 'bedside_hero', 'safe_hands', 'tool_expert', 'recovery_route'];
  const shuffled = shuffle(createRng(seed), types);
  return shuffled.slice(0, 3).map((typeId, i) =>
    generateMission(seed + i * 101, { typeId, weakIllnessIds: weak, runLength: 3, difficulty: 2 }),
  );
}

export function missionWithDraft(seed: number, draft: PlayerSave['publishedDrafts'][number]): Mission {
  return generateMission(seed, {
    typeId: 'studio_case',
    runLength: 1,
    difficulty: (getIllness(draft.illnessId)?.difficulty ?? 2),
    publishedDraft: draft,
  });
}

export function startRun(mission: Mission): EndlessRun {
  const progress: Record<string, number> = {};
  for (const o of mission.objectives) progress[o.id] = 0;
  return {
    missionId: mission.id,
    seed: mission.seed,
    title: mission.title,
    typeId: mission.typeId,
    encounterIndex: 0,
    encounterCount: mission.caseRequests.length,
    illnessIds: mission.caseRequests.map((c) => c.forcedIllnessId ?? ''),
    objectiveProgress: progress,
    harmfulCount: 0,
    startedAt: Date.now(),
    completed: false,
    rewarded: false,
  };
}

export interface CaseExtras {
  toolsUsed: ToolId[];
  careSafe: boolean;
}

export function applyCaseToRun(run: EndlessRun, stats: CaseStats, extras: CaseExtras): EndlessRun {
  const progress = { ...run.objectiveProgress };
  const inc = (id: string, n: number): void => {
    if (id in progress) progress[id] = (progress[id] ?? 0) + n;
  };
  inc('cases', 1);
  inc('key_clues', stats.keyCluesFound);
  inc('empathy', stats.empathyActions.length);
  inc('safe_cases', stats.harmfulActions === 0 ? 1 : 0);
  inc('tools_used', new Set(extras.toolsUsed).size);
  inc('correct_dx', stats.correctDiagnosis && stats.diagnosisScore >= 100 ? 1 : 0);
  inc('safe_care', extras.careSafe ? 1 : 0);
  return {
    ...run,
    encounterIndex: Math.min(run.encounterCount, run.encounterIndex + 1),
    objectiveProgress: progress,
    harmfulCount: run.harmfulCount + stats.harmfulActions,
    completed: run.encounterIndex + 1 >= run.encounterCount,
  };
}

export function objectiveDone(run: EndlessRun, mission: Mission): number {
  let done = 0;
  for (const o of mission.objectives) {
    if ((run.objectiveProgress[o.id] ?? 0) >= o.target) done += 1;
  }
  return done;
}

export function missionComplete(run: EndlessRun, mission: Mission): boolean {
  return run.encounterIndex >= run.encounterCount &&
    mission.objectives.every((o) => (run.objectiveProgress[o.id] ?? 0) >= o.target);
}

export function validateMission(mission: Mission): string[] {
  const problems: string[] = [];
  if (!mission.title.trim()) problems.push('missing title');
  if (mission.objectives.length === 0) problems.push('no objectives');
  if (mission.caseRequests.length === 0) problems.push('no cases');
  if (mission.rewardCoins < 0 || mission.rewardXp < 0) problems.push('negative reward');
  for (const req of mission.caseRequests) {
    if (!req.forcedIllnessId || !getIllness(req.forcedIllnessId)) problems.push(`unknown forced illness ${req.forcedIllnessId}`);
    if (req.difficulty < 1 || req.difficulty > 5) problems.push('difficulty out of range');
  }
  for (const o of mission.objectives) {
    if (o.target <= 0) problems.push(`objective ${o.id} has non-positive target`);
  }
  return problems;
}

export function newMissionSeed(): number {
  return makeSeed();
}

