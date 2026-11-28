import type { Illness, PlayerSave } from '../types';
import { ACHIEVEMENTS } from '../data/achievements';
import { DEPARTMENT_LABEL, ILLNESSES, TERMS } from '../data/kb';
import { escapeHtml } from './case';

export function libraryPageHtml(save: PlayerSave): string {
  return `
    <div class="library-wrap">
      <header class="page-head">
        <div>
          <p class="eyebrow">LIBRARY</p>
          <h1>Your medical collection</h1>
          <p>Every case adds to your knowledge. Undiscovered illnesses stay silhouetted until you meet them on the ward.</p>
        </div>
        <div class="page-head__stats">
          <span class="chip chip--teal">🦠 ${save.discovered.length}/${ILLNESSES.length} illnesses</span>
          <span class="chip chip--violet">📖 ${save.words.length}/${TERMS.length} words</span>
          <span class="chip chip--gold">🏆 ${save.achievements.length}/${ACHIEVEMENTS.length}</span>
        </div>
      </header>
      <div class="library-tabs" role="tablist">
        <button class="library-tab is-active" data-libtab="illnesses">🦠 Illness collection</button>
        <button class="library-tab" data-libtab="words">📖 Dictionary</button>
        <button class="library-tab" data-libtab="achievements">🏆 Achievements</button>
      </div>
      <section id="library-panel"></section>
    </div>
  `;
}

export function collectionHtml(save: PlayerSave, filter: 'all' | 'found' | 'unknown'): string {
  const filtered = ILLNESSES.filter((ill) => filter === 'all' || (filter === 'found' ? save.discovered.includes(ill.id) : !save.discovered.includes(ill.id)));
  return `
    <div class="library-filters">
      <button class="filter ${filter === 'all' ? 'is-active' : ''}" data-filter="all">All</button>
      <button class="filter ${filter === 'found' ? 'is-active' : ''}" data-filter="found">Discovered</button>
      <button class="filter ${filter === 'unknown' ? 'is-active' : ''}" data-filter="unknown">Unknown</button>
    </div>
    <div class="collection-grid">
      ${filtered.map((ill) => {
        const found = save.discovered.includes(ill.id);
        const mastery = save.mastery[ill.id] ?? 0;
        return `<button class="illness-card ${found ? 'is-found' : 'is-unknown'}" data-illness="${ill.id}">
          <span class="illness-card__icon">${found ? deptIcon(ill) : '❓'}</span>
          <span class="illness-card__body">
            <b>${found ? escapeHtml(ill.name) : '???'}</b>
            <small>${found ? DEPARTMENT_LABEL[ill.department] ?? ill.department : 'Not yet discovered'}</small>
            <span class="mastery" title="Mastery ${mastery}/5">${'🩺'.repeat(Math.max(0, mastery)) || (found ? 'new' : '')}</span>
          </span>
        </button>`;
      }).join('')}
    </div>
  `;
}

export function wordsHtml(save: PlayerSave): string {
  return `
    <div class="wordgrid wordgrid--library">
      ${TERMS.map((t) => {
        const found = save.words.includes(t.id);
        return `<button class="wordcard ${found ? '' : 'is-locked'}" data-word="${t.id}" ${found ? '' : 'disabled'}>
          <b>${found ? escapeHtml(t.term) : '???'}</b>
          <span>${found ? escapeHtml(t.simple) : 'Discover this word in a case.'}</span>
          <small>${found ? 'collected ✓' : '🔒 locked'}</small>
        </button>`;
      }).join('')}
    </div>
  `;
}

export function achievementsHtml(save: PlayerSave): string {
  return `
    <div class="achievement-grid">
      ${ACHIEVEMENTS.map((a) => {
        const unlocked = save.achievements.includes(a.id) || a.check(save);
        return `<div class="achievement ${unlocked ? 'is-unlocked' : 'is-locked'}">
          <span class="achievement__icon">${unlocked ? a.icon : '🔒'}</span>
          <div><b>${a.name}</b><p>${a.description}</p></div>
          <span class="achievement__state">${unlocked ? 'Unlocked' : 'Locked'}</span>
        </div>`;
      }).join('')}
    </div>
  `;
}

export function deptIcon(ill: Illness): string {
  const map: Record<string, string> = {
    general: '🩺', respiratory: '🫁', endocrine: '🧪', ent: '👂', allergy: '🌾',
    gi: '🍽️', surgery: '🏥', firstaid: '🩹', skin: '🧴', pediatrics: '🧒',
    neuro: '🧠', eye: '👁️', cardiac: '❤️',
  };
  return map[ill.department] ?? '🦠';
}
