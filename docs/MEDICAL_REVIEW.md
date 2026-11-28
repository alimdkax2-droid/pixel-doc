# Medical Review Gate

**Status: ALL CONTENT IS DRAFT.** Pixel Doc is an educational simulation. No entry in this repository has been signed off by a qualified clinician.

## Rules enforced in the build

1. Every KB entry carries `reviewStatus: 'draft'` and is displayed as draft/educational fiction.
2. No doses, mg/ml values, prescription instructions or “you have…” language anywhere in player content.
3. The Admin Studio validator rejects dosing/prescription language, unknown illness ids, unapproved age groups, HTML and direct publication.
4. Harmful actions exist only as teaching foils and trigger a safety pause. They are never presented as correct.
5. Emergency content always teaches “call emergency services first”; the CPR Dojo carries a persistent disclaimer.
6. No real-person diagnosis. The game never asks players to enter their own symptoms or health data.
7. The player game is fully playable with AI disabled; model output cannot alter the medical truth of a case.
8. Patient cases are fictional. No real names, images or personal data are used.

## Content requiring sign-off

| Area | Count | Reviewer needed |
|---|---|---|
| Illness entries (`src/data/illnesses/*.ts`) | 25 | Physician + paediatric nurse/paramedic |
| Symptom cards (`src/data/symptoms.ts`) | 51 | Clinician |
| Care actions (`src/data/actions.ts`) | 45 | Clinician (especially harmful-action wording) |
| Dictionary (`src/data/terms.ts`) | 25 | Clinician / educator |
| CPR targets and coaching (`src/ui/cpr.ts`) | 1 module | Certified CPR instructor |
| Emergency/urgent cases (ER Bay) | 2 cases | Emergency clinician |
| Vitals reference bands (`src/data/vitals.ts`) | 6 age groups | Paediatric clinician |

## Review checklist (per entry)

- [ ] Illness name and department are correct.
- [ ] Core/optional/distractor symptoms are clinically plausible and age-appropriate.
- [ ] Vitals ranges match the cited guideline and age group.
- [ ] Red flags are complete and worded urgently but calmly.
- [ ] Correct/acceptable/harmful/unnecessary actions are safe and unambiguous.
- [ ] No dosing, prescription or diagnosis of a real person.
- [ ] Teaching text is accurate, readable at grade 5–6 and free of stigma.
- [ ] Prevention and “when to seek help” are correct for the region profile.
- [ ] Sources and `guidelineVersion` recorded.
- [ ] Reviewer name and date recorded; status changed to `reviewed`.

## Sources policy

The KB currently cites generic guidance categories (e.g. “Local Red Cross first-aid guidance”, WHO) as placeholders. Before release, each entry must carry a concrete source and guideline version. Region-specific variants (e.g. emergency number) must be selected at onboarding and displayed on first-aid cards.

## Safety escalation language

- Worst outcome in-game: “The patient needs to be taken to a specialist hospital.” No death, no graphic injury.
- Real emergency instruction is always “call your local emergency number first”.
- The game must never encourage a player to perform a real procedure based on fictional content.
