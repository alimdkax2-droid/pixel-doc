/**
 * Pixel Doc — shared domain types.
 * Medical content in this project is fictional / educational and review-gated.
 * It is never a diagnosis or treatment service for real people.
 */

export type Department =
  | 'general' | 'ent' | 'allergy' | 'gi' | 'neuro' | 'firstaid'
  | 'skin' | 'respiratory' | 'pediatrics' | 'eye' | 'endocrine'
  | 'surgery' | 'cardiac';

export type AgeGroup = 'infant' | 'toddler' | 'child' | 'teen' | 'adult' | 'elderly';
export type Severity = 'mild' | 'moderate' | 'severe';
export type ToolId =
  | 'thermometer' | 'stethoscope' | 'pulse' | 'breathing' | 'penlight' | 'pulseox';
export type BodyRegion =
  | 'face' | 'eyes' | 'skin' | 'chest' | 'hands' | 'posture'
  | 'throat' | 'ear' | 'abdomen' | 'mouth' | 'wound';
export type InterviewCategory = 'onset' | 'history' | 'habits' | 'allergies' | 'feelings';
export type ActionKind = 'immediate' | 'medicine' | 'advice' | 'referral';
export type Confidence = 'unsure' | 'fairly' | 'certain';
export type RankId = 'intern' | 'resident' | 'attending' | 'specialist' | 'chief';

export interface SymptomDef {
  id: string;
  name: string;
  region: BodyRegion;
  simple: string;
  detailed: string;
  doctorTip: string;
  bodySystem: string;
  causes: string[];
}

export interface CareActionDef {
  id: string;
  label: string;
  kind: ActionKind;
  icon: string;
  detail: string;
}

export interface TermDef {
  id: string;
  term: string;
  simple: string;
  detailed: string;
  didYouKnow: string;
}

export interface ExamFinding {
  tool: ToolId;
  label: string;
  detail: string;
  symptomId?: string;
  readout?: string;
}

export interface InterviewAnswers {
  onset: string;
  history: string;
  habits?: string;
  allergies?: string;
  feelings: string;
}

export interface VitalsRange {
  hr: [number, number];
  rr: [number, number];
  spo2: [number, number];
  temp: [number, number];
  bp?: [number, number];
}

export interface Illness {
  id: string;
  name: string;
  department: Department;
  difficulty: 1 | 2 | 3 | 4 | 5;
  canEscalate: boolean;
  ageGroups: AgeGroup[];
  core: string[];
  optional: string[];
  distractors: string[];
  vitals: Partial<Record<AgeGroup, VitalsRange>>;
  triggers: string[];
  lookAlikes: string[];
  redFlags: string[];
  correctActions: string[];
  acceptableActions: string[];
  harmfulActions: string[];
  unnecessaryActions: string[];
  orderMatters: boolean;
  examFindings: ExamFinding[];
  interview: InterviewAnswers;
  keyInterview: InterviewCategory[];
  teaching: { simple: string; detailed: string; didYouKnow: string };
  vocabulary: string[];
  bodySystem: string;
  bodyMapRegion: string;
  prevention: string[];
  whenToSeekHelp: string;
  curriculumTags: string[];
  reviewStatus: 'draft' | 'reviewed';
  lastReviewedBy?: string;
  lastReviewedDate?: string;
}

export interface Clue {
  id: string;
  label: string;
  detail: string;
  region: BodyRegion;
  symptomId: string;
  key: boolean;
  source: 'observation' | 'interview' | 'tool';
  tool?: ToolId;
}

export interface PatientIdentity {
  name: string;
  age: number;
  ageGroup: AgeGroup;
  pronouns: 'she' | 'he' | 'they';
  skin: string;
  hair: string;
  outfit: string;
  accessory: 'none' | 'glasses' | 'headscarf' | 'cap' | 'hearing_aid';
  backstory: string;
  complaint: string;
}

export interface ToolResult {
  tool: ToolId;
  title: string;
  detail: string;
  readout?: string;
  relevant: boolean;
  clueId?: string;
  unsafe?: boolean;
}

export interface InterviewEntry {
  category: InterviewCategory;
  question: string;
  answer: string;
  key: boolean;
}

export interface CasePatient extends PatientIdentity {
  mood: 'worried' | 'hurting' | 'tired' | 'scared' | 'calm';
}

export interface PatientCase {
  id: string;
  seed: number;
  illnessId: string;
  illnessName: string;
  department: Department;
  difficulty: 1 | 2 | 3 | 4 | 5;
  severity: Severity;
  patient: CasePatient;
  clues: Clue[];
  keyClueIds: string[];
  interview: InterviewEntry[];
  examFindings: ExamFinding[];
  vitals: VitalsRange;
  diagnosisOptions: string[];
  careOptions: string[];
  correctCare: string[];
  acceptableCare: string[];
  harmfulCare: string[];
  unnecessaryCare: string[];
  orderMatters: boolean;
  bodySystem: string;
  redFlags: string[];
  source: 'offline' | 'studio';
}

export interface CaseRequest {
  seed: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  department?: Department;
  mode: 'normal' | 'emergency' | 'mystery' | 'daily' | 'studio';
  avoidIllnessIds?: string[];
  weakIllnessIds?: string[];
  forcedIllnessId?: string;
  patientFlavor?: Partial<PatientIdentity>;
  source?: 'offline' | 'studio';
}

export interface DiagnosisPick {
  illnessId: string | null;
  confidence: Confidence;
  attempts: number;
  clueLinks: Record<string, string[]>;
}

export interface CaseStats {
  score: number;
  stars: 1 | 2 | 3;
  diagnosisScore: number;
  examScore: number;
  treatmentScore: number;
  bedsideScore: number;
  efficiencyScore: number;
  keyCluesFound: number;
  keyCluesTotal: number;
  hintsUsed: number;
  harmfulActions: number;
  empathyActions: string[];
  correctDiagnosis: boolean;
  confidence: Confidence;
  sRank: boolean;
}

export interface PlayerSettings {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  reduceMotion: boolean;
  textScale: 1 | 1.15 | 1.3;
  dyslexiaFont: boolean;
  soundCues: boolean;
}

export interface EndlessRun {
  missionId: string;
  seed: number;
  title: string;
  typeId: MissionTypeId;
  encounterIndex: number;
  encounterCount: number;
  illnessIds: string[];
  objectiveProgress: Record<string, number>;
  harmfulCount: number;
  startedAt: number;
  completed: boolean;
  rewarded: boolean;
}

export interface PublishedDraftSummary {
  id: string;
  title: string;
  illnessId: string;
  patientName: string;
  publishedAt: string;
  reviewedBy: string;
}

export interface PlayerSave {
  version: 3;
  createdAt: string;
  xp: number;
  coins: number;
  gems: number;
  mastery: Record<string, number>;
  discovered: string[];
  words: string[];
  casesCompleted: number;
  bestScores: Record<string, number>;
  achievements: string[];
  ownedItems: string[];
  settings: PlayerSettings;
  cprBest: number;
  cprSessions: number;
  endless: EndlessRun | null;
  unlockedChapters: number;
  publishedDrafts: PublishedDraftSummary[];
  quizStreak: number;
}

export type MissionTypeId =
  | 'quick_check' | 'clue_hunter' | 'bedside_hero' | 'safe_hands'
  | 'tool_expert' | 'differential_detective' | 'recovery_route' | 'studio_case';

export interface MissionObjective {
  id: string;
  label: string;
  target: number;
  icon: string;
}

export interface Mission {
  id: string;
  seed: number;
  typeId: MissionTypeId;
  title: string;
  description: string;
  department?: Department;
  difficulty: 1 | 2 | 3 | 4 | 5;
  objectives: MissionObjective[];
  caseRequests: CaseRequest[];
  modifierIds: string[];
  rewardCoins: number;
  rewardGems: number;
  rewardXp: number;
  estimatedMinutes: number;
}

export interface RoomDef {
  id: 'reception' | 'exam' | 'er' | 'cpr' | 'library' | 'shop' | 'academy' | 'ward';
  name: string;
  subtitle: string;
  /** One-line description shown under the room name plate. */
  blurb: string;
  icon: string;
  rankRequired: RankId;
  /** Hospital floor: 3 = top. Used to build the cross-section layout. */
  floor: 1 | 2 | 3;
  accent: 'teal' | 'gold' | 'violet' | 'blue' | 'red' | 'green' | 'pink';
}

