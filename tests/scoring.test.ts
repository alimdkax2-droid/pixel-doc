import { describe, expect, it } from 'vitest';
import { buildCase } from '../src/systems/caseBuilder';
import { computeReward, computeScore, gradeCare } from '../src/systems/scoring';

const patientCase = buildCase({ seed: 101, difficulty: 2, mode: 'normal', forcedIllnessId: 'influenza' });

describe('care grading', () => {
  it('detects correct, harmful and order', () => {
    const grade = gradeCare(patientCase, [...patientCase.correctCare.slice(0, 2)]);
    expect(grade.matchedCorrect).toBe(2);
    expect(grade.harmful).toEqual([]);
    expect(grade.orderOk).toBe(true);
  });

  it('flags harmful actions', () => {
    const harmful = patientCase.harmfulCare[0];
    expect(harmful).toBeTruthy();
    const grade = gradeCare(patientCase, [harmful!]);
    expect(grade.harmful).toContain(harmful);
  });
});

describe('case scoring', () => {
  it('gives a perfect score for a perfect run', () => {
    const stats = computeScore({
      patientCase,
      foundClueIds: patientCase.keyClueIds,
      toolsUsed: Array.from(new Set(patientCase.examFindings.map((f) => f.tool))),
      toolCluesFound: patientCase.clues.filter((c) => c.source === 'tool').map((c) => c.id),
      diagnosisId: patientCase.illnessId,
      attempts: 1,
      confidence: 'certain',
      treatmentPicks: [...patientCase.correctCare],
      empathyActions: ['introduce', 'reassure', 'ask_permission', 'wash_hands'],
      hintsUsed: 0,
      harmfulPicks: 0,
      unnecessaryPicks: 0,
      interviewClues: 2,
    });
    expect(stats.score).toBe(100);
    expect(stats.stars).toBe(3);
    expect(stats.sRank).toBe(true);
    expect(stats.correctDiagnosis).toBe(true);
    expect(stats.keyCluesFound).toBe(patientCase.keyClueIds.length);
  });

  it('caps treatment when a harmful action is used', () => {
    const stats = computeScore({
      patientCase,
      foundClueIds: [],
      toolsUsed: [],
      toolCluesFound: [],
      diagnosisId: patientCase.illnessId,
      attempts: 1,
      confidence: 'certain',
      treatmentPicks: [patientCase.harmfulCare[0] ?? 'ignore_symptoms'],
      empathyActions: [],
      hintsUsed: 0,
      harmfulPicks: 1,
      unnecessaryPicks: 1,
      interviewClues: 0,
    });
    expect(stats.treatmentScore).toBeLessThanOrEqual(40);
    expect(stats.harmfulActions).toBe(1);
    expect(stats.score).toBeLessThan(80);
  });

  it('gives 60 diagnosis points on a retry', () => {
    const stats = computeScore({
      patientCase,
      foundClueIds: patientCase.keyClueIds,
      toolsUsed: [],
      toolCluesFound: [],
      diagnosisId: patientCase.illnessId,
      attempts: 2,
      confidence: 'fairly',
      treatmentPicks: [...patientCase.correctCare],
      empathyActions: ['reassure'],
      hintsUsed: 0,
      harmfulPicks: 0,
      unnecessaryPicks: 0,
      interviewClues: 1,
    });
    expect(stats.diagnosisScore).toBe(57);
    expect(stats.correctDiagnosis).toBe(true);
  });

  it('rewards S-rank with gems and halves a failed case', () => {
    const perfect = computeScore({
      patientCase,
      foundClueIds: patientCase.keyClueIds,
      toolsUsed: Array.from(new Set(patientCase.examFindings.map((f) => f.tool))),
      toolCluesFound: [],
      diagnosisId: patientCase.illnessId,
      attempts: 1,
      confidence: 'certain',
      treatmentPicks: [...patientCase.correctCare],
      empathyActions: ['introduce', 'reassure', 'ask_permission', 'wash_hands'],
      hintsUsed: 0,
      harmfulPicks: 0,
      unnecessaryPicks: 0,
      interviewClues: 2,
    });
    const good = computeReward(2, perfect, { retry: false, firstTime: true });
    expect(good.gems).toBe(3);
    expect(good.xp).toBeGreaterThan(0);
    expect(good.coins).toBeGreaterThan(0);

    const failed = computeReward(2, { ...perfect, correctDiagnosis: false }, { retry: false, firstTime: false });
    expect(failed.failed).toBe(true);
    expect(failed.coins).toBe(5);
    expect(failed.gems).toBe(0);
  });
});
