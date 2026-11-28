# Animation & Interaction Checklist

Legend: ✅ implemented and exercised · 🟡 partial · ⛔ deferred.

## Interaction contract

| State | Status | Evidence |
|---|---|---|
| Idle life | ✅ | Logo shimmer, ECG loop, NPC bob, patient breathing, hotspot pulse, heart beat |
| Hover / focus | ✅ | Pixel buttons lift, room outlines, tool lift, clue chips, focus rings |
| Press | ✅ | Buttons translate down, compress button squash, star/hotspot feedback |
| Success | ✅ | Green feedback, sparkles, coin burst, star slam, confetti, SFX |
| Error / blocked | ✅ | Shake on wrong diagnosis, red toast, locked-room reason, safety gate |
| Disabled / locked | ✅ | Rank-gated rooms/tools, disabled care before diagnosis, tooltips |
| Loading | 🟡 | Studio “Generating…” text; no global pixel spinner |
| Reduced motion | ✅ | Class + `prefers-reduced-motion`; canvas animations check setting; particles/shakes suppressed |

## Implemented animation inventory

- `title_logo_drop` ✅
- `ambulance_pass` ✅
- `ecg_line` ✅
- `tap_to_start_blink` ✅
- `hub_npc_wander` ✅ (sine patrols, not full pathfinding)
- `room_hover_glow` ✅
- `room_zoom_wipe` 🟡 (sparkle + scroll/highlight, no camera zoom)
- `fish_tank_bubbles` ✅ (shop decoration)
- `patient_idle` ✅
- `patient_cough` ✅
- `patient_sweat` ✅
- `patient_shiver` ✅ (jitter)
- `patient_recover` ✅ (palette/expression + hearts)
- `hotspot_ping` ✅ (pulse + burst)
- `tool_badge` ✅
- `thermometer_readout` ✅ (numeric readout + badge)
- `stethoscope_wave` 🟡 (static waveform on monitor, no live audio waveform)
- `pulseox_blink` 🟡 (value + monitor)
- `diagnosis_match_meter` ✅
- `clue_chip_select` ✅
- `harmful_shake` ✅
- `stars_slam` ✅
- `score_roll` ✅
- `xp_fill` ✅ (HUD bar; results number roll)
- `coin_burst` ✅
- `gem_sparkle` 🟡 (reward display + gem SFX; no dedicated particle path)
- `levelup_confetti` ✅ (3-star/run/medal)
- `siren_rotate` ✅ (ER room lights; no rotating beacon)
- `cpr_chest_dip` ✅
- `cpr_pulse_ring` ✅
- `bpm_needle` 🟡 (live number, no dial needle)
- `combo_flames` 🟡 (combo counter + “on fire” coach text)
- `medal_drop` ✅ (report + SFX)
- `shop_bell` ✅ (idle bob; no bell SFX)
- `item_bob` 🟡
- `silhouette_reveal` ✅ (unknown → discovered cards)
- `mission_stamp` 🟡 (objective checkmarks)
- `toast_slide` ✅
- `learn_panel_slide` ✅
- `modal_in` ✅

## Performance guardrails

- Canvas scenes render at 320×180 (or 320×180 hub) and are CSS-upscaled with `image-rendering: pixelated`.
- Canvas draw loops are throttled to ~13 fps; CPR scene is rAF but draws simple primitives.
- DOM particle bursts are capped at 24 per burst; confetti at 30; all auto-remove.
- Reduced motion disables particles, shakes, parallax and ambient NPC movement.
- Scene cleanup stops requestAnimationFrame loops on navigation; audio intervals are cleared by the audio engine.

## Known animation gaps

- No scene wipe transition between screens (navigation is instant).
- No live stethoscope audio waveform or pulse-ox clip animation.
- No CPR BPM dial needle or flame particle combo.
- No slot-machine-style coin flight path (coin burst only).
- Hub NPCs use sine patrols rather than waypoint pathfinding.
