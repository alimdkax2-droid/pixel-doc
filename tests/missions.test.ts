import { describe, expect, it } from 'vitest';
import { generateMission, validateMission, startRun, applyCaseToRun, missionComplete } from '../src/systems/missions';
import { buildCase } from '../src/systems/caseBuilder';
import { computeScore } from '../src/systems/scoring';
import type { MissionTypeId } from '../src/types';

describe('mission director', () => {
  it('is deterministic for the same seed', () => {
    const a = generateMission(1234, { typeId: 'clue_hunter', runLength: 3, difficulty: 2 });
    const b = generateMission(1234, { typeId: 'clue_hunter', runLength: 3, difficulty: 2 });
    expect(a).toEqual(b);
  });

  it('generates 100 valid seeded missions without invalid references', () => {
    const types: MissionTypeId[] = [
      'quick_check', 'clue_hunter', 'bedside_hero', 'safe_hands',
      'tool_expert', 'differential_detective', 'recovery_route',
    ];
    for (let seed = 1; seed <= 100; seed++) {
      const typeId = types[seed % types.length] ?? 'quick_check';
      const mission = generateMission(seed, {
        typeId,
        runLength: seed % 2 === 0 ? 3 : 5,
        difficulty: ((seed % 5) + 1) as 1 | 2 | 3 | 4 | 5,
      });
      expect(validateMission(mission)).toEqual([]);
      expect(mission.caseRequests.length).toBeGreaterThanOrEqual(3);
      for (const req of mission.caseRequests) {
        const c = buildCase(req);
        expect(c.diagnosisOptions).toContain(c.illnessId);
      }
    }
  });

  it('updates objectives and completes a run exactly once', () => {
    const mission = generateMission(55, { typeId: 'quick_check', runLength: 3, difficulty: 2 });
    let run = startRun(mission);
    expect(run.encounterIndex).toBe(0);
    for (let i = 0; i < mission.caseRequests.length; i++) {
      const c = buildCase(mission.caseRequests[i]!);
      const stats = computeScore({
        patientCase: c,
        foundClueIds: c.keyClueIds,
        toolsUsed: [],
        toolCluesFound: [],
        diagnosisId: c.illnessId,
        attempts: 1,
        confidence: 'certain',
        treatmentPicks: [...c.correctCare],
        empathyActions: ['reassure'],
        hintsUsed: 0,
        harmfulPicks: 0,
        unnecessaryPicks: 0,
        interviewClues: 1,
      });
      run = applyCaseToRun(run, stats, { toolsUsed: [], careSafe: true });
    }
    expect(run.encounterIndex).toBe(3);
    expect(run.completed).toBe(true);
    expect(run.objectiveProgress.cases).toBe(3);
    expect(missionComplete(run, mission)).toBe(true);
  });

  it('never requires content that does not exist', () => {
    const mission = generateMission(77, { typeId: 'tool_expert', runLength: 3, difficulty: 4 });
    for (const req of mission.caseRequests) {
      expect(req.forcedIllnessId).toBeTruthy();
      expect(() => buildCase(req)).not.toThrow();
    }
  });
});
