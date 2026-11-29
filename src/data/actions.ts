import type { CareActionDef } from '../types';

/**
 * Conceptual educational care actions. No doses, no prescriptions.
 * Harmful actions exist only to teach safe decision-making in a fictional case.
 * Copy is deliberately short: each card is a decision, not an essay.
 */
export const CARE_ACTIONS: CareActionDef[] = [
  { id: 'introduce', label: 'Introduce yourself', kind: 'immediate', icon: '👋', detail: 'Say who you are. It builds trust.' },
  { id: 'reassure', label: 'Reassure the patient', kind: 'immediate', icon: '🤝', detail: 'A calm voice helps them feel safe.' },
  { id: 'ask_permission', label: 'Ask before touching', kind: 'immediate', icon: '🫱', detail: 'Respect comes first.' },
  { id: 'wash_hands', label: 'Wash your hands', kind: 'immediate', icon: '🧼', detail: 'Clean hands stop germs.' },
  { id: 'sit_upright', label: 'Sit them upright', kind: 'immediate', icon: '🪑', detail: 'Makes breathing easier.' },
  { id: 'keep_calm', label: 'Coach calm breathing', kind: 'immediate', icon: '🌬️', detail: 'Slow breaths lower panic.' },
  { id: 'check_swallow', label: 'Check they can swallow', kind: 'immediate', icon: '👀', detail: 'Only feed someone awake and able to swallow.' },
  { id: 'rest', label: 'Rest', kind: 'advice', icon: '🛏️', detail: 'Energy to recover.' },
  { id: 'fluids', label: 'Offer fluids', kind: 'advice', icon: '💧', detail: 'Small, frequent sips.' },
  { id: 'ors', label: 'Oral rehydration drink', kind: 'advice', icon: '🥤', detail: 'Replaces water and salts.' },
  { id: 'cool_water', label: 'Cool the skin with water', kind: 'immediate', icon: '🚿', detail: 'Cool water soothes. Never ice on skin.' },
  { id: 'cold_pack', label: 'Cold pack wrapped in cloth', kind: 'immediate', icon: '🧊', detail: 'Reduces swelling.' },
  { id: 'clean_wound', label: 'Clean the cut gently', kind: 'immediate', icon: '🩹', detail: 'Rinse, then cover.' },
  { id: 'pressure_cover', label: 'Gentle pressure and cover', kind: 'immediate', icon: '🩸', detail: 'Stops a small cut bleeding.' },
  { id: 'hand_hygiene', label: 'Practice hand hygiene', kind: 'advice', icon: '🧴', detail: 'Protects the patient and others.' },
  { id: 'stay_home', label: 'Stay home while unwell', kind: 'advice', icon: '🏠', detail: 'Stops infection spreading.' },
  { id: 'avoid_trigger', label: 'Avoid the trigger', kind: 'advice', icon: '🌾', detail: 'Less pollen, fewer symptoms.' },
  { id: 'wash_face', label: 'Rinse face and eyes', kind: 'advice', icon: '😌', detail: 'Removes pollen.' },
  { id: 'dark_quiet', label: 'Rest in a dark, quiet room', kind: 'advice', icon: '🌙', detail: 'Less light and noise.' },
  { id: 'screen_break', label: 'Take a screen break', kind: 'advice', icon: '📵', detail: 'Water and stretches help.' },
  { id: 'inhaler', label: 'Reliever inhaler as prescribed', kind: 'medicine', icon: '💨', detail: 'Only the patient’s own plan.' },
  { id: 'monitor_breathing', label: 'Monitor breathing and oxygen', kind: 'immediate', icon: '📈', detail: 'Watch while they rest.' },
  { id: 'fast_sugar', label: 'Fast sugar if safe to swallow', kind: 'medicine', icon: '🧃', detail: 'Raises low sugar quickly.' },
  { id: 'recheck_sugar', label: 'Recheck blood sugar', kind: 'immediate', icon: '🔁', detail: 'After 10–15 minutes.' },
  { id: 'pain_relief_advised', label: 'Pain relief as advised', kind: 'medicine', icon: '💊', detail: 'A clinician decides. No doses here.' },
  { id: 'dont_scratch', label: 'Keep cool, do not scratch', kind: 'advice', icon: '🙅', detail: 'Scratching risks infection.' },
  { id: 'loose_clothes', label: 'Loosen tight clothing', kind: 'immediate', icon: '👕', detail: 'Helps the body cool.' },
  { id: 'cool_shade', label: 'Move to shade and cool', kind: 'immediate', icon: '🌳', detail: 'Out of the sun.' },
  { id: 'refer_doctor', label: 'Refer to a doctor', kind: 'referral', icon: '🩺', detail: 'Some cases need a test or prescription.' },
  { id: 'refer_hospital', label: 'Urgent hospital review', kind: 'referral', icon: '🏥', detail: 'Safest step when red flags appear.' },
  { id: 'call_emergency', label: 'Call emergency services', kind: 'referral', icon: '🚨', detail: 'First priority in a real emergency.' },
  { id: 'give_food_unconscious', label: 'Food or drink while unconscious', kind: 'medicine', icon: '⛔', detail: 'Dangerous: could choke.' },
  { id: 'ignore_symptoms', label: 'Ignore the symptoms', kind: 'advice', icon: '⛔', detail: 'Warning signs get worse.' },
  { id: 'exercise_more', label: 'Exercise to burn off sugar', kind: 'advice', icon: '⛔', detail: 'Can make low sugar worse.' },
  { id: 'ice_directly', label: 'Ice directly on skin', kind: 'immediate', icon: '⛔', detail: 'Damages skin. Wrap it.' },
  { id: 'scratch_blisters', label: 'Scratch the blisters', kind: 'advice', icon: '⛔', detail: 'Breaks skin, lets germs in.' },
  { id: 'rub_eye', label: 'Rub the itchy eye', kind: 'advice', icon: '⛔', detail: 'Spreads infection.' },
  { id: 'hold_breath', label: 'Hold your breath', kind: 'advice', icon: '⛔', detail: 'Does not help. Raises panic.' },
  { id: 'antibiotics_self', label: 'Take leftover antibiotics', kind: 'medicine', icon: '⚠️', detail: 'Never use leftovers.' },
  { id: 'cough_syrup', label: 'Give cough syrup', kind: 'medicine', icon: '🍯', detail: 'Rarely needed, can harm children.' },
  { id: 'press_fracture', label: 'Press hard on the injury', kind: 'immediate', icon: '⚠️', detail: 'Can cause more damage.' },
  { id: 'delay_help', label: 'Wait and see', kind: 'advice', icon: '⚠️', detail: 'Some signs need help now.' },
  { id: 'warm_compress_burn', label: 'Butter or cream on a burn', kind: 'immediate', icon: '⚠️', detail: 'Traps heat. Use cool water.' },
  { id: 'keep_examining', label: 'Keep examining while they struggle', kind: 'immediate', icon: '⚠️', detail: 'Stop and get help.' },
  { id: 'send_home_alone', label: 'Send them home alone', kind: 'referral', icon: '⚠️', detail: 'Stay with a trusted adult.' },
];

const BY_ID = new Map(CARE_ACTIONS.map((a) => [a.id, a]));

export function getAction(id: string): CareActionDef {
  return (
    BY_ID.get(id) ?? {
      id,
      label: id.replaceAll('_', ' '),
      kind: 'advice',
      icon: '•',
      detail: 'An educational care choice.',
    }
  );
}
