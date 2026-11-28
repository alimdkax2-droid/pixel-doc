import type { PlayerSave } from '../types';
import { getRank } from '../core/store';

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  check: (save: PlayerSave) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_case', name: 'First Shift', description: 'Complete your first patient case.', icon: '🩺', check: (s) => s.casesCompleted >= 1 },
  { id: 'five_cases', name: 'Ward Regular', description: 'Complete 5 patient cases.', icon: '🏥', check: (s) => s.casesCompleted >= 5 },
  { id: 'ten_cases', name: 'Trusted Hands', description: 'Complete 10 patient cases.', icon: '🥼', check: (s) => s.casesCompleted >= 10 },
  { id: 'three_star', name: 'Star Doctor', description: 'Earn 3 stars on any case.', icon: '⭐', check: (s) => Object.values(s.bestScores).some((v) => v >= 90) },
  { id: 's_rank', name: 'Calibrated', description: 'Score 95+ on a case.', icon: '🎯', check: (s) => Object.values(s.bestScores).some((v) => v >= 95) },
  { id: 'steady_hands', name: 'Steady Hands', description: 'Score 60+ in the CPR Dojo.', icon: '❤️‍🔥', check: (s) => s.cprBest >= 60 },
  { id: 'wordsmith', name: 'Wordsmith', description: 'Collect 10 dictionary words.', icon: '📖', check: (s) => s.words.length >= 10 },
  { id: 'collector', name: 'Illness Collector', description: 'Discover 8 different illnesses.', icon: '🦠', check: (s) => s.discovered.length >= 8 },
  { id: 'resident', name: 'Promoted', description: 'Reach Resident rank.', icon: '🎓', check: (s) => getRank(s.xp).index >= 1 },
  { id: 'decorator', name: 'Cozy Clinic', description: 'Buy a clinic decoration.', icon: '🪴', check: (s) => s.ownedItems.length >= 1 },
];
