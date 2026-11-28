# 3–4 Minute Demo Script

Run `npm run dev` and open `http://127.0.0.1:5180/` in Chrome at 1440×900. Use a fresh profile (or Settings → Delete everything) for the cleanest demo.

| Time | Action | What to say |
|---|---|---|
| 0:00 | Title screen | “Pixel Doc is a cozy pixel-art medical RPG where young learners become doctors. Original chiptune starts after a gesture.” |
| 0:15 | Click **TAP TO START** | “The hub is a living cross-section of Pixel General Hospital — rooms unlock with rank, NPCs move, the day/night tint follows the clock.” |
| 0:30 | Click **Exam Room 1** | “A seeded patient case. Every case is generated from a clinician-review-gated knowledge base — AI can flavour the story, never the medicine.” |
| 0:45 | Tap 2 hotspots | “Observation clues enter the chart and the Learn Panel explains the science at the moment of curiosity.” |
| 1:05 | Interview → ask a question + one bedside action | “Empathy is scored. Asking permission and reassuring the patient are clinical skills.” |
| 1:20 | Examine → thermometer (and stethoscope if time) | “Tools produce real values and findings. Abnormal vitals are marked with icon + colour, never colour alone.” |
| 1:40 | Diagnose → link a clue → choose diagnosis + confidence | “The differential board teaches calibration: certainty changes the reward.” |
| 2:00 | Care → pick 2–3 safe actions → finish | “Harmful choices trigger a safety pause. No doses, no prescriptions.” |
| 2:15 | Results screen | “Stars, score breakdown, XP/coins/gems, learned-today bullets, new dictionary words and a retrieval quiz.” |
| 2:35 | Ward → show a mission card and resume state | “Endless Ward: deterministic seeded missions, visible objectives, rewards granted once.” |
| 2:50 | CPR Dojo → start → tap 10 times | “A real rhythm trainer: 110 BPM guide, live BPM, target percentage and a medal report.” |
| 3:10 | Settings → Admin Case Studio → login `pixeldoc-demo` | “The model proposes; the rules decide. Draft → validated → named human approval → publish. Keys stay server-side.” |
| 3:30 | Generate → validate → approve → publish | “It is now available as a Studio Case mission in the ward — but only because a human approved it.” |
| 3:50 | Back to hub | “Offline-playable, local-only progress, no ads, no trackers, no manipulative retention.” |

## Reliability checklist

- [x] Fresh save / Intern rank (no missing unlocks).
- [x] Studio demo password available when `ADMIN_PASSWORD` is unset.
- [x] Mock provider works with no API key and no internet.
- [x] No console errors in the verified flow.
- [x] Audio starts only after a click; mute control in HUD.
- [x] Reduced motion and text scale tested.
- [x] Mobile 390×844 tested (no page-level horizontal scroll).
- [x] Saved Studio draft fallback: the mock provider is deterministic and always available.
- [x] No secret appears in the page or built assets.
