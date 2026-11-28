import type { Track } from './audio';

const _ = null;

/** Fit a motif into exactly 32 sixteenth-note steps. */
const fill32 = (notes: (string | null)[]): (string | null)[] =>
  Array.from({ length: 32 }, (_, i) => notes[i % notes.length] ?? null);

const drums = (motif: (string | null)[], vol: number) => ({ kind: 'drums' as const, vol, pattern: fill32(motif) });
const tone = (wave: 'square' | 'triangle' | 'sawtooth' | 'sine', vol: number, motif: (string | null)[], len = 1) => ({
  kind: 'tone' as const,
  wave,
  vol,
  len,
  pattern: fill32(motif),
});

/** Title: hopeful, curious, a little magical. */
export const TITLE_THEME: Track = {
  id: 'title',
  bpm: 92,
  channels: [
    tone('square', 0.11, ['C5', _, 'E5', _, 'G5', _, 'E5', _, 'A5', _, 'G5', _, 'E5', _, 'D5', _, 'C5', _, 'E5', _, 'G5', _, 'C6', _, 'B5', _, 'G5', _, 'E5', _, _, _], 2),
    tone('triangle', 0.3, ['C3', _, _, _, _, _, _, _, 'A2', _, _, _, _, _, _, _, 'F2', _, _, _, _, _, _, _, 'G2', _, _, _, _, _, _, _], 4),
    tone('triangle', 0.12, ['C4', 'E4', 'G4', 'E4'], 1),
    drums(['k', _, 'h', _, 's', _, 'h', _], 0.16),
  ],
};

/** Hub: warm, cozy, inviting. */
export const HUB_THEME: Track = {
  id: 'hub',
  bpm: 96,
  channels: [
    tone('square', 0.1, ['E5', _, 'G5', _, 'C6', _, 'G5', _, 'A5', _, 'G5', _, 'E5', _, 'D5', _, 'E5', _, 'G5', _, 'D6', _, 'C6', _, 'B5', _, 'G5', _, 'E5', _, _, _], 2),
    tone('triangle', 0.28, ['C3', _, _, _, 'C3', _, _, _, 'A2', _, _, _, 'A2', _, _, _, 'F2', _, _, _, 'F2', _, _, _, 'G2', _, _, _, 'G2', _, _, _], 3),
    tone('triangle', 0.08, ['C4', 'E4', 'G4', 'E4'], 1),
    drums(['k', _, 'h', _, 's', _, 'h', _], 0.14),
  ],
};

/** Exam room: calm, focused. */
export const EXAM_THEME: Track = {
  id: 'exam',
  bpm: 84,
  channels: [
    tone('triangle', 0.2, ['A4', _, _, _, 'C5', _, _, _, 'E5', _, _, _, 'D5', _, _, _, 'C5', _, _, _, 'B4', _, _, _, 'A4', _, _, _, _, _, _, _], 4),
    tone('square', 0.05, ['A3', 'E4', 'A4', 'E4'], 1),
    tone('triangle', 0.26, ['A2', _, _, _, _, _, _, _, 'F2', _, _, _, _, _, _, _, 'G2', _, _, _, _, _, _, _, 'E2', _, _, _, _, _, _, _], 6),
    drums(['h', _, _, _], 0.07),
  ],
};

/** Emergency: urgent but not frightening. */
export const CODE_RED_THEME: Track = {
  id: 'codered',
  bpm: 138,
  channels: [
    tone('square', 0.1, ['A4', _, 'A4', _, 'C5', _, 'B4', _, 'A4', _, 'E4', _, 'G4', _, 'A4', _, 'A4', _, 'A4', _, 'C5', _, 'D5', _, 'E5', _, 'D5', _, 'C5', _, 'B4', _], 1),
    tone('sawtooth', 0.08, ['A2', 'A2', 'A2', 'A2'], 1),
    drums(['k', 'h', 's', 'h'], 0.2),
  ],
};

/** Shop: playful. */
export const SHOP_THEME: Track = {
  id: 'shop',
  bpm: 100,
  channels: [
    tone('square', 0.09, ['G5', _, 'B5', _, 'D6', _, 'B5', _, 'E5', _, 'G5', _, 'B5', _, 'A5', _, 'G5', _, 'B5', _, 'D6', _, 'E6', _, 'D6', _, 'B5', _, 'G5', _, _, _], 2),
    tone('triangle', 0.26, ['G2', _, _, 'D3', _, _, 'G2', _, 'E2', _, _, 'B2', _, _, 'E2', _, 'C2', _, _, 'G2', _, _, 'C2', _, 'D2', _, _, 'A2', _, _, 'D2', _], 2),
    drums(['k', _, 'h', 'h', _, 's', _, 'h'], 0.12),
  ],
};

/** CPR metronome groove, exactly 110 BPM quarter notes. */
export const CPR_THEME: Track = {
  id: 'cpr110',
  bpm: 110,
  channels: [
    drums(['k', _, _, _], 0.28),
    tone('square', 0.06, ['C5', _, 'E5', _], 1),
    tone('triangle', 0.22, ['C3', _, _, _, 'G2', _, _, _], 2),
  ],
};

/** Results: short, bright, celebratory. */
export const VICTORY_THEME: Track = {
  id: 'victory',
  bpm: 120,
  channels: [
    tone('square', 0.12, ['C5', 'E5', 'G5', 'C6', 'G5', 'E5', 'G5', 'C6'], 1),
    tone('triangle', 0.24, ['C3', _, 'G2', _, 'C3', _, 'G2', _, 'F2', _, 'C3', _, 'G2', _, 'C3', _], 2),
    drums(['k', _, 'h', 's'], 0.14),
  ],
};

/** Mystery: curious and slightly sneaky. */
export const MYSTERY_THEME: Track = {
  id: 'mystery',
  bpm: 88,
  channels: [
    tone('triangle', 0.16, ['D4', _, 'F4', _, 'A4', _, _, 'C5', _, 'A4', _, 'F4', _, 'E4', _, _, 'D4', _, 'F4', _, 'A4', _, 'D5', _, 'C5', _, 'A4', _, 'F4', _, _, _], 2),
    tone('sawtooth', 0.05, ['D2', _, _, _, 'D2', _, _, _, 'Bb1', _, _, _, 'Bb1', _, _, _, 'G1', _, _, _, 'G1', _, _, _, 'A1', _, _, _, 'A1', _, _, _], 3),
    drums(['h', _, 'h', 's'], 0.08),
  ],
};

/** Endless Ward: thoughtful, forward-moving. */
export const WARD_THEME: Track = {
  id: 'ward',
  bpm: 104,
  channels: [
    tone('square', 0.08, ['A4', _, 'C5', _, 'E5', _, 'D5', _, 'C5', _, 'B4', _, 'A4', _, 'G4', _, 'A4', _, 'C5', _, 'E5', _, 'G5', _, 'E5', _, 'D5', _, 'C5', _, _, _], 2),
    tone('triangle', 0.24, ['A2', _, _, _, 'F2', _, _, _, 'C3', _, _, _, 'G2', _, _, _, 'A2', _, _, _, 'F2', _, _, _, 'E2', _, _, _, 'E2', _, _, _], 3),
    drums(['k', _, 'h', _, 's', _, 'h', 'h'], 0.13),
  ],
};

export const TRACKS = {
  title: TITLE_THEME,
  hub: HUB_THEME,
  exam: EXAM_THEME,
  codered: CODE_RED_THEME,
  shop: SHOP_THEME,
  cpr110: CPR_THEME,
  victory: VICTORY_THEME,
  mystery: MYSTERY_THEME,
  ward: WARD_THEME,
} as const;

export type TrackId = keyof typeof TRACKS;

/** Single source of truth for scene → music. */
export const SCENE_MUSIC: Record<string, TrackId> = {
  title: 'title',
  hub: 'hub',
  case: 'exam',
  results: 'victory',
  ward: 'ward',
  cpr: 'cpr110',
  shop: 'shop',
  library: 'mystery',
  studio: 'mystery',
  settings: 'hub',
};
