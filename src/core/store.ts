import type { CaseStats, PlayerSave, PlayerSettings, RankId } from '../types';
import { clamp } from './rng';

const SAVE_KEY = 'pixel-doc.save.v3';

export const DEFAULT_SETTINGS: PlayerSettings = {
  musicVolume: 0.55,
  sfxVolume: 0.7,
  muted: false,
  reduceMotion: false,
  textScale: 1,
  dyslexiaFont: false,
  soundCues: true,
};

export const DEFAULT_SAVE: PlayerSave = {
  version: 3,
  createdAt: new Date().toISOString(),
  xp: 0,
  coins: 40,
  gems: 1,
  mastery: {},
  discovered: [],
  words: ['symptom', 'pulse'],
  casesCompleted: 0,
  bestScores: {},
  achievements: [],
  ownedItems: [],
  settings: { ...DEFAULT_SETTINGS },
  cprBest: 0,
  cprSessions: 0,
  endless: null,
  unlockedChapters: 1,
  publishedDrafts: [],
  quizStreak: 0,
};

export const RANKS: { id: RankId; name: string; xp: number; blurb: string }[] = [
  { id: 'intern', name: 'Intern', xp: 0, blurb: 'Learning the basics of the ward.' },
  { id: 'resident', name: 'Resident', xp: 250, blurb: 'Trusted with the ER bay and pediatrics.' },
  { id: 'attending', name: 'Attending', xp: 750, blurb: 'Running your own cases with confidence.' },
  { id: 'specialist', name: 'Specialist', xp: 1600, blurb: 'Solving the hospital’s hardest mysteries.' },
  { id: 'chief', name: 'Chief of Medicine', xp: 2800, blurb: 'Leading the whole hospital.' },
];

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function load(): PlayerSave {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return clone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    return {
      ...clone(DEFAULT_SAVE),
      ...parsed,
      version: 3,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      mastery: { ...(parsed.mastery ?? {}) },
      bestScores: { ...(parsed.bestScores ?? {}) },
      publishedDrafts: Array.isArray(parsed.publishedDrafts) ? parsed.publishedDrafts : [],
      discovered: Array.isArray(parsed.discovered) ? parsed.discovered : [],
      words: Array.isArray(parsed.words) ? parsed.words : DEFAULT_SAVE.words,
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
    };
  } catch {
    return clone(DEFAULT_SAVE);
  }
}

let state: PlayerSave = load();
const listeners = new Set<(s: PlayerSave) => void>();

function save(): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode). The game still works for this session.
  }
}

function notify(): void {
  save();
  for (const fn of listeners) fn(state);
}

export function subscribe(fn: (s: PlayerSave) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState(): Readonly<PlayerSave> {
  return state;
}

export function update(mutator: (s: PlayerSave) => void): void {
  mutator(state);
  notify();
}

export function getRank(xp = state.xp): { id: RankId; name: string; index: number; nextXp: number | null } {
  let index = 0;
  for (let i = 0; i < RANKS.length; i++) {
    const r = RANKS[i];
    if (r && xp >= r.xp) index = i;
  }
  const rank = RANKS[index] ?? RANKS[0];
  const next = RANKS[index + 1];
  return {
    id: rank?.id ?? 'intern',
    name: rank?.name ?? 'Intern',
    index,
    nextXp: next ? next.xp : null,
  };
}

export function rankAtLeast(needed: RankId): boolean {
  const order: RankId[] = ['intern', 'resident', 'attending', 'specialist', 'chief'];
  return getRank().index >= order.indexOf(needed);
}

export interface Reward {
  xp?: number;
  coins?: number;
  gems?: number;
}

export function grantReward(reward: Reward): void {
  update((s) => {
    s.xp += Math.max(0, Math.round(reward.xp ?? 0));
    s.coins += Math.max(0, Math.round(reward.coins ?? 0));
    s.gems += Math.max(0, Math.round(reward.gems ?? 0));
  });
}
export function spendCoins(amount: number): boolean {
  if (state.coins < amount) return false;
  update((s) => {
    s.coins -= amount;
  });
  return true;
}

export function spendGems(amount: number): boolean {
  if (state.gems < amount) return false;
  update((s) => {
    s.gems -= amount;
  });
  return true;
}

export function applySettings(partial: Partial<PlayerSettings>): void {
  update((s) => {
    s.settings = { ...s.settings, ...partial };
  });
  applySettingsToDocument();
}

export function applySettingsToDocument(): void {
  const root = document.documentElement;
  const s = state.settings;
  root.style.setProperty('--text-scale', String(s.textScale));
  root.classList.toggle('reduce-motion', s.reduceMotion);
  root.classList.toggle('dyslexia-font', s.dyslexiaFont);
  root.dataset.textScale = String(s.textScale);
}

export function recordCaseResult(
  illnessId: string,
  stats: CaseStats,
  reward: Reward,
  isFirstDiscovery: boolean,
): void {
  update((s) => {
    s.xp += Math.max(0, Math.round(reward.xp ?? 0));
    s.coins += Math.max(0, Math.round(reward.coins ?? 0));
    s.gems += Math.max(0, Math.round(reward.gems ?? 0));
    s.casesCompleted += 1;
    if (!s.discovered.includes(illnessId)) s.discovered.push(illnessId);
    const prevBest = s.bestScores[illnessId] ?? 0;
    if (stats.score > prevBest) s.bestScores[illnessId] = stats.score;
    const current = s.mastery[illnessId] ?? 0;
    if (stats.score >= 80) s.mastery[illnessId] = clamp(current + 1, 0, 5);
    else if (stats.score < 55) s.mastery[illnessId] = clamp(current - 1, 0, 5);
    if (isFirstDiscovery && !s.achievements.includes('first_case')) {
      s.achievements.push('first_case');
    }
  });
}

export function discoverWord(id: string): boolean {
  if (state.words.includes(id)) return false;
  update((s) => {
    s.words.push(id);
  });
  return true;
}

export function discoverWords(ids: string[]): string[] {
  const fresh: string[] = [];
  update((s) => {
    for (const id of ids) {
      if (!s.words.includes(id)) {
        s.words.push(id);
        fresh.push(id);
      }
    }
  });
  return fresh;
}

export function unlockAchievement(id: string): boolean {
  if (state.achievements.includes(id)) return false;
  update((s) => {
    s.achievements.push(id);
  });
  return true;
}

export function ownItem(id: string): boolean {
  return state.ownedItems.includes(id);
}

export function addOwnedItem(id: string): void {
  if (state.ownedItems.includes(id)) return;
  update((s) => {
    s.ownedItems.push(id);
  });
}

export function setEndlessRun(run: PlayerSave['endless']): void {
  update((s) => {
    s.endless = run;
  });
}

export function setCprResult(score: number): { isBest: boolean } {
  let isBest = false;
  update((s) => {
    s.cprSessions += 1;
    if (score > s.cprBest) {
      s.cprBest = score;
      isBest = true;
    }
    if (score >= 60 && !s.achievements.includes('steady_hands')) s.achievements.push('steady_hands');
  });
  return { isBest };
}

export function addPublishedDraft(draft: PlayerSave['publishedDrafts'][number]): void {
  update((s) => {
    if (!s.publishedDrafts.some((d) => d.id === draft.id)) s.publishedDrafts.push(draft);
  });
}

export function resetProgress(): void {
  state = clone(DEFAULT_SAVE);
  state.createdAt = new Date().toISOString();
  notify();
  applySettingsToDocument();
}

export function exportSave(): string {
  return JSON.stringify(state, null, 2);
}

