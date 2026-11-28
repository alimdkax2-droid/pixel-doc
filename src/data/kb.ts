import type { Illness } from '../types';
import { GENERAL_ILLNESSES } from './illnesses/general';
import { BREATHING_ILLNESSES } from './illnesses/breathing';
import { ENDOCRINE_ILLNESSES } from './illnesses/endocrine';
import { ENT_ILLNESSES } from './illnesses/ent';
import { DIGESTIVE_ILLNESSES } from './illnesses/digestive';
import { FIRSTAID_ILLNESSES } from './illnesses/firstaid';
import { PEDS_ILLNESSES } from './illnesses/peds';
import { EXTRA_ILLNESSES } from './illnesses/extra';
import { SYMPTOMS, getSymptom } from './symptoms';
import { CARE_ACTIONS, getAction } from './actions';
import { TERMS, getTerm } from './terms';

/**
 * The curated Knowledge Base (KB).
 * "AI proposes. Rules decide." — cases are assembled only from these reviewed-by-process entries.
 * Every entry is marked `draft` until a qualified clinician signs it off.
 */
export const ILLNESSES: Illness[] = [
  ...GENERAL_ILLNESSES,
  ...BREATHING_ILLNESSES,
  ...ENDOCRINE_ILLNESSES,
  ...ENT_ILLNESSES,
  ...DIGESTIVE_ILLNESSES,
  ...FIRSTAID_ILLNESSES,
  ...PEDS_ILLNESSES,
  ...EXTRA_ILLNESSES,
];

export const ILLNESS_BY_ID = new Map(ILLNESSES.map((i) => [i.id, i]));
export const SYMPTOM_BY_ID = new Map(SYMPTOMS.map((s) => [s.id, s]));
export const ACTION_BY_ID = new Map(CARE_ACTIONS.map((a) => [a.id, a]));

export function getIllness(id: string): Illness | undefined {
  return ILLNESS_BY_ID.get(id);
}

export { SYMPTOMS, CARE_ACTIONS, TERMS, getSymptom, getAction, getTerm };

/** Returns human-readable KB integrity problems. Used by tests and the Admin Studio. */
export function validateKnowledgeBase(): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const ill of ILLNESSES) {
    if (ids.has(ill.id)) problems.push(`Duplicate illness id: ${ill.id}`);
    ids.add(ill.id);
    for (const s of [...ill.core, ...ill.optional, ...ill.distractors]) {
      if (!SYMPTOM_BY_ID.has(s)) problems.push(`${ill.id}: unknown symptom ${s}`);
    }
    for (const a of [
      ...ill.correctActions,
      ...ill.acceptableActions,
      ...ill.harmfulActions,
      ...ill.unnecessaryActions,
    ]) {
      if (!ACTION_BY_ID.has(a)) problems.push(`${ill.id}: unknown care action ${a}`);
    }
    for (const l of ill.lookAlikes) {
      if (!ILLNESS_BY_ID.has(l)) problems.push(`${ill.id}: unknown look-alike ${l}`);
    }
    for (const v of ill.vocabulary) {
      if (!getTerm(v)) problems.push(`${ill.id}: unknown vocabulary ${v}`);
    }
    if (!ill.vitals[ill.ageGroups[0] ?? 'adult']) {
      problems.push(`${ill.id}: missing vitals for its first age group`);
    }
    if (ill.correctActions.length === 0) problems.push(`${ill.id}: no correct care actions`);
    if (Object.values(ill.teaching).some((t) => !t.trim())) {
      problems.push(`${ill.id}: incomplete teaching content`);
    }
  }
  return problems;
}

export const DEPARTMENTS = Array.from(new Set(ILLNESSES.map((i) => i.department))).sort();

export const DEPARTMENT_LABEL: Record<string, string> = {
  general: 'General Medicine',
  respiratory: 'Respiratory',
  endocrine: 'Endocrine',
  ent: 'Ear, Nose & Throat',
  allergy: 'Allergy',
  gi: 'Digestive',
  surgery: 'Surgery',
  firstaid: 'First Aid',
  skin: 'Skin',
  pediatrics: 'Pediatrics',
  neuro: 'Neurology',
  eye: 'Eye',
  cardiac: 'Cardiac',
};
