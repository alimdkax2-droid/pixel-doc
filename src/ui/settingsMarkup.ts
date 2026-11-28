import type { PlayerSettings } from '../types';

export function settingsHtml(s: PlayerSettings): string {
  return `
    <div class="settings-wrap">
      <header class="page-head">
        <div>
          <p class="eyebrow">SETTINGS</p>
          <h1>Make the hospital comfortable</h1>
          <p>Accessibility, sound and privacy controls. Changes apply immediately and are saved on this device.</p>
        </div>
        <div class="page-head__stats"><span class="chip chip--teal">guest mode · local save</span></div>
      </header>

      <div class="settings-grid">
        <section class="pxpanel">
          <h2>🔊 Sound</h2>
          <label class="setting-row">
            <span><b>Mute everything</b><small>Music and sound effects</small></span>
            <input type="checkbox" id="set-muted" ${s.muted ? 'checked' : ''}>
          </label>
          <label class="setting-row setting-row--slider">
            <span><b>Music volume</b><small>Procedural chiptune soundtrack</small></span>
            <input type="range" id="set-music" min="0" max="1" step="0.05" value="${s.musicVolume}">
          </label>
          <label class="setting-row setting-row--slider">
            <span><b>Sound effects</b><small>Taps, tools, rewards, alerts</small></span>
            <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}">
          </label>
          <label class="setting-row">
            <span><b>Visual sound cues</b><small>Show a flash or symbol for important sounds</small></span>
            <input type="checkbox" id="set-cues" ${s.soundCues ? 'checked' : ''}>
          </label>
          <button class="btn btn--ghost btn--small" id="test-sound">Test sound →</button>
        </section>

        <section class="pxpanel">
          <h2>♿ Accessibility</h2>
          <label class="setting-row">
            <span><b>Reduced motion</b><small>Turn off shakes, parallax and particle bursts</small></span>
            <input type="checkbox" id="set-motion" ${s.reduceMotion ? 'checked' : ''}>
          </label>
          <label class="setting-row">
            <span><b>Dyslexia-friendly font</b><small>Use a clearer, wider text face where supported</small></span>
            <input type="checkbox" id="set-dyslexia" ${s.dyslexiaFont ? 'checked' : ''}>
          </label>
          <div class="setting-row">
            <span><b>Text size</b><small>Scales the interface</small></span>
            <div class="segmented">
              ${[1, 1.15, 1.3].map((v) => `<button class="seg ${s.textScale === v ? 'is-active' : ''}" data-scale="${v}">${v === 1 ? 'S' : v === 1.15 ? 'M' : 'L'}</button>`).join('')}
            </div>
          </div>
          <p class="fineprint">Keyboard: Tab to move, Enter/Space to activate. The CPR Dojo also accepts the Space bar. The Learn Panel closes with Escape.</p>
        </section>

        <section class="pxpanel">
          <h2>🔒 Privacy & data</h2>
          <p>Guest mode. Your progress lives in this browser’s local storage. No account, no ads, no trackers, no personal health data.</p>
          <div class="settings-actions">
            <button class="btn btn--ghost btn--small" id="export-data">⬇ Export my data (JSON)</button>
            <button class="btn btn--ghost btn--small" id="wipe-data">🗑 Delete everything</button>
          </div>
          <p class="fineprint">Deleting progress cannot be undone. It removes the local save only.</p>
        </section>

        <section class="pxpanel">
          <h2>ℹ️ About Pixel Doc</h2>
          <p><b>A fictional educational game.</b> Pixel Doc teaches recognition, first-response ideas and clinical reasoning through made-up patients. It is not a medical service, does not diagnose real people, and never replaces professional care.</p>
          <ul class="about-list">
            <li>All illness cards are marked <b>DRAFT</b> until a qualified clinician reviews them.</li>
            <li>No medicine doses are shown anywhere.</li>
            <li>In a real emergency, call your local emergency number first.</li>
            <li>AI can draft case flavor in the Admin Studio, but it cannot change medical truth or publish without human review.</li>
          </ul>
          <div class="settings-actions">
            <button class="btn btn--ghost btn--small" id="open-studio">🛠️ Admin Case Studio</button>
            <button class="btn btn--primary btn--small" id="settings-done">Back to hospital →</button>
          </div>
          <p class="fineprint">Pixel Doc v1.0 · Future Doctors Academy · content review gate: draft</p>
        </section>
      </div>
    </div>
  `;
}
