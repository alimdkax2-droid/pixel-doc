import { describe, expect, it } from 'vitest';
import { makeMockDraft, validateCaseDraft } from '../src/systems/validation';
import { TRACKS } from '../src/core/tracks';
import { noteToFreq } from '../src/core/audio';

describe('case studio validation', () => {
  it('accepts a mock draft from the KB', () => {
    const draft = makeMockDraft(42, 'influenza');
    const result = validateCaseDraft(draft);
    expect(result.ok).toBe(true);
    expect(result.draft?.illnessId).toBe('influenza');
    expect(result.draft?.status).toBe('draft');
    expect(result.draft?.department).toBe('general');
  });

  it('rejects an unknown illness', () => {
    const draft = { ...makeMockDraft(1), illnessId: 'made_up_disease' };
    const result = validateCaseDraft(draft);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('illnessId');
  });

  it('rejects dosing and prescription language', () => {
    const draft = makeMockDraft(2, 'common_cold');
    draft.teachingNote = 'Give 500 mg of paracetamol and prescribe antibiotics.';
    const result = validateCaseDraft(draft);
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('dosing') || e.includes('medical instructions'))).toBe(true);
  });

  it('rejects direct publication', () => {
    const draft = { ...makeMockDraft(3), status: 'published' };
    const result = validateCaseDraft(draft);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('cannot be published directly');
  });

  it('rejects an unapproved age group for the illness', () => {
    const draft = makeMockDraft(4, 'ear_infection');
    draft.patient.ageGroup = 'elderly';
    const result = validateCaseDraft(draft);
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('not approved');
  });
});

describe('audio tracks', () => {
  it('every track has 32-step patterns (seamless loops)', () => {
    for (const track of Object.values(TRACKS)) {
      for (const channel of track.channels) {
        expect(channel.pattern.length).toBe(32);
      }
      expect(track.bpm).toBeGreaterThan(40);
    }
  });

  it('converts notes to frequencies', () => {
    expect(noteToFreq('A4')).toBeCloseTo(440, 2);
    expect(noteToFreq('C4')).toBeCloseTo(261.63, 1);
    expect(noteToFreq('C5')).toBeCloseTo(523.25, 1);
    expect(noteToFreq('bad')).toBe(440);
  });
});
