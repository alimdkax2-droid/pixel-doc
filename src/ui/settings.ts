import { getApp } from './app';
import { audio } from '../core/audio';
import { applySettings, exportSave, getState, resetProgress } from '../core/store';
import { confetti } from './fx';
import { settingsHtml } from './settingsMarkup';

export function renderSettings(params: Record<string, unknown>): void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const save = getState();
  body.innerHTML = settingsHtml(save.settings);

  const syncAudio = (): void => {
    const current = getState().settings;
    audio.setSettings({ musicVolume: current.musicVolume, sfxVolume: current.sfxVolume, muted: current.muted });
  };

  body.querySelector<HTMLInputElement>('#set-muted')?.addEventListener('change', (e) => {
    applySettings({ muted: (e.target as HTMLInputElement).checked });
    syncAudio();
    audio.sfx('click');
  });
  body.querySelector<HTMLInputElement>('#set-music')?.addEventListener('input', (e) => {
    applySettings({ musicVolume: Number((e.target as HTMLInputElement).value) });
    syncAudio();
  });
  body.querySelector<HTMLInputElement>('#set-sfx')?.addEventListener('input', (e) => {
    applySettings({ sfxVolume: Number((e.target as HTMLInputElement).value) });
    syncAudio();
    audio.sfx('click');
  });
  body.querySelector<HTMLInputElement>('#set-cues')?.addEventListener('change', (e) => {
    applySettings({ soundCues: (e.target as HTMLInputElement).checked });
    audio.sfx('click');
  });
  body.querySelector<HTMLInputElement>('#set-motion')?.addEventListener('change', (e) => {
    applySettings({ reduceMotion: (e.target as HTMLInputElement).checked });
    audio.sfx('click');
    app.toast((e.target as HTMLInputElement).checked ? 'Reduced motion on. Animations will be calmer.' : 'Full motion on.', 'info');
  });
  body.querySelector<HTMLInputElement>('#set-dyslexia')?.addEventListener('change', (e) => {
    applySettings({ dyslexiaFont: (e.target as HTMLInputElement).checked });
    audio.sfx('click');
  });
  body.querySelectorAll<HTMLElement>('[data-scale]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = Number(btn.dataset.scale) as 1 | 1.15 | 1.3;
      applySettings({ textScale: v });
      body.querySelectorAll<HTMLElement>('[data-scale]').forEach((b) => b.classList.toggle('is-active', b === btn));
      audio.sfx('click');
    });
  });
  body.querySelector<HTMLElement>('#test-sound')?.addEventListener('click', () => {
    void audio.unlock().then(() => {
      syncAudio();
      audio.sfx('success');
      audio.sfx('coin');
      app.toast('Sound test played. If you heard nothing, check the mute switch or device volume.', 'info');
    });
  });
  body.querySelector<HTMLElement>('#export-data')?.addEventListener('click', () => {
    const blob = new Blob([exportSave()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pixel-doc-save.json';
    a.click();
    URL.revokeObjectURL(url);
    audio.sfx('confirm');
    app.toast('Save exported as JSON.', 'success');
  });
  body.querySelector<HTMLElement>('#wipe-data')?.addEventListener('click', () => {
    const layer = document.createElement('div');
    layer.className = 'modal-layer';
    layer.innerHTML = `
      <div class="modal pxpanel" role="dialog" aria-modal="true">
        <h2>Delete all progress?</h2>
        <p>This removes XP, coins, gems, discoveries and decorations from this browser. It cannot be undone.</p>
        <div class="modal__actions">
          <button class="btn btn--danger" data-wipe="yes">Delete everything</button>
          <button class="btn btn--ghost" data-wipe="no">Cancel</button>
        </div>
      </div>`;
    document.getElementById('overlays')?.appendChild(layer);
    layer.querySelector<HTMLElement>('[data-wipe="yes"]')?.addEventListener('click', () => {
      resetProgress();
      layer.remove();
      confetti();
      app.toast('Progress reset. A fresh whiteboard awaits.', 'info');
      app.refreshHud();
      app.go('hub');
    });
    layer.querySelector<HTMLElement>('[data-wipe="no"]')?.addEventListener('click', () => layer.remove());
    layer.addEventListener('click', (e) => { if (e.target === layer) layer.remove(); });
  });
  body.querySelector<HTMLElement>('#open-studio')?.addEventListener('click', () => app.go('studio'));
  body.querySelector<HTMLElement>('#settings-done')?.addEventListener('click', () => app.go('hub'));
}
