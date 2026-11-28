import { getApp } from './app';
import { audio } from '../core/audio';
import { TRACKS } from '../core/tracks';
import { getState } from '../core/store';
import { confetti } from './fx';
import { drawTitleGround } from '../render/roomScene';

export function renderTitle(params: Record<string, unknown>): () => void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const save = getState();
  document.documentElement.classList.add('is-title');
  const returning = save.casesCompleted > 0;

  body.innerHTML = `
    <div class="title-scene">
      <div class="title-sky">
        <div class="title-stars" aria-hidden="true"></div>
        <div class="title-skyline" aria-hidden="true">
          ${Array.from({ length: 18 }, (_, i) => `<span class="bldg" style="--i:${i};height:${18 + ((i * 13) % 42)}px"></span>`).join('')}
        </div>
        <div class="title-ambulance" aria-hidden="true">🚑</div>
        <div class="title-floaters" aria-hidden="true">
          <span>＋</span><span>♥</span><span>＋</span><span>✦</span><span>＋</span>
        </div>
      </div>
      <div class="title-stage">
        <div class="title-logo" aria-label="Pixel Doc">
          <span class="title-logo__pixel">PIXEL</span>
          <span class="title-logo__doc">DOC</span>
          <span class="title-logo__tag">FUTURE DOCTORS ACADEMY</span>
        </div>
        <svg class="title-ecg" viewBox="0 0 300 34" aria-hidden="true" preserveAspectRatio="none">
          <polyline points="0,20 40,20 48,20 54,8 60,28 66,20 110,20 118,20 124,6 130,30 136,20 190,20 198,20 204,10 210,26 216,20 300,20" />
        </svg>
        <p class="title-tagline">Observe. Think. Care.</p>
        <button class="tap-start" id="tap-start">
          <span class="tap-start__main">TAP TO START</span>
          <span class="tap-start__sub">${returning ? `Welcome back, ${save.casesCompleted} cases completed` : 'Sound on · first shift ready'}</span>
        </button>
        <div class="title-actions">
          <button class="btn btn--ghost btn--small" id="how-to">How to play</button>
          <button class="btn btn--ghost btn--small" id="title-settings">Settings</button>
        </div>
        <p class="title-disclaimer">A fictional educational game for young learners. Not medical advice.</p>
      </div>
      <div class="title-ground" aria-hidden="true">
        <canvas id="title-ground-canvas" width="200" height="44"></canvas>
      </div>
    </div>
    <div class="modal-layer" id="howto-modal" hidden>
      <div class="modal pxpanel">
        <div class="modal__head"><h2>Your first shift</h2><button class="modal__close" aria-label="Close">✕</button></div>
        <div class="howto-grid">
          <div class="howto-card"><span>👀</span><h3>1. Observe</h3><p>Tap the glowing spots on the patient to collect clues. Every clue goes into the chart.</p></div>
          <div class="howto-card"><span>💬</span><h3>2. Ask & examine</h3><p>Interview the patient, then use tools like a thermometer or stethoscope. Stay kind.</p></div>
          <div class="howto-card"><span>🧠</span><h3>3. Diagnose & care</h3><p>Compare the look-alike illnesses, choose a diagnosis, and pick safe, approved care.</p></div>
        </div>
        <p class="modal__note">This is a game. In a real emergency, call your local emergency number first.</p>
        <button class="btn btn--primary" id="howto-go">Start my shift →</button>
      </div>
    </div>
  `;

  let navigated = false;
  let navTimer = 0;

  // Animated pixel skyline at the bottom of the title screen.
  const ground = body.querySelector<HTMLCanvasElement>('#title-ground-canvas');
  let groundRaf = 0;
  if (ground) {
    ground.width = 200;
    ground.height = 44;
    ground.style.imageRendering = 'pixelated';
    const gctx = ground.getContext('2d');
    if (gctx) {
      gctx.imageSmoothingEnabled = false;
      const reduce = save.settings.reduceMotion;
      const startedAt = performance.now();
      let last = 0;
      const tick = (now: number): void => {
        groundRaf = requestAnimationFrame(tick);
        if (now - last < 140) return;
        last = now;
        drawTitleGround(gctx, (now - startedAt) / 1000, { reduceMotion: reduce });
      };
      drawTitleGround(gctx, 0, { reduceMotion: reduce });
      groundRaf = requestAnimationFrame(tick);
    }
  }
  const start = (): void => {
    const goHub = (): void => {
      if (navigated) return;
      navigated = true;
      document.documentElement.classList.remove('is-title');
      app.go('hub');
    };
    // Never let audio unlock block navigation (some browsers/devices keep the promise pending).
    void audio.unlock()
      .then(() => {
        audio.setSettings(getState().settings);
        audio.sfx('confirm');
        audio.playTrack(TRACKS.title);
        confetti();
      })
      .catch(() => {
        // Audio is optional; the game remains fully playable silently.
      });
    navTimer = window.setTimeout(goHub, 650);
  };

  body.querySelector<HTMLElement>('#tap-start')?.addEventListener('click', start);
  body.querySelector<HTMLElement>('#title-settings')?.addEventListener('click', () => app.go('settings'));
  const modal = body.querySelector<HTMLElement>('#howto-modal');
  body.querySelector<HTMLElement>('#how-to')?.addEventListener('click', () => {
    if (modal) modal.hidden = false;
    audio.sfx('click');
  });
  body.querySelector<HTMLElement>('#howto-modal .modal__close')?.addEventListener('click', () => {
    if (modal) modal.hidden = true;
  });
  body.querySelector<HTMLElement>('#howto-go')?.addEventListener('click', start);
  body.querySelector<HTMLElement>('#howto-modal')?.addEventListener('click', (e) => {
    if (e.target === modal && modal) modal.hidden = true;
  });

  // Cleanup hook
  return () => {
    window.clearTimeout(navTimer);
    cancelAnimationFrame(groundRaf);
    document.documentElement.classList.remove('is-title');
  };
}
