import type { CaseStats, Confidence, PatientCase, ToolId } from '../types';
import { clamp } from '../core/rng';

export interface ScoreInput {
  patientCase: PatientCase;
  foundClueIds: string[];
  toolsUsed: ToolId[];
  toolCluesFound: string[];
  diagnosisId: string | null;
  attempts: number;
  confidence: Confidence;
  treatmentPicks: string[];
  empathyActions: string[];
  hintsUsed: number;
  harmfulPicks: number;
  unnecessaryPicks: number;
  interviewClues: number;
}

export interface CareGrade {
  matchedCorrect: number;
  matchedAcceptable: number;
  harmful: string[];
  unnecessary: string[];
  orderOk: boolean;
}

const EMPATHY_ACTIONS = new Set(['introduce', 'reassure', 'ask_permission', 'wash_hands']);

export function gradeCare(patientCase: PatientCase, picks: string[]): CareGrade {
  const harmful = picks.filter((p) => patientCase.harmfulCare.includes(p));
  const unnecessary = picks.filter((p) => patientCase.unnecessaryCare.includes(p));
  const matchedCorrect = picks.filter((p) => patientCase.correctCare.includes(p)).length;
  const matchedAcceptable = picks.filter((p) => patientCase.acceptableCare.includes(p)).length;
  let orderOk = true;
  if (patientCase.orderMatters) {
    const pickedCorrect = picks.filter((p) => patientCase.correctCare.includes(p));
    const expected = patientCase.correctCare.filter((p) => pickedCorrect.includes(p));
    orderOk = pickedCorrect.every((p, i) => p === expected[i]);
  }
  return { matchedCorrect, matchedAcceptable, harmful, unnecessary, orderOk };
}

export function computeScore(input: ScoreInput): CaseStats {
  const pc = input.patientCase;
  const keyTotal = Math.max(1, pc.keyClueIds.length);
  const foundKey = new Set(input.foundClueIds.filter((id) => pc.keyClueIds.includes(id))).size;
  const relevantTools = Array.from(new Set(pc.examFindings.map((f) => f.tool)));
  const usedRelevant = relevantTools.filter((t) => input.toolsUsed.includes(t)).length;
  const toolRatio = relevantTools.length === 0 ? 1 : usedRelevant / relevantTools.length;

  const examScore = clamp((foundKey / keyTotal) * 70 + toolRatio * 30, 0, 100);

  const correct = input.diagnosisId === pc.illnessId;
  let diagnosisScore = correct ? (input.attempts <= 1 ? 100 : 60) : 0;
  if (correct) {
    if (input.confidence === 'fairly') diagnosisScore *= 0.95;
    if (input.confidence === 'unsure') diagnosisScore *= 0.85;
  }

  const care = gradeCare(pc, input.treatmentPicks);
  const correctTotal = Math.max(1, Math.min(3, pc.correctCare.length));
  const matched = Math.min(3, care.matchedCorrect);
  let treatmentScore =
    clamp(matched / correctTotal, 0, 1) * 70 +
    (care.orderOk ? 20 : 0) +
    (care.harmful.length === 0 ? 10 : 0);
  if (care.harmful.length > 0) treatmentScore = Math.min(treatmentScore, 40);
  treatmentScore = clamp(treatmentScore, 0, 100);

  const empathyCount = input.empathyActions.filter((a) => EMPATHY_ACTIONS.has(a)).length;
  const bedsideScore = clamp(35 + empathyCount * 15 + Math.min(10, input.interviewClues * 5), 0, 100);
  const efficiencyScore = clamp(100 - input.hintsUsed * 10 - input.unnecessaryPicks * 5, 0, 100);

  const score = Math.round(
    0.35 * diagnosisScore +
    0.2 * examScore +
    0.25 * treatmentScore +
    0.1 * bedsideScore +
    0.1 * efficiencyScore,
  );
  const stars: 1 | 2 | 3 = score >= 90 ? 3 : score >= 70 ? 2 : 1;
  const sRank = stars === 3 && input.hintsUsed === 0 && correct && input.confidence === 'certain';

  return {
    score,
    stars,
    diagnosisScore: Math.round(diagnosisScore),
    examScore: Math.round(examScore),
    treatmentScore: Math.round(treatmentScore),
    bedsideScore: Math.round(bedsideScore),
    efficiencyScore: Math.round(efficiencyScore),
    keyCluesFound: foundKey,
    keyCluesTotal: pc.keyClueIds.length,
    hintsUsed: input.hintsUsed,
    harmfulActions: care.harmful.length,
    empathyActions: input.empathyActions,
    correctDiagnosis: correct,
    confidence: input.confidence,
    sRank,
  };
}

const BASE_XP = [40, 60, 90, 130, 180];
const BASE_COINS = [15, 25, 40, 60, 90];

export interface CaseReward {
  xp: number;
  coins: number;
  gems: number;
  stars: 1 | 2 | 3;
  failed: boolean;
  rankUpAvailable: boolean;
}

export function computeReward(
  difficulty: 1 | 2 | 3 | 4 | 5,
  stats: CaseStats,
  opts: { retry: boolean; firstTime: boolean },
): CaseReward {
  const baseXp = BASE_XP[difficulty - 1] ?? 40;
  const baseCoins = BASE_COINS[difficulty - 1] ?? 15;
  const failed = !stats.correctDiagnosis;
  let xp = Math.round(baseXp * (0.4 + (0.6 * stats.score) / 100) * (opts.retry ? 0.6 : 1));
  let coins = Math.round(baseCoins * (0.5 + (0.5 * stats.score) / 100));
  let gems = (stats.sRank ? 2 : stats.stars === 3 ? 1 : 0) + (opts.firstTime && stats.correctDiagnosis ? 1 : 0);
  if (failed) {
    xp = Math.round(xp * 0.5);
    coins = 5;
    gems = 0;
  }
  return { xp, coins, gems, stars: stats.stars, failed, rankUpAvailable: false };
}

export function gradeLabel(score: number): string {
  if (score >= 90) return 'Outstanding';
  if (score >= 75) return 'Great work';
  if (score >= 60) return 'Good effort';
  return 'Keep learning';
}

export function normalTextFor(value: number, low: number, high: number): 'ok' | 'borderline' | 'abnormal' {
  if (value >= low && value <= high) return 'ok';
  if (value < low * 0.9 || value > high * 1.12) return 'abnormal';
  return 'borderline';
}
