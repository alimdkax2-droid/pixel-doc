import type { Illness } from '../../types';
import { vitalsFor } from '../vitals';

/** Pediatrics cases. Fictional educational content (DRAFT). */
export const PEDS_ILLNESSES: Illness[] = [
  {
    id: 'chickenpox',
    name: 'Chickenpox',
    department: 'pediatrics',
    difficulty: 2,
    canEscalate: false,
    ageGroups: ['toddler', 'child', 'teen'],
    core: ['rash', 'blisters', 'fever', 'tiredness'],
    optional: ['headache', 'hunger'],
    distractors: ['ear_pain', 'burning_urination'],
    vitals: vitalsFor(['toddler', 'child', 'teen'], {
      toddler: { temp: [37.8, 39.0], hr: [100, 140] },
      child: { temp: [37.8, 39.0], hr: [85, 120] },
    }),
    triggers: ['a classmate had chickenpox', 'a family trip', 'no chickenpox vaccine yet'],
    lookAlikes: ['allergic_rhinitis'],
    redFlags: ['trouble_breathing', 'confusion', 'severe_pain'],
    correctActions: ['stay_home', 'dont_scratch', 'fluids', 'hand_hygiene'],
    acceptableActions: ['reassure', 'pain_relief_advised', 'refer_doctor'],
    harmfulActions: ['scratch_blisters', 'ignore_symptoms', 'antibiotics_self'],
    unnecessaryActions: ['cough_syrup'],
    orderMatters: false,
    examFindings: [
      { tool: 'thermometer', label: 'Temperature 38.2 °C', detail: 'A mild fever with the rash.', readout: '38.2 °C', symptomId: 'fever' },
      { tool: 'penlight', label: 'Spots at different stages', detail: 'Some new spots, some blisters and some crusts at the same time.', symptomId: 'blisters' },
      { tool: 'pulse', label: 'Pulse 108 bpm', detail: 'Fast, as expected with fever.', readout: '108 bpm' },
      { tool: 'pulseox', label: 'SpO₂ 98%', detail: 'Oxygen is normal.', readout: '98%' },
    ],
    interview: {
      onset: 'The spots started on my chest two days ago and now they are everywhere.',
      history: 'I have not had chickenpox before. My friend had it last week.',
      habits: 'I go to school. I have been tired and itchy.',
      allergies: 'None.',
      feelings: 'I am itchy and hot. Some spots hurt when I scratch them.',
    },
    keyInterview: ['onset', 'history'],
    teaching: {
      simple: 'Chickenpox causes an itchy rash with blisters and a mild fever. Stay home, keep skin cool, do not scratch, and see a doctor if you are worried.',
      detailed: 'Chickenpox is caused by the varicella-zoster virus and is very contagious until the blisters crust over. Spots appear in waves, so you can see new spots, blisters and crusts together. Keep the skin cool and nails short; avoid scratching to prevent infection. Seek medical advice for breathing difficulty, severe pain, or a very unwell child.',
      didYouKnow: 'Chickenpox and shingles are caused by the same virus.',
    },
    vocabulary: ['virus', 'immune_system', 'symptom'],
    bodySystem: 'skin',
    bodyMapRegion: 'skin',
    prevention: ['chickenpox vaccine', 'stay home while contagious', 'hand hygiene'],
    whenToSeekHelp: 'Difficulty breathing, severe headache, confusion, or a child who looks very unwell.',
    curriculumTags: ['biology.immune_system', 'health.hygiene'],
    reviewStatus: 'draft',
  },
];
