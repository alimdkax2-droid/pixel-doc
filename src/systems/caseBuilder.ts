import type {
  AgeGroup, CasePatient, CaseRequest, Clue, InterviewCategory, InterviewEntry,
  PatientCase, Severity, ToolId, VitalsRange,
} from '../types';
import { getIllness, ILLNESSES, SYMPTOM_BY_ID } from '../data/kb';
import { NORMAL_VITALS } from '../data/vitals';
import { CARE_ACTIONS } from '../data/actions';
import { createRng, pick, randInt, shuffle, weightedPick, type Rng } from '../core/rng';

const NAMES: { name: string; pronouns: 'she' | 'he' | 'they' }[] = [
  { name: 'Amir', pronouns: 'he' }, { name: 'Zoya', pronouns: 'she' },
  { name: 'Leo', pronouns: 'he' }, { name: 'Maya', pronouns: 'she' },
  { name: 'Noah', pronouns: 'he' }, { name: 'Ayla', pronouns: 'she' },
  { name: 'Sam', pronouns: 'they' }, { name: 'Ines', pronouns: 'she' },
  { name: 'Kai', pronouns: 'they' }, { name: 'Rosa', pronouns: 'she' },
  { name: 'Ibrahim', pronouns: 'he' }, { name: 'Nia', pronouns: 'she' },
  { name: 'Jonah', pronouns: 'he' }, { name: 'Lina', pronouns: 'she' },
  { name: 'Tariq', pronouns: 'he' }, { name: 'Sofia', pronouns: 'she' },
  { name: 'Emi', pronouns: 'they' }, { name: 'Oscar', pronouns: 'he' },
];

const SKIN_TONES = ['#FDE0C8', '#F2C29B', '#D9A074', '#B07A4F', '#8A5A3A', '#5C3A22'];
const HAIR_COLORS = ['#3B2A20', '#6B4423', '#C98B4A', '#1B2A41', '#8E5CF7', '#A8B5C2'];
const OUTFITS = ['#2EC4B6', '#4EA8DE', '#FFC93C', '#E63946', '#52B788', '#8E5CF7', '#F28C28'];
const ACCESSORIES: CasePatient['accessory'][] = ['none', 'none', 'glasses', 'headscarf', 'cap', 'hearing_aid'];

const AGE_RANGES: Record<AgeGroup, [number, number]> = {
  infant: [1, 1], toddler: [2, 4], child: [6, 11], teen: [13, 17], adult: [22, 58], elderly: [66, 88],
};

const MOODS: CasePatient['mood'][] = ['worried', 'hurting', 'tired', 'scared', 'calm'];

function severityFor(rng: Rng, difficulty: number): Severity {
  const roll = rng();
  if (difficulty >= 4 && roll > 0.72) return 'severe';
  if (roll < 0.3) return 'mild';
  return 'moderate';
}

function pickIllness(req: CaseRequest) {
  if (req.forcedIllnessId) {
    const forced = getIllness(req.forcedIllnessId);
    if (forced) return forced;
  }
  let pool = ILLNESSES.filter((i) => Math.abs(i.difficulty - req.difficulty) <= 2);
  if (req.department) {
    const dep = pool.filter((i) => i.department === req.department);
    if (dep.length > 0) pool = dep;
  }
  if (pool.length === 0) pool = [...ILLNESSES];
  const avoid = new Set(req.avoidIllnessIds ?? []);
  const weak = new Set(req.weakIllnessIds ?? []);
  return weightedPick(createRng(req.seed + 17), pool, (ill) => {
    let w = 1;
    if (weak.has(ill.id)) w *= 3;
    if (avoid.has(ill.id)) w *= 0.12;
    return w;
  });
}

function sampleVitals(rng: Rng, range: VitalsRange, difficulty: number): VitalsRange {
  const bias = (a: number, b: number): number => {
    const t = difficulty >= 3 ? (rng() < 0.55 ? 0.82 + rng() * 0.18 : rng()) : rng();
    return Number((a + (b - a) * t).toFixed(1));
  };
  const hr = Math.round(bias(range.hr[0], range.hr[1]));
  const rr = Math.round(bias(range.rr[0], range.rr[1]));
  const spo2 = Math.round(bias(range.spo2[0], range.spo2[1]));
  const temp = bias(range.temp[0], range.temp[1]);
  const bp = range.bp ? ([Math.round(bias(range.bp[0], range.bp[1])), Math.round(randInt(rng, 60, 80))] as [number, number]) : undefined;
  return { hr: [hr, hr], rr: [rr, rr], spo2: [spo2, spo2], temp: [temp, temp], bp };
}

const QUESTION_BANK: Record<InterviewCategory, string> = {
  onset: 'When did this start, and what happened first?',
  history: 'Has this happened before? Is there anything in your medical history I should know?',
  habits: 'Tell me about your day — school, sleep, food and drink.',
  allergies: 'Do you have any allergies or take any medicines?',
  feelings: 'How are you feeling right now? Is anything worrying you?',
};

/** Human-readable label for a vital-tool finding, generated from the case vitals. */
function vitalFindingLabel(tool: ToolId, vitals: VitalsRange): string | null {
  switch (tool) {
    case 'thermometer': return `Temperature ${(vitals.temp[0] ?? 36.8).toFixed(1)} °C`;
    case 'pulse': return `Pulse ${vitals.hr[0] ?? 80} bpm`;
    case 'breathing': return `Breathing ${vitals.rr[0] ?? 16}/min`;
    case 'pulseox': return `Oxygen ${vitals.spo2[0] ?? 98}%`;
    default: return null;
  }
}

function buildClues(rng: Rng, illnessId: string, vitals: VitalsRange): { clues: Clue[]; keyIds: string[] } {
  const illness = getIllness(illnessId);
  if (!illness) return { clues: [], keyIds: [] };
  const clues: Clue[] = [];
  const keyIds: string[] = [];
  const seen = new Set<string>();
  const symptomIds = [...illness.core, ...shuffle(rng, illness.optional).slice(0, 2)];
  for (const sid of symptomIds) {
    if (seen.has(sid)) continue;
    seen.add(sid);
    const symptom = SYMPTOM_BY_ID.get(sid);
    if (!symptom) continue;
    const key = illness.core.includes(sid);
    const clue: Clue = {
      id: `obs_${sid}`,
      label: symptom.name,
      detail: symptom.simple,
      region: symptom.region,
      symptomId: sid,
      key,
      source: 'observation',
    };
    clues.push(clue);
    if (key) keyIds.push(clue.id);
  }
  illness.examFindings.forEach((f, idx) => {
    const clue: Clue = {
      id: `tool_${f.tool}_${idx}`,
      label: vitalFindingLabel(f.tool, vitals) ?? f.label,
      detail: f.detail,
      region: f.symptomId ? (SYMPTOM_BY_ID.get(f.symptomId)?.region ?? 'chest') : 'chest',
      symptomId: f.symptomId ?? illness.core[0] ?? 'fever',
      key: true,
      source: 'tool',
      tool: f.tool,
    };
    clues.push(clue);
    keyIds.push(clue.id);
  });
  for (const cat of illness.keyInterview) {
    const clue: Clue = {
      id: `int_${cat}`,
      label: `History: ${cat}`,
      detail: illness.interview[cat] ?? illness.interview.feelings,
      region: 'face',
      symptomId: illness.core[0] ?? 'fever',
      key: true,
      source: 'interview',
    };
    clues.push(clue);
    keyIds.push(clue.id);
  }
  return { clues, keyIds };
}

export function buildCase(req: CaseRequest): PatientCase {
  const rng = createRng(req.seed);
  const illness = pickIllness(req);
  const severity = severityFor(rng, req.difficulty);
  const ageGroup = req.patientFlavor?.ageGroup && illness.ageGroups.includes(req.patientFlavor.ageGroup)
    ? req.patientFlavor.ageGroup
    : pick(rng, illness.ageGroups);
  const [minAge, maxAge] = AGE_RANGES[ageGroup];
  const person = pick(rng, NAMES);
  const vitalRange = illness.vitals[ageGroup] ?? NORMAL_VITALS[ageGroup];
  const vitals = sampleVitals(rng, vitalRange, req.difficulty);
  const { clues, keyIds } = buildClues(rng, illness.id, vitals);

  const complaintSymptoms = illness.core.slice(0, 2).map((s) => {
    const name = SYMPTOM_BY_ID.get(s)?.name.toLowerCase() ?? s.replaceAll('_', ' ');
    return name;
  });
  const complaint = req.patientFlavor?.complaint ?? `My ${complaintSymptoms.join(' and ')} is bothering me.`;

  const patient: CasePatient = {
    name: req.patientFlavor?.name ?? person.name,
    age: req.patientFlavor?.age ?? (ageGroup === 'infant' ? 1 : randInt(rng, Math.max(minAge, 2), maxAge)),
    ageGroup,
    pronouns: req.patientFlavor?.pronouns ?? person.pronouns,
    skin: req.patientFlavor?.skin ?? pick(rng, SKIN_TONES),
    hair: req.patientFlavor?.hair ?? pick(rng, HAIR_COLORS),
    outfit: req.patientFlavor?.outfit ?? pick(rng, OUTFITS),
    accessory: req.patientFlavor?.accessory ?? pick(rng, ACCESSORIES),
    backstory: req.patientFlavor?.backstory ?? `Was ${pick(rng, illness.triggers)}.`,
    complaint,
    mood: severity === 'severe' ? 'scared' : pick(rng, MOODS),
  };

  const interview: InterviewEntry[] = (['onset', 'history', 'habits', 'allergies', 'feelings'] as InterviewCategory[]).map((category) => ({
    category,
    question: QUESTION_BANK[category],
    answer: illness.interview[category] ?? 'Nothing else to add.',
    key: illness.keyInterview.includes(category),
  }));

  const optionCount = req.difficulty <= 1 ? 4 : req.difficulty === 2 ? 5 : 6;
  const distractorPool = shuffle(rng, ILLNESSES.filter((i) => i.id !== illness.id));
  const preferred = illness.lookAlikes
    .map((id) => distractorPool.find((i) => i.id === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));
  const sameDept = distractorPool.filter((i) => i.department === illness.department);
  const others = distractorPool.filter((i) => i.department !== illness.department);
  const diagnosisOptions: string[] = [illness.id];
  for (const candidate of [...preferred, ...sameDept, ...others]) {
    if (diagnosisOptions.length >= optionCount) break;
    if (!diagnosisOptions.includes(candidate.id)) diagnosisOptions.push(candidate.id);
  }

  const careIds = [
    ...illness.correctActions,
    ...illness.acceptableActions,
    ...illness.harmfulActions,
    ...illness.unnecessaryActions,
  ];
  const filler = CARE_ACTIONS.filter((a) => !careIds.includes(a.id) && (a.kind === 'advice' || a.kind === 'medicine'));
  const careOptions = shuffle(rng, Array.from(new Set([...careIds, ...shuffle(rng, filler).slice(0, 2).map((a) => a.id)])));
  for (const id of illness.correctActions) if (!careOptions.includes(id)) careOptions.push(id);

  return {
    id: `case_${illness.id}_${req.seed}`,
    seed: req.seed,
    illnessId: illness.id,
    illnessName: illness.name,
    department: illness.department,
    difficulty: req.difficulty,
    severity,
    patient,
    clues,
    keyClueIds: Array.from(new Set(keyIds)),
    interview,
    examFindings: illness.examFindings,
    vitals,
    diagnosisOptions: shuffle(rng, diagnosisOptions),
    careOptions,
    correctCare: illness.correctActions,
    acceptableCare: illness.acceptableActions,
    harmfulCare: illness.harmfulActions,
    unnecessaryCare: illness.unnecessaryActions,
    orderMatters: illness.orderMatters,
    bodySystem: illness.bodySystem,
    redFlags: illness.redFlags,
    source: req.source ?? 'offline',
  };
}

export function randomCaseRequest(seed = Date.now(), difficulty: 1 | 2 | 3 | 4 | 5 = 1): CaseRequest {
  return { seed, difficulty, mode: 'normal' };
}

export function statsVitalsRange(hr: number, rr: number, spo2: number, temp: number): VitalsRange {
  return { hr: [hr, hr], rr: [rr, rr], spo2: [spo2, spo2], temp: [temp, temp] };
}

