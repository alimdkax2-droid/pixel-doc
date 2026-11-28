import type { CareActionDef } from '../types';

/**
 * Conceptual educational care actions. No doses, no prescriptions.
 * Harmful actions exist only to teach safe decision-making in a fictional case.
 */
export const CARE_ACTIONS: CareActionDef[] = [
  { id: 'introduce', label: 'Introduce yourself', kind: 'immediate', icon: '👋', detail: 'Say who you are and why you are there. It builds trust.' },
  { id: 'reassure', label: 'Reassure the patient', kind: 'immediate', icon: '🤝', detail: 'A calm, kind voice helps the patient feel safe.' },
  { id: 'ask_permission', label: 'Ask permission before touching', kind: 'immediate', icon: '🫱', detail: 'Always ask before an exam. Respecting the patient is part of care.' },
  { id: 'wash_hands', label: 'Wash your hands', kind: 'immediate', icon: '🧼', detail: 'Clean hands are the simplest way to stop germs spreading.' },
  { id: 'sit_upright', label: 'Sit the patient upright', kind: 'immediate', icon: '🪑', detail: 'Sitting upright can make breathing easier.' },
  { id: 'keep_calm', label: 'Stay calm and coach breathing', kind: 'immediate', icon: '🌬️', detail: 'Slow, calm breathing lowers panic during a breathing flare.' },
  { id: 'check_swallow', label: 'Check they are awake and can swallow', kind: 'immediate', icon: '👀', detail: 'Only give food or drink by mouth if the person is awake and can swallow.' },
  { id: 'rest', label: 'Rest', kind: 'advice', icon: '🛏️', detail: 'Rest gives the body energy to recover.' },
  { id: 'fluids', label: 'Offer fluids', kind: 'advice', icon: '💧', detail: 'Small, frequent sips help replace lost fluid.' },
  { id: 'ors', label: 'Use an oral rehydration drink', kind: 'advice', icon: '🥤', detail: 'A rehydration drink replaces water and salts after vomiting or diarrhea.' },
  { id: 'cool_water', label: 'Cool the skin with cool water', kind: 'immediate', icon: '🚿', detail: 'Cool water on a cloth soothes sunburn. Never put ice directly on skin.' },
  { id: 'cold_pack', label: 'Wrap a cold pack in cloth', kind: 'immediate', icon: '🧊', detail: 'A cloth-wrapped cold pack can reduce swelling after a bump.' },
  { id: 'clean_wound', label: 'Clean the cut gently', kind: 'immediate', icon: '🩹', detail: 'Wash hands, rinse gently with clean water, then cover with a clean dressing.' },
  { id: 'pressure_cover', label: 'Apply gentle pressure and cover', kind: 'immediate', icon: '🩸', detail: 'Gentle pressure helps a small cut stop bleeding.' },
  { id: 'hand_hygiene', label: 'Practice hand hygiene', kind: 'advice', icon: '🧴', detail: 'Regular handwashing protects the patient and the people around them.' },
  { id: 'stay_home', label: 'Stay home while unwell', kind: 'advice', icon: '🏠', detail: 'Staying home helps stop infections spreading to others.' },
  { id: 'avoid_trigger', label: 'Avoid the trigger', kind: 'advice', icon: '🌾', detail: 'Keeping away from pollen or dust reduces allergy symptoms.' },
  { id: 'wash_face', label: 'Rinse face and eyes', kind: 'advice', icon: '😌', detail: 'Gentle rinsing removes pollen from the face and eyes.' },
  { id: 'dark_quiet', label: 'Rest in a dark, quiet room', kind: 'advice', icon: '🌙', detail: 'Less light and noise can ease a migraine.' },
  { id: 'screen_break', label: 'Take a screen break', kind: 'advice', icon: '📵', detail: 'A break, water and gentle shoulder stretches help tension headaches.' },
  { id: 'inhaler', label: 'Use the reliever inhaler as prescribed', kind: 'medicine', icon: '💨', detail: 'A reliever inhaler relaxes tight airways. Only use the patient’s own plan.' },
  { id: 'monitor_breathing', label: 'Monitor breathing and oxygen', kind: 'immediate', icon: '📈', detail: 'Watch breathing rate and oxygen while the patient rests.' },
  { id: 'fast_sugar', label: 'Give fast sugar if awake and able to swallow', kind: 'medicine', icon: '🧃', detail: 'Juice or glucose gel raises low blood sugar quickly, but only if swallowing is safe.' },
  { id: 'recheck_sugar', label: 'Rest and recheck blood sugar', kind: 'immediate', icon: '🔁', detail: 'Recheck after 10–15 minutes to make sure the sugar is rising.' },
  { id: 'pain_relief_advised', label: 'Pain relief as advised by a doctor', kind: 'medicine', icon: '💊', detail: 'A caregiver or doctor decides whether pain relief is right. The game never gives doses.' },
  { id: 'dont_scratch', label: 'Keep skin cool and do not scratch', kind: 'advice', icon: '🙅', detail: 'Not scratching lowers the chance of infection.' },
  { id: 'loose_clothes', label: 'Loosen tight clothing', kind: 'immediate', icon: '👕', detail: 'Loose clothing helps the body cool down.' },
  { id: 'cool_shade', label: 'Move to shade and cool down', kind: 'immediate', icon: '🌳', detail: 'Moving out of the sun and cooling the skin helps heat-related symptoms.' },
  { id: 'refer_doctor', label: 'Refer to a doctor for a check', kind: 'referral', icon: '🩺', detail: 'Some illnesses need a doctor’s test or prescription. Referral is good care.' },
  { id: 'refer_hospital', label: 'Arrange urgent hospital review', kind: 'referral', icon: '🏥', detail: 'When red flags appear, urgent medical review is the safest next step.' },
  { id: 'call_emergency', label: 'Call emergency services', kind: 'referral', icon: '🚨', detail: 'In a real emergency, calling emergency services is always the first priority.' },
  { id: 'give_food_unconscious', label: 'Give food or drink while unconscious', kind: 'medicine', icon: '⛔', detail: 'This is dangerous: a person who cannot swallow could choke.' },
  { id: 'ignore_symptoms', label: 'Ignore the symptoms', kind: 'advice', icon: '⛔', detail: 'Ignoring warning signs can let a treatable problem get worse.' },
  { id: 'exercise_more', label: 'Exercise to burn off the sugar', kind: 'advice', icon: '⛔', detail: 'Exercise lowers blood sugar further and can make low sugar worse.' },
  { id: 'ice_directly', label: 'Put ice directly on the skin', kind: 'immediate', icon: '⛔', detail: 'Ice directly on skin can damage it. Wrap it in cloth.' },
  { id: 'scratch_blisters', label: 'Scratch the blisters', kind: 'advice', icon: '⛔', detail: 'Scratching can break skin and let germs in.' },
  { id: 'rub_eye', label: 'Rub the itchy eye', kind: 'advice', icon: '⛔', detail: 'Rubbing can spread infection and irritate the eye more.' },
  { id: 'hold_breath', label: 'Hold your breath during wheezing', kind: 'advice', icon: '⛔', detail: 'Holding your breath does not help narrow airways and can increase panic.' },
  { id: 'antibiotics_self', label: 'Take leftover antibiotics', kind: 'medicine', icon: '⚠️', detail: 'Antibiotics only help some infections and must be prescribed. Never use leftovers.' },
  { id: 'cough_syrup', label: 'Give cough syrup', kind: 'medicine', icon: '🍯', detail: 'Cough syrups are not usually needed for children and can be harmful. Ask a pharmacist or doctor.' },
  { id: 'press_fracture', label: 'Press hard on the painful area', kind: 'immediate', icon: '⚠️', detail: 'Pressing hard on a possible injury can cause more pain and damage.' },
  { id: 'delay_help', label: 'Wait and see for a few days', kind: 'advice', icon: '⚠️', detail: 'Some warning signs need help right away, not later.' },
  { id: 'warm_compress_burn', label: 'Put butter or warm cream on a burn', kind: 'immediate', icon: '⚠️', detail: 'This traps heat. Cool water is the safe first step.' },
  { id: 'keep_examining', label: 'Keep examining while they struggle to breathe', kind: 'immediate', icon: '⚠️', detail: 'Stop and get help when breathing is a struggle.' },
  { id: 'send_home_alone', label: 'Send the patient home alone', kind: 'referral', icon: '⚠️', detail: 'A patient who is unwell should stay with a trusted adult or carer.' },
];

const BY_ID = new Map(CARE_ACTIONS.map((a) => [a.id, a]));

export function getAction(id: string): CareActionDef {
  return (
    BY_ID.get(id) ?? {
      id,
      label: id.replaceAll('_', ' '),
      kind: 'advice',
      icon: '•',
      detail: 'An educational care choice in this fictional case.',
    }
  );
}

