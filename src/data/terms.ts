import type { TermDef } from '../types';

/** Kid-friendly medical dictionary. Collected words appear in the Library. */
export const TERMS: TermDef[] = [
  {
    id: 'symptom',
    term: 'Symptom',
    simple: 'Something the patient feels or that you can notice, like a cough or a fever.',
    detailed: 'Symptoms are clues. A sign is something you can observe (like a rash), while a symptom is something the patient reports (like pain).',
    didYouKnow: 'Doctors group clues into “symptom clusters” to spot patterns.',
  },
  {
    id: 'vital_signs',
    term: 'Vital signs',
    simple: 'Numbers that show how well the body is working: pulse, breathing, temperature and oxygen.',
    detailed: 'Vital signs are measured together. One unusual number can be normal (like a fast pulse after running), so always compare with the whole picture.',
    didYouKnow: 'Your pulse can change with fever, fear, exercise or dehydration.',
  },
  {
    id: 'pulse',
    term: 'Pulse',
    simple: 'How many times your heart beats in one minute.',
    detailed: 'You can feel a pulse at the wrist or neck. Children normally have faster pulses than adults. Counting for 15 seconds and multiplying by 4 is a quick estimate.',
    didYouKnow: 'A newborn’s heart can beat more than twice as fast as an adult’s.',
  },
  {
    id: 'temperature',
    term: 'Temperature',
    simple: 'How hot the body is. Around 37 °C is normal for most people.',
    detailed: 'Body temperature is controlled by the brain. A temperature of 38 °C or higher is a fever. How the patient looks and behaves matters too.',
    didYouKnow: 'A fever is a response, not an illness on its own.',
  },
  {
    id: 'oxygen_saturation',
    term: 'Oxygen saturation (SpO₂)',
    simple: 'How much oxygen your red blood cells are carrying, shown as a percentage.',
    detailed: 'A pulse oximeter shines light through a fingertip. Most healthy people are at 95% or above. Lower values can mean the lungs need help.',
    didYouKnow: 'Cold fingers can make a pulse oximeter read poorly.',
  },
  {
    id: 'respiration',
    term: 'Respiration',
    simple: 'Breathing: taking in oxygen and breathing out carbon dioxide.',
    detailed: 'Doctors count breaths per minute. Fast breathing can be an early warning sign of infection or asthma.',
    didYouKnow: 'Children breathe faster than adults because their bodies need more oxygen for their size.',
  },
  {
    id: 'diagnosis',
    term: 'Diagnosis',
    simple: 'The name a doctor gives to the illness after looking at all the clues.',
    detailed: 'A diagnosis is a careful explanation of symptoms, examination findings and tests. Doctors often start with a “differential” — a list of possibilities.',
    didYouKnow: 'Two illnesses can share the same symptoms, which is why tests exist.',
  },
  {
    id: 'differential',
    term: 'Differential diagnosis',
    simple: 'A shortlist of illnesses that could explain the clues.',
    detailed: 'Doctors compare the shortlist and look for clues that fit one illness better than the others. Ruling options out is part of reasoning.',
    didYouKnow: 'A good differential includes common illnesses and dangerous “can’t miss” ones.',
  },
  {
    id: 'triage',
    term: 'Triage',
    simple: 'Sorting patients by how urgently they need help.',
    detailed: 'Triage makes sure the most unwell patients are seen first. It uses vital signs, appearance and the main complaint.',
    didYouKnow: 'Emergency departments use colour codes to show priority.',
  },
  {
    id: 'dehydration',
    term: 'Dehydration',
    simple: 'The body does not have enough water.',
    detailed: 'Vomiting, diarrhea, fever and heat can all cause fluid loss. Signs include thirst, dry mouth, dark urine and dizziness. Oral rehydration helps in many mild cases.',
    didYouKnow: 'Thirst is often a late sign — the body is already low on fluid.',
  },
  {
    id: 'asthma',
    term: 'Asthma',
    simple: 'A condition where the breathing tubes get narrow and wheezy.',
    detailed: 'Asthma makes airways sensitive. Triggers like cold air, pollen or exercise can cause wheeze, cough and chest tightness. A reliever inhaler relaxes the muscles around the airways.',
    didYouKnow: 'Asthma is about the airways, not the lungs’ air sacs.',
  },
  {
    id: 'airway',
    term: 'Airway',
    simple: 'The path air takes from your mouth and nose to your lungs.',
    detailed: 'Keeping the airway open is the first priority in any emergency. That is why the first steps are Danger, Response, Shout, Airway, Breathing.',
    didYouKnow: 'The airway is about as wide as your little finger in a small child.',
  },
  {
    id: 'wheeze_term',
    term: 'Wheeze',
    simple: 'A whistling sound made when air squeezes through narrow breathing tubes.',
    detailed: 'Wheezing is common in asthma and some infections. A person who is wheezing and cannot speak in full sentences needs urgent help.',
    didYouKnow: 'Wheeze is heard most often when breathing out.',
  },
  {
    id: 'inflammation',
    term: 'Inflammation',
    simple: 'The body’s reaction to injury or infection: redness, heat, swelling and pain.',
    detailed: 'Inflammation brings blood and immune cells to a problem area. It is helpful, but too much can cause symptoms like a sore throat or swollen joint.',
    didYouKnow: 'The four classic signs are redness, heat, swelling and pain.',
  },
  {
    id: 'virus',
    term: 'Virus',
    simple: 'A tiny germ that can only multiply inside living cells.',
    detailed: 'Many colds and flu are caused by viruses. Antibiotics do not kill viruses, which is why they are not given for every sore throat.',
    didYouKnow: 'A virus is much smaller than a bacterium.',
  },
  {
    id: 'bacteria',
    term: 'Bacteria',
    simple: 'Tiny living germs. Some are helpful, and some cause infections.',
    detailed: 'Some infections, like strep throat, are caused by bacteria. A doctor can test for them and decide whether antibiotics are needed.',
    didYouKnow: 'Your gut is home to trillions of helpful bacteria.',
  },
  {
    id: 'antibiotic',
    term: 'Antibiotic',
    simple: 'A medicine that treats some bacterial infections. It does not work on viruses.',
    detailed: 'Antibiotics must be prescribed for the right infection. Using leftovers or sharing them can be harmful and helps bacteria become resistant.',
    didYouKnow: 'Antibiotic resistance is one of the biggest health challenges in the world.',
  },
  {
    id: 'immune_system',
    term: 'Immune system',
    simple: 'The body’s defence team against germs.',
    detailed: 'The immune system remembers germs it has met, which is how vaccines help. Fever and swollen glands are signs it is working.',
    didYouKnow: 'Your immune system can “remember” a germ for many years.',
  },
  {
    id: 'allergen',
    term: 'Allergen',
    simple: 'Something harmless that the body mistakes for a danger, like pollen or dust.',
    detailed: 'Allergies cause sneezing, itchy eyes or a rash. Avoiding the allergen and washing away pollen helps. Severe allergic reactions need urgent help.',
    didYouKnow: 'Pollen counts are often highest on warm, windy mornings.',
  },
  {
    id: 'glucose',
    term: 'Glucose',
    simple: 'A type of sugar that your body uses for energy.',
    detailed: 'Blood glucose rises after eating and is controlled by insulin. Too low (hypoglycemia) causes shakiness; too high can cause thirst and frequent urination.',
    didYouKnow: 'The brain uses a lot of glucose — about one fifth of the body’s energy.',
  },
  {
    id: 'insulin',
    term: 'Insulin',
    simple: 'A hormone that helps sugar move from the blood into cells.',
    detailed: 'Insulin is made by the pancreas. In type 1 diabetes the body cannot make enough, so glucose builds up in the blood.',
    didYouKnow: 'Insulin was first used to treat diabetes more than 100 years ago.',
  },
  {
    id: 'hypoglycemia',
    term: 'Hypoglycemia',
    simple: 'Blood sugar that is too low.',
    detailed: 'Low blood sugar can cause shakiness, sweating, confusion and hunger. If the person is awake and can swallow, fast sugar helps; then recheck.',
    didYouKnow: '“Hypo” means low and “glycemia” means sugar in the blood.',
  },
  {
    id: 'appendicitis',
    term: 'Appendicitis',
    simple: 'Inflammation of the appendix, a small pouch in the tummy.',
    detailed: 'Pain often starts near the belly button and moves to the lower right. It is a medical emergency because the appendix can burst.',
    didYouKnow: 'The appendix may help store helpful gut bacteria.',
  },
  {
    id: 'empathy',
    term: 'Empathy',
    simple: 'Understanding how someone else feels and showing you care.',
    detailed: 'Empathy is a clinical skill. Reassuring a worried patient and asking permission before an exam builds trust and helps them share important clues.',
    didYouKnow: 'Patients often remember how a doctor made them feel as much as what was said.',
  },
  {
    id: 'hand_hygiene_term',
    term: 'Hand hygiene',
    simple: 'Cleaning your hands to stop germs moving from person to person.',
    detailed: 'Wash with soap and water or use hand rub. It is the single most important thing you can do before and after touching a patient.',
    didYouKnow: 'Handwashing can reduce many infections by a huge amount.',
  },
];

const TERM_BY_ID = new Map(TERMS.map((t) => [t.id, t]));

export function getTerm(id: string): TermDef | undefined {
  return TERM_BY_ID.get(id);
}

