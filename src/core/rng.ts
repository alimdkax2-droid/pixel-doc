/** Tiny shared utilities: seeded randomness, ids, time. */

export interface Rng {
  (): number;
  seed: number;
}

/** Deterministic mulberry32 PRNG. Same seed → same mission/case. */
export function createRng(seed: number): Rng {
  let a = seed >>> 0;
  const fn = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  fn.seed = seed >>> 0;
  return fn as Rng;
}

export function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function randFloat(rng: Rng, min: number, max: number, decimals = 1): number {
  const v = min + rng() * (max - min);
  return Number(v.toFixed(decimals));
}

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  if (arr.length === 0) throw new Error('pick() called with an empty array');
  const item = arr[Math.floor(rng() * arr.length)];
  if (item === undefined) throw new Error('pick() failed');
  return item;
}

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = out[i];
    const b = out[j];
    if (a !== undefined && b !== undefined) {
      out[i] = b;
      out[j] = a;
    }
  }
  return out;
}

export function weightedPick<T>(rng: Rng, items: readonly T[], weight: (item: T) => number): T {
  const weights = items.map((i) => Math.max(0.0001, weight(i)));
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= weights[i] ?? 0;
    if (roll <= 0) {
      const item = items[i];
      if (item !== undefined) return item;
    }
  }
  const last = items[items.length - 1];
  if (last === undefined) throw new Error('weightedPick() called with an empty array');
  return last;
}

export function makeSeed(): number {
  return Math.floor(Math.random() * 2_000_000_000);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}

export function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}
