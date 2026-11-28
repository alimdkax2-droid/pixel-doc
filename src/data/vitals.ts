import type { AgeGroup, VitalsRange } from '../types';

/** Reference bands — DRAFT for a fictional educational game. */
export const NORMAL_VITALS: Record<AgeGroup, VitalsRange> = {
  infant: { hr: [100, 160], rr: [30, 53], spo2: [95, 100], temp: [36.4, 37.5], bp: [70, 100] },
  toddler: { hr: [90, 150], rr: [22, 37], spo2: [95, 100], temp: [36.4, 37.5], bp: [80, 110] },
  child: { hr: [70, 120], rr: [18, 28], spo2: [95, 100], temp: [36.1, 37.4], bp: [90, 115] },
  teen: { hr: [60, 100], rr: [12, 20], spo2: [95, 100], temp: [36.1, 37.2], bp: [100, 125] },
  adult: { hr: [60, 100], rr: [12, 20], spo2: [95, 100], temp: [36.1, 37.2], bp: [100, 130] },
  elderly: { hr: [60, 100], rr: [12, 22], spo2: [94, 100], temp: [35.8, 37.2], bp: [100, 140] },
};

/** Build age-specific ranges from a compact override, falling back to normal bands. */
export function vitalsFor(
  ageGroups: AgeGroup[],
  override: Partial<Record<AgeGroup, Partial<VitalsRange>>>,
): Partial<Record<AgeGroup, VitalsRange>> {
  const out: Partial<Record<AgeGroup, VitalsRange>> = {};
  for (const ag of ageGroups) {
    const base = NORMAL_VITALS[ag];
    const o = override[ag] ?? {};
    out[ag] = {
      hr: o.hr ?? base.hr,
      rr: o.rr ?? base.rr,
      spo2: o.spo2 ?? base.spo2,
      temp: o.temp ?? base.temp,
      bp: o.bp ?? base.bp,
    };
  }
  return out;
}

export const AGE_LABEL: Record<AgeGroup, string> = {
  infant: 'baby',
  toddler: 'toddler',
  child: 'child',
  teen: 'teen',
  adult: 'adult',
  elderly: 'older adult',
};
