import type { AgeGroup, Department, Severity } from '../types';
import { getIllness } from '../data/kb';

/**
 * Structured Case Studio draft.
 * The model may propose flavor only; it can never change the medical truth in the KB.
 * Generated drafts are DRAFTS until a human reviewer approves them.
 */
export interface CaseDraft {
  id: string;
  title: string;
  illnessId: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  severity: Severity;
  department: Department;
  patient: {
    name: string;
    ageGroup: AgeGroup;
    pronouns: 'she' | 'he' | 'they';
    backstory: string;
    complaint: string;
  };
  learningFocus: string;
  teachingNote: string;
  provider: 'mock' | 'openai-compatible';
  createdAt: string;
  status: 'draft' | 'validated' | 'approved' | 'published' | 'rejected';
  reviewedBy?: string;
  reviewNote?: string;
}

export interface DraftValidation {
  ok: boolean;
  errors: string[];
  warnings: string[];
  draft?: CaseDraft;
}

const AGE_GROUPS: AgeGroup[] = ['infant', 'toddler', 'child', 'teen', 'adult', 'elderly'];
const PRONOUNS = ['she', 'he', 'they'];
const FORBIDDEN_MEDICAL = [
  /(?:^|\s)\d+\s?(?:mg|ml|mcg|g)\b/i,
  /\b(?:prescribe|dose|dosage)\b/i,
  /\b(?:diagnose yourself|self-diagnose|you have)\b/i,
];
const MAX_TEXT = 400;

function text(value: unknown, field: string, min: number, max: number, errors: string[]): string {
  if (typeof value !== 'string') {
    errors.push(`${field} must be text`);
    return '';
  }
  const t = value.trim();
  if (t.length < min) errors.push(`${field} is too short`);
  if (t.length > max) errors.push(`${field} is too long (max ${max})`);
  if (/<[^>]*>/.test(t)) errors.push(`${field} must not contain HTML`);
  for (const bad of FORBIDDEN_MEDICAL) {
    if (bad.test(t)) errors.push(`${field} appears to contain medical instructions or dosing`);
  }
  return t;
}

export function validateCaseDraft(input: unknown): DraftValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!input || typeof input !== 'object') return { ok: false, errors: ['Draft must be an object'], warnings };
  const raw = input as Record<string, unknown>;
  const patientRaw = (raw.patient ?? {}) as Record<string, unknown>;

  const title = text(raw.title, 'title', 3, 80, errors);
  const illnessId = typeof raw.illnessId === 'string' ? raw.illnessId : '';
  const illness = getIllness(illnessId);
  if (!illness) errors.push(`illnessId must reference a curated KB entry (got "${illnessId}")`);

  const difficultyNum = Number(raw.difficulty);
  if (!Number.isInteger(difficultyNum) || difficultyNum < 1 || difficultyNum > 5) {
    errors.push('difficulty must be an integer 1–5');
  }
  const difficulty = (Number.isInteger(difficultyNum) && difficultyNum >= 1 && difficultyNum <= 5
    ? difficultyNum
    : illness?.difficulty ?? 2) as 1 | 2 | 3 | 4 | 5;

  const ageGroupRaw = typeof patientRaw.ageGroup === 'string' ? patientRaw.ageGroup : '';
  const ageGroup = (AGE_GROUPS.includes(ageGroupRaw as AgeGroup) ? ageGroupRaw : 'child') as AgeGroup;
  if (!AGE_GROUPS.includes(ageGroupRaw as AgeGroup)) errors.push('patient.ageGroup must be a valid age group');
  if (illness && !illness.ageGroups.includes(ageGroup)) {
    errors.push(`age group ${ageGroup} is not approved for ${illness.name}`);
  }

  const name = text(patientRaw.name, 'patient.name', 2, 24, errors);
  const backstory = text(patientRaw.backstory, 'patient.backstory', 8, MAX_TEXT, errors);
  const complaint = text(patientRaw.complaint, 'patient.complaint', 6, 200, errors);
  const learningFocus = text(raw.learningFocus, 'learningFocus', 4, 160, errors);
  const teachingNote = text(raw.teachingNote, 'teachingNote', 10, MAX_TEXT, errors);

  const pronounsRaw = typeof patientRaw.pronouns === 'string' ? patientRaw.pronouns : 'they';
  const pronouns = (PRONOUNS.includes(pronounsRaw) ? pronounsRaw : 'they') as 'she' | 'he' | 'they';
  if (!PRONOUNS.includes(pronounsRaw)) warnings.push('patient.pronouns defaulted to "they"');

  const severityRaw = typeof raw.severity === 'string' ? raw.severity : 'moderate';
  const severity = (['mild', 'moderate', 'severe'].includes(severityRaw) ? severityRaw : 'moderate') as Severity;
  if (!['mild', 'moderate', 'severe'].includes(severityRaw)) warnings.push('severity defaulted to "moderate"');

  const provider = raw.provider === 'openai-compatible' ? 'openai-compatible' : 'mock';
  const statusRaw = typeof raw.status === 'string' ? raw.status : 'draft';
  const allowedStatus = ['draft', 'validated', 'approved', 'published', 'rejected'];
  const status = (allowedStatus.includes(statusRaw) ? statusRaw : 'draft') as CaseDraft['status'];
  if (status === 'published') errors.push('A generated draft cannot be published directly; it must pass review first.');

  if (!illness) return { ok: false, errors, warnings };

  const draft: CaseDraft = {
    id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id.slice(0, 80) : `draft_${Date.now().toString(36)}`,
    title: title || `${illness.name} — patient case`,
    illnessId,
    difficulty,
    severity,
    department: illness.department,
    patient: { name, ageGroup, pronouns, backstory, complaint },
    learningFocus: learningFocus || `Recognise ${illness.name}`,
    teachingNote: teachingNote || illness.teaching.simple,
    provider,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    status: status === 'published' ? 'validated' : status,
  };

  return { ok: errors.length === 0, errors, warnings, draft: errors.length === 0 ? draft : undefined };
}

/** Build a deterministic, clearly-labelled draft from a curated KB entry (mock provider). */
export function makeMockDraft(seed: number, illnessId?: string): CaseDraft {
  const kb = (illnessId ? getIllness(illnessId) : undefined) ?? getIllness('common_cold');
  if (!kb) throw new Error('Knowledge base unavailable');
  const names = ['Nora', 'Idris', 'Mina', 'Pavel', 'Amina', 'Theo', 'Layla', 'Kenji'];
  const name = names[Math.abs(seed) % names.length] ?? 'Nora';
  return {
    id: `draft_${seed}`,
    title: `${kb.name} — new patient story`,
    illnessId: kb.id,
    difficulty: kb.difficulty,
    severity: seed % 3 === 0 ? 'mild' : 'moderate',
    department: kb.department,
    patient: {
      name,
      ageGroup: kb.ageGroups[0] ?? 'child',
      pronouns: seed % 2 === 0 ? 'she' : 'they',
      backstory: `A new fictional patient created for the ward. Trigger: ${kb.triggers[0] ?? 'a normal day'}.`,
      complaint: kb.interview.onset,
    },
    learningFocus: `Recognise ${kb.name} and choose safe, approved care.`,
    teachingNote: kb.teaching.simple,
    provider: 'mock',
    createdAt: new Date().toISOString(),
    status: 'draft',
  };
}

