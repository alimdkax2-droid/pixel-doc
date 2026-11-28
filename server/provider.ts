import { ILLNESSES, getIllness } from '../src/data/kb';
import { makeMockDraft, validateCaseDraft, type CaseDraft } from '../src/systems/validation';
import { providerName } from './state';

/**
 * Provider adapter. The API key is read only from the server environment.
 * The model may rewrite flavour fields; it may never alter the curated medical truth.
 */
export async function providerDraft(illnessId: string, seed: number): Promise<CaseDraft> {
  const kb = getIllness(illnessId) ?? ILLNESSES[0];
  if (!kb) throw new Error('Knowledge base unavailable');
  const base = makeMockDraft(seed, kb.id);
  if (providerName() === 'mock') return base;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(`${process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1'}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ''}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
        temperature: 0.7,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: [
              'You write FICTIONAL patient flavour for a children’s educational game.',
              'You may ONLY rewrite: patient.name, patient.backstory, patient.complaint, learningFocus, teachingNote, title.',
              'You must not invent medical facts, symptoms, diagnoses, treatments, doses, or vital signs.',
              'illnessId must stay exactly as given. Output JSON only.',
              'Never address the player’s own health. No HTML. No dosing. Max 400 characters per text field.',
            ].join(' '),
          },
          {
            role: 'user',
            content: JSON.stringify({
              task: 'Write a warm, age-appropriate fictional patient story for this approved case.',
              illnessId: kb.id,
              illnessName: kb.name,
              approvedAgeGroups: kb.ageGroups,
              approvedComplaint: kb.interview.onset,
              approvedTeaching: kb.teaching.simple,
              schema: {
                title: 'string 3-80',
                illnessId: kb.id,
                difficulty: kb.difficulty,
                severity: 'mild|moderate|severe',
                patient: { name: 'string 2-24', ageGroup: kb.ageGroups[0], pronouns: 'she|he|they', backstory: 'string', complaint: 'string' },
                learningFocus: 'string',
                teachingNote: 'string',
              },
            }),
          },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Provider HTTP ${res.status}`);
    const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = json.choices?.[0]?.message?.content;
    if (!content) throw new Error('Provider returned no content');
    const parsed = JSON.parse(content) as Record<string, unknown>;
    const patientRaw = (parsed.patient ?? {}) as Record<string, unknown>;
    const ageGroup = kb.ageGroups.includes(patientRaw.ageGroup as never) ? patientRaw.ageGroup : base.patient.ageGroup;
    const merged: Record<string, unknown> = {
      ...base,
      ...parsed,
      id: `draft_${seed}`,
      illnessId: kb.id,
      difficulty: kb.difficulty,
      department: kb.department,
      provider: 'openai-compatible',
      status: 'draft',
      createdAt: new Date().toISOString(),
      patient: { ...base.patient, ...patientRaw, ageGroup },
    };
    const check = validateCaseDraft(merged);
    if (!check.ok || !check.draft) throw new Error(`Provider draft failed validation: ${check.errors.join('; ')}`);
    return check.draft;
  } finally {
    clearTimeout(timeout);
  }
}
