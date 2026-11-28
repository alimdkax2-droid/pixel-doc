import './styles.css';
import { initApp, registerScreen } from './ui/app';
import { renderTitle } from './ui/title';
import { renderHub } from './ui/hub';
import { renderCase } from './ui/case';
import { renderResults } from './ui/results';
import { renderWard } from './ui/ward';
import { renderCpr } from './ui/cpr';
import { renderLibrary } from './ui/library';
import { renderShop } from './ui/shop';
import { renderSettings } from './ui/settings';
import { renderStudio } from './ui/studio';
import { audio } from './core/audio';
import { applySettingsToDocument, getState } from './core/store';
import { TRACKS } from './core/tracks';

registerScreen('title', renderTitle);
registerScreen('hub', renderHub);
registerScreen('case', renderCase);
registerScreen('results', renderResults);
registerScreen('ward', renderWard);
registerScreen('cpr', renderCpr);
registerScreen('library', renderLibrary);
registerScreen('shop', renderShop);
registerScreen('settings', renderSettings);
registerScreen('studio', renderStudio);

applySettingsToDocument();
audio.setSettings(getState().settings);
initApp();

// Register the offline service worker for production builds only (dev keeps HMR).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(new URL('sw.js', document.baseURI).href, { scope: './' })
      .catch(() => {
        // Offline support is optional; the game works without it.
      });
  });
}

// Best-effort: start the title theme after any first interaction (browser autoplay rules).
const startMusic = (): void => {
  void audio.unlock().then(() => {
    audio.setSettings(getState().settings);
    const titleScreen = document.querySelector('.screen--title');
    if (titleScreen) audio.playTrack(TRACKS.title);
    window.removeEventListener('pointerdown', startMusic);
    window.removeEventListener('keydown', startMusic);
  });
};
window.addEventListener('pointerdown', startMusic);
window.addEventListener('keydown', startMusic);
