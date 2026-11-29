import type { PlayerSettings } from '../types';

export function settingsHtml(s: PlayerSettings): string {
  return `
    <div class="settings-wrap">
      <header class="page-head">
        <div>
          <p class="eyebrow">SETTINGS</p>
          <h1>Settings</h1>
          <p>Saved on this device.</p>
        </div>
        <div class="page-head__stats"><span class="chip chip--teal">guest mode · local save</span></div>
      </header>

      <div class="settings-grid">
        <section class="pxpanel">
          <h2>🔊 Sound</h2>
          <label class="setting-row">
            <span><b>Mute everything</b><small>All audio</small></span>
            <input type="checkbox" id="set-muted" ${s.muted ? 'checked' : ''}>
          </label>
          <label class="setting-row setting-row--slider">
            <span><b>Music volume</b><small>Chiptune soundtrack</small></span>
            <input type="range" id="set-music" min="0" max="1" step="0.05" value="${s.musicVolume}">
          </label>
          <label class="setting-row setting-row--slider">
            <span><b>Sound effects</b><small>Effects</small></span>
            <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}">
          </label>
          <label class="setting-row">
            <span><b>Visual sound cues</b><small>Flash for key sounds</small></span>
            <input type="checkbox" id="set-cues" ${s.soundCues ? 'checked' : ''}>
          </label>
          <button class="btn btn--ghost btn--small" id="test-sound">Test sound →</button>
        </section>

        <section class="pxpanel">
          <h2>♿ Accessibility</h2>
          <label class="setting-row">
            <span><b>Reduced motion</b><small>Fewer effects</small></span>
            <input type="checkbox" id="set-motion" ${s.reduceMotion ? 'checked' : ''}>
          </label>
          <label class="setting-row">
            <span><b>Dyslexia-friendly font</b><small>Clearer text face</small></span>
            <input type="checkbox" id="set-dyslexia" ${s.dyslexiaFont ? 'checked' : ''}>
          </label>
          <div class="setting-row">
            <span><b>Text size</b><small>Interface size</small></span>
            <div class="segmented">
              ${[1, 1.15, 1.3].map((v) => `<button class="seg ${s.textScale === v ? 'is-active' : ''}" data-scale="${v}">${v === 1 ? 'S' : v === 1.15 ? 'M' : 'L'}</button>`).join('')}
            </div>
          </div>
          <p class="fineprint">Tab to move · Enter to activate · Esc closes Learn.</p>
        </section>

        <section class="pxpanel">
          <h2>🔒 Privacy & data</h2>
          <p>Guest mode. Progress stays in this browser. No accounts, ads or trackers.</p>
          <div class="settings-actions">
            <button class="btn btn--ghost btn--small" id="export-data">⬇ Export my data (JSON)</button>
            <button class="btn btn--ghost btn--small" id="wipe-data">🗑 Delete everything</button>
          </div>
          <p class="fineprint">Cannot be undone.</p>
        </section>

        <section class="pxpanel">
          <h2>ℹ️ About Pixel Doc</h2>
          <p><b>A fictional educational game.</b> Not a medical service. Never replaces real care.</p>
          <ul class="about-list">
            <li>Illness cards stay <b>DRAFT</b> until a clinician reviews them.</li>
            <li>No doses are ever shown.</li>
            <li>In a real emergency, call your local emergency number.</li>
            <li>AI drafts flavor only. Humans approve every case.</li>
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
