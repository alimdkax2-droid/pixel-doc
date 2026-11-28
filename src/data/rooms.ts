import type { RoomDef } from '../types';

/**
 * Hub rooms. The hub draws each one as its own animated pixel-art interior
 * (see `src/render/roomScene.ts`) arranged as a three-floor cross-section.
 * `floor` 3 is the top floor; within a floor the array order is left to right.
 */
export const ROOMS: RoomDef[] = [
  // 3F — learning & collection
  { id: 'ward', name: 'Endless Ward', subtitle: 'Seeded shift runs', blurb: 'Three-patient runs, new every seed', icon: '🛏️', rankRequired: 'intern', floor: 3, accent: 'teal' },
  { id: 'library', name: 'Library', subtitle: 'Collection & dictionary', blurb: 'Every illness you have met', icon: '📚', rankRequired: 'intern', floor: 3, accent: 'gold' },
  { id: 'shop', name: 'Penny’s Corner', subtitle: 'Clinic decor', blurb: 'Cosmetics bought with coins', icon: '🛍️', rankRequired: 'intern', floor: 3, accent: 'violet' },
  // 2F — clinical work
  { id: 'exam', name: 'Exam Room 1', subtitle: 'One patient case', blurb: 'Observe, examine, diagnose', icon: '🩺', rankRequired: 'intern', floor: 2, accent: 'blue' },
  { id: 'er', name: 'ER Bay', subtitle: 'Fast thinking', blurb: 'Urgent cases — unlocks at Resident', icon: '🚑', rankRequired: 'resident', floor: 2, accent: 'red' },
  { id: 'academy', name: 'Academy', subtitle: 'First-aid practice', blurb: 'Cuts, burns and colds', icon: '🎓', rankRequired: 'intern', floor: 2, accent: 'green' },
  // 1F — front of house
  { id: 'reception', name: 'Reception', subtitle: 'Missions & shift', blurb: 'Pick today’s shift', icon: '🛎️', rankRequired: 'intern', floor: 1, accent: 'teal' },
  { id: 'cpr', name: 'CPR Dojo', subtitle: 'Keep the beat', blurb: 'Rhythm training with real timing', icon: '❤️‍🔥', rankRequired: 'intern', floor: 1, accent: 'pink' },
];

export const FLOOR_LABEL: Record<1 | 2 | 3, string> = {
  3: '3F · Learn',
  2: '2F · Clinics',
  1: '1F · Lobby',
};
