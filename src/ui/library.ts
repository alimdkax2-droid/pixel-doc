import { getApp } from './app';
import { audio } from '../core/audio';
import { getState } from '../core/store';
import { getIllness } from '../data/kb';
import { generateMission } from '../systems/missions';
import type { Illness } from '../types';
import { openLearn } from './learnPanel';
import { escapeHtml } from './case';
import { achievementsHtml, collectionHtml, deptIcon, libraryPageHtml, wordsHtml } from './libraryMarkup';

export function renderLibrary(params: Record<string, unknown>): void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const save = getState();
  let filter: 'all' | 'found' | 'unknown' = 'all';
  let tab: 'illnesses' | 'words' | 'achievements' = 'illnesses';

  body.innerHTML = libraryPageHtml(save);
  const panel = body.querySelector<HTMLElement>('#library-panel');

  function renderPanel(): void {
    if (!panel) return;
    if (tab === 'illnesses') {
      panel.innerHTML = collectionHtml(save, filter);
      panel.querySelectorAll<HTMLElement>('[data-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          filter = (b.dataset.filter as typeof filter) ?? 'all';
          audio.sfx('click');
          renderPanel();
        });
      });
      panel.querySelectorAll<HTMLElement>('[data-illness]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.illness;
          const ill = id ? getIllness(id) : undefined;
          if (!ill) return;
          if (!save.discovered.includes(ill.id)) {
            audio.sfx('error');
            app.toast('Undiscovered. Meet this illness in a patient case first.', 'info');
            return;
          }
          openIllnessModal(ill);
        });
      });
    } else if (tab === 'words') {
      panel.innerHTML = wordsHtml(save);
      panel.querySelectorAll<HTMLElement>('[data-word]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.word;
          if (id && save.words.includes(id)) openLearn({ kind: 'term', id }, false);
        });
      });
    } else {
      panel.innerHTML = achievementsHtml(save);
    }
  }

  function openIllnessModal(ill: Illness): void {
    audio.sfx('unlock');
    const layer = document.createElement('div');
    layer.className = 'modal-layer';
    layer.innerHTML = `
      <div class="modal modal--illness pxpanel" role="dialog" aria-modal="true" aria-labelledby="ill-title">
        <div class="modal__head">
          <div><p class="eyebrow">ILLNESS CARD · ${escapeHtml(ill.department)}</p><h2 id="ill-title">${deptIcon(ill)} ${escapeHtml(ill.name)}</h2></div>
          <button class="modal__close" aria-label="Close">✕</button>
        </div>
        <div class="illness-detail">
          <p class="illness-detail__simple">${escapeHtml(ill.teaching.simple)}</p>
          <details><summary>More detail</summary><p>${escapeHtml(ill.teaching.detailed)}</p></details>
          <div class="illness-detail__grid">
            <div><h4>Key clues</h4><ul>${ill.core.slice(0, 5).map((s) => `<li>${escapeHtml(s.replaceAll('_', ' '))}</li>`).join('')}</ul></div>
            <div><h4>Prevention</h4><ul>${ill.prevention.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul></div>
            <div><h4>When to seek help</h4><p>${escapeHtml(ill.whenToSeekHelp)}</p></div>
          </div>
          <div class="learn-card__tip"><b>Did you know?</b> ${escapeHtml(ill.teaching.didYouKnow)}</div>
          <p class="fineprint">Review status: ${ill.reviewStatus} · educational fiction, not medical advice.</p>
        </div>
        <div class="modal__actions">
          <button class="btn btn--primary" id="practise-illness">Practise this case →</button>
          <button class="btn btn--ghost" id="illness-learn">Open Learn Panel</button>
        </div>
      </div>
    `;
    document.getElementById('overlays')?.appendChild(layer);
    layer.querySelector<HTMLElement>('.modal__close')?.addEventListener('click', () => layer.remove());
    layer.addEventListener('click', (e) => { if (e.target === layer) layer.remove(); });
    layer.querySelector<HTMLElement>('#illness-learn')?.addEventListener('click', () => openLearn({ kind: 'illness', id: ill.id }, false));
    layer.querySelector<HTMLElement>('#practise-illness')?.addEventListener('click', () => {
      const mission = generateMission(Date.now() % 99999, {
        runLength: 1,
        difficulty: ill.difficulty,
        typeId: 'quick_check',
      });
      const req = mission.caseRequests[0];
      if (!req) return;
      mission.caseRequests = [{ ...req, forcedIllnessId: ill.id }];
      layer.remove();
      app.go('case', { mission, encounterIndex: 0, run: null });
    });
  }

  body.querySelectorAll<HTMLElement>('[data-libtab]').forEach((b) => {
    b.addEventListener('click', () => {
      tab = (b.dataset.libtab as typeof tab) ?? 'illnesses';
      body.querySelectorAll<HTMLElement>('[data-libtab]').forEach((x) => x.classList.toggle('is-active', x === b));
      audio.sfx('click');
      renderPanel();
    });
  });

  renderPanel();
}
