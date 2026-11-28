import { describe, expect, it } from 'vitest';
import { ILLNESSES, validateKnowledgeBase, getIllness } from '../src/data/kb';
import { createRng, pick, shuffle } from '../src/core/rng';
import { buildCase } from '../src/systems/caseBuilder';
import type { CaseRequest } from '../src/types';

describe('knowledge base', () => {
  it('has no broken references', () => {
    expect(validateKnowledgeBase()).toEqual([]);
  });

  it('contains a useful starter library', () => {
    expect(ILLNESSES.length).toBeGreaterThanOrEqual(18);
    for (const ill of ILLNESSES) {
      expect(ill.teaching.simple.length).toBeGreaterThan(20);
      expect(ill.correctActions.length).toBeGreaterThan(0);
      expect(ill.harmfulActions.length).toBeGreaterThan(0);
      expect(ill.examFindings.length).toBeGreaterThan(0);
    }
  });
});

describe('seeded rng', () => {
  it('is deterministic', () => {
    const a = createRng(12345);
    const b = createRng(12345);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it('shuffle keeps every item', () => {
    const rng = createRng(7);
    const input = ['a', 'b', 'c', 'd', 'e'];
    const out = shuffle(rng, input);
    expect(out.sort()).toEqual([...input].sort());
    expect(pick(rng, input)).toBeTruthy();
  });
});

describe('case builder', () => {
  it('is deterministic for the same seed', () => {
    const req: CaseRequest = { seed: 4242, difficulty: 2, mode: 'normal' };
    const a = buildCase(req);
    const b = buildCase(req);
    expect(a.illnessId).toBe(b.illnessId);
    expect(a.patient.name).toBe(b.patient.name);
    expect(a.vitals).toEqual(b.vitals);
    expect(a.diagnosisOptions).toEqual(b.diagnosisOptions);
  });

  it('builds 100 valid, playable cases across difficulties', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const difficulty = ((seed % 5) + 1) as 1 | 2 | 3 | 4 | 5;
      const c = buildCase({ seed, difficulty, mode: 'normal' });
      const ill = getIllness(c.illnessId);
      expect(ill).toBeTruthy();
      expect(c.diagnosisOptions).toContain(c.illnessId);
      expect(new Set(c.diagnosisOptions).size).toBe(c.diagnosisOptions.length);
      expect(c.diagnosisOptions.length).toBeGreaterThanOrEqual(4);
      expect(c.keyClueIds.length).toBeGreaterThan(0);
      expect(c.clues.some((clue) => clue.source === 'observation')).toBe(true);
      expect(c.clues.some((clue) => clue.source === 'tool')).toBe(true);
      expect(c.careOptions.length).toBeGreaterThanOrEqual(5);
      for (const id of c.correctCare) expect(c.careOptions).toContain(id);
      for (const id of c.harmfulCare) expect(c.careOptions).toContain(id);
      const [temp] = c.vitals.temp;
      expect(temp).toBeGreaterThan(34);
      expect(temp).toBeLessThan(42);
      expect(c.patient.name.length).toBeGreaterThan(1);
      expect(c.interview.length).toBe(5);
      expect(c.patient.complaint.length).toBeGreaterThan(5);
    }
  });

  it('respects a forced illness', () => {
    const c = buildCase({ seed: 9, difficulty: 2, mode: 'normal', forcedIllnessId: 'mild_asthma' });
    expect(c.illnessId).toBe('mild_asthma');
  });

  it('builds a playable case for every KB illness, age group and seed', () => {
    for (const ill of ILLNESSES) {
      for (const ageGroup of ill.ageGroups) {
        for (const seed of [11, 4242]) {
          const c = buildCase({
            seed,
            difficulty: Math.min(5, ill.difficulty) as 1 | 2 | 3 | 4 | 5,
            mode: 'normal',
            forcedIllnessId: ill.id,
          });
          expect(c.illnessId, `${ill.id} @${seed}`).toBe(ill.id);
          expect(c.clues.length, `${ill.id} clues`).toBeGreaterThan(0);
          expect(c.diagnosisOptions, `${ill.id} options`).toContain(ill.id);
          expect(new Set(c.diagnosisOptions).size, `${ill.id} unique options`).toBe(c.diagnosisOptions.length);
          expect(c.correctCare.length, `${ill.id} care`).toBeGreaterThan(0);
          expect(c.examFindings.length, `${ill.id} findings`).toBeGreaterThan(0);
        }
        // Every declared age group must have a vitals band.
        expect(ill.vitals[ageGroup], `${ill.id} vitals ${ageGroup}`).toBeTruthy();
      }
    }
  });
});
