import type { Mission } from '../types';
import { todayKey } from '../core/rng';

export function daySeed(): number {
  return Number(todayKey().replaceAll('-', '')) % 100000;
}

export function academyMission(): Mission {
  const seed = 77100 + (new Date().getDate() % 10);
  return {
    id: `academy_${seed}`,
    seed,
    typeId: 'quick_check',
    title: 'Academy: First Aid',
    description: 'Practise everyday first-aid cases: a small cut, sunburn and a cold. Real skills, gentle stakes.',
    difficulty: 1,
    objectives: [{ id: 'cases', label: 'Complete first-aid cases', target: 3, icon: '🎓' }],
    caseRequests: [
      { seed: seed + 1, difficulty: 1, mode: 'normal', forcedIllnessId: 'minor_cut' },
      { seed: seed + 2, difficulty: 1, mode: 'normal', forcedIllnessId: 'sunburn' },
      { seed: seed + 3, difficulty: 1, mode: 'normal', forcedIllnessId: 'common_cold' },
    ],
    modifierIds: [],
    rewardCoins: 25,
    rewardGems: 0,
    rewardXp: 70,
    estimatedMinutes: 6,
  };
}

export function erMission(): Mission {
  const seed = 55000 + (new Date().getDate() % 20);
  return {
    id: `er_${seed}`,
    seed,
    typeId: 'quick_check',
    title: 'ER Bay: Urgent Cases',
    description: 'An asthma attack and a low-blood-sugar case. Stabilise first, then reason. Call-for-help choices matter.',
    difficulty: 2,
    objectives: [{ id: 'safe_cases', label: 'Handle urgent cases safely', target: 2, icon: '🚑' }],
    caseRequests: [
      { seed: seed + 1, difficulty: 2, mode: 'emergency', forcedIllnessId: 'asthma_attack' },
      { seed: seed + 2, difficulty: 2, mode: 'emergency', forcedIllnessId: 'hypoglycemia' },
    ],
    modifierIds: [],
    rewardCoins: 45,
    rewardGems: 1,
    rewardXp: 120,
    estimatedMinutes: 7,
  };
}

export function missionCard(mission: Mission): string {
  return `
    <article class="mission-card">
      <div class="mission-card__stripe"></div>
      <div class="mission-card__body">
        <div class="mission-card__top">
          <span class="chip chip--teal">${mission.typeId.replaceAll('_', ' ')}</span>
          <span class="mission-card__diff" aria-label="difficulty ${mission.difficulty}">${'★'.repeat(mission.difficulty)}</span>
        </div>
        <h3>${mission.title}</h3>
        <p>${mission.description}</p>
        <ul class="mission-card__objectives">
          ${mission.objectives.map((o) => `<li><span>${o.icon}</span>${o.label} <b>${o.target}</b></li>`).join('')}
        </ul>
        <div class="mission-card__meta">
          <span>⏱ ~${mission.estimatedMinutes} min</span>
          <span>🪙 ${mission.rewardCoins}</span>
          ${mission.rewardGems ? `<span>💎 ${mission.rewardGems}</span>` : ''}
          <span>⚡ ${mission.rewardXp} XP</span>
        </div>
        <button class="btn btn--primary btn--full" data-mission="${mission.id}">Start shift →</button>
      </div>
    </article>
  `;
}

export function departmentIcon(d: string): string {
  const map: Record<string, string> = {
    general: '🩺', respiratory: '🫁', endocrine: '🧪', ent: '👂', allergy: '🌾',
    gi: '🍽️', firstaid: '🩹', skin: '🧴', pediatrics: '🧒', neuro: '🧠',
    eye: '👁️', cardiac: '❤️', surgery: '🏥',
  };
  return map[d] ?? '🩺';
}

export function nextMilestone(cases: number): string {
  const next = (Math.floor(cases / 5) + 1) * 5;
  return `<p class="progress-card__next"><span>🎁</span> <b>${next - cases} more case${next - cases === 1 ? '' : 's'}</b> until a clinic decoration token</p>`;
}

export const DR_BYTE_TIPS = [
  '“Start with what you can see. Then ask the patient what you cannot.”',
  '“A diagnosis is a story that explains all the clues — not just the loudest one.”',
  '“Ask permission before you touch a patient. Trust is part of medicine.”',
  '“If the numbers look scary, check the patient, not only the monitor.”',
  '“Viruses do not need antibiotics. Choosing not to prescribe is care too.”',
  '“Fast breathing in a child is a warning light. Count it, then act.”',
];
