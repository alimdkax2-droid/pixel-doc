# Audio Checklist

## Implemented

- ✅ **Gesture unlock** — `TAP TO START` calls `audio.unlock()`; a global first-interaction listener also unlocks best-effort.
- ✅ **Procedural chiptune engine** — no audio files; Web Audio oscillators + noise drums.
- ✅ **Nine loopable tracks** (all channels exactly 32 sixteenth-note steps; unit-tested):
  - `title` (92 BPM, hopeful)
  - `hub` (96 BPM, cozy)
  - `exam` (84 BPM, calm)
  - `codered` (138 BPM, urgent)
  - `shop` (100 BPM, playful)
  - `cpr110` (110 BPM, kick on every beat)
  - `victory` (120 BPM)
  - `mystery` (88 BPM)
  - `ward` (104 BPM)
- ✅ **Scene → music map** (`SCENE_MUSIC`) with crossfades (~400 ms gain ramps).
- ✅ **20 SFX**: click, hover, back, confirm, error, coin, gem, xp, levelup, success, fail, tool, heartbeat, siren, star, whoosh, blip, camera, unlock, medal.
- ✅ **Mute + separate music/SFX volumes**, persisted in settings and applied live.
- ✅ **Tab-hidden pause** (AudioContext suspend/resume).
- ✅ **Reduced-motion / sound-off** — all information is also visual (toasts, numbers, flashes, report text).
- ✅ **Ducking API** (`audio.duck(true/false)`) available for dialogue/voice (not used by a voice track yet).
- ✅ **CPR metronome** — 110 BPM track starts with the session; live BPM/target stats are visual.
- ✅ **Reward audio** — star, coin, gem, level-up, medal.

## Verified

- Browser verification confirmed audio unlock occurs after a real click and no console errors are produced by the audio graph.
- Unit test asserts every track pattern length is 32 and note→frequency conversion is correct.
- No audio files, network audio requests or third-party audio SDKs are used.

## Not implemented / limitations

- ⛔ Real recorded music or voice acting (procedural only).
- ⛔ Volume ducking during Learn Panel speech (speechSynthesis is independent of the music bus).
- ⛔ OS silent-switch detection is browser-dependent.
- ⛔ No dedicated ambient loops per room (one hub theme).
- ⛔ No sound-cue captions beyond toasts/visual stats.
- 🟡 Safari/iOS may require a second gesture; the settings “Test sound” button is provided.
