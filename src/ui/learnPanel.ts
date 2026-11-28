import { getIllness, getSymptom, getTerm, TERMS } from '../data/kb';
import { discoverWord } from '../core/store';
import { audio } from '../core/audio';

export type LearnTarget =
  | { kind: 'symptom'; id: string }
  | { kind: 'illness'; id: string }
  | { kind: 'term'; id: string }
  | { kind: 'custom'; title: string; simple: string; detailed: string; tip: string; vocab?: string[] };

interface LearnContext {
  terms: string[];
  notes: string[];
}

let panel: HTMLElement | null = null;
let bodyEl: HTMLElement | null = null;
let handleEl: HTMLElement | null = null;
let current: LearnTarget | null = null;
let context: LearnContext = { terms: [], notes: [] };
let tab: 'learn' | 'words' | 'notes' = 'learn';
let expanded = false;

const HANDLE_DEFAULT = '<span aria-hidden="true">💡</span> Learn Panel <small>tap for medical words</small>';

export function initLearnPanel(overlays: HTMLElement): void {
  if (panel) return;
  const handle = document.createElement('button');
  handle.className = 'learn-handle';
  handle.type = 'button';
  handle.innerHTML = HANDLE_DEFAULT;
  handleEl = handle;
  handle.addEventListener('click', () => {
    audio.sfx('click');
    if (!current) {
      current = {
        kind: 'custom',
        title: 'The Learn Panel',
        simple: 'Tap a symptom, a tool or a word during a case, and an explanation appears here.',
        detailed: 'Every card is short on purpose. Use “More” for the detailed version. Words you discover are saved in the Library.',
        tip: 'Curiosity is a clinical skill. Ask “why?” often.',
      };
    }
    panel?.classList.toggle('is-open');
    panel?.classList.remove('is-peek');
    expanded = true;
    render();
  });

  panel = document.createElement('aside');
  panel.className = 'learn-panel';
  panel.setAttribute('aria-label', 'Learn Panel');
  panel.innerHTML = `
    <div class="learn-panel__head">
      <div class="learn-panel__tabs">
        <button data-tab="learn" class="is-active">🔎 Learn</button>
        <button data-tab="words">📖 Words</button>
        <button data-tab="notes">🧾 Notes</button>
      </div>
      <button class="learn-panel__close" aria-label="Close learn panel">✕</button>
    </div>
    <div class="learn-panel__body"></div>
  `;
  bodyEl = panel.querySelector<HTMLElement>('.learn-panel__body');
  overlays.appendChild(handle);
  overlays.appendChild(panel);

  panel.querySelector<HTMLElement>('.learn-panel__close')?.addEventListener('click', () => closeLearn());
  panel.querySelectorAll<HTMLElement>('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      tab = (btn.dataset.tab as 'learn' | 'words' | 'notes') ?? 'learn';
      expanded = true;
      panel?.classList.add('is-open');
      panel?.classList.remove('is-peek');
      audio.sfx('click');
      render();
    });
  });
}

export function setLearnContext(terms: string[], notes: string[]): void {
  context = { terms: [...new Set(terms)], notes };
}

export function openLearn(target: LearnTarget, peek = true): void {
  current = target;
  tab = 'learn';
  expanded = !peek;
  if (!panel) return;
  panel.classList.add('is-open');
  panel.classList.toggle('is-peek', peek);
  render();
  audio.sfx('blip');
}

/**
 * Load a card into the Learn Panel **without** opening the drawer.
 *
 * Clue capture and tool results use this: the player keeps working, the drawer
 * never covers the stage, and the dock handle shows what is ready to read.
 * Explicit taps still call `openLearn`.
 */
export function prepareLearn(target: LearnTarget): void {
  current = target;
  tab = 'learn';
  if (panel) render();
  if (handleEl) {
    const label = target.kind === 'symptom'
      ? getSymptom(target.id)?.name
      : target.kind === 'illness'
        ? getIllness(target.id)?.name
        : target.kind === 'term'
          ? getTerm(target.id)?.term
          : target.title;
    handleEl.innerHTML = `<span aria-hidden="true">💡</span> Learn: ${escapeHtml(label ?? 'new clue')} <small>tap to read</small>`;
    handleEl.classList.remove('is-nudge');
    void handleEl.offsetWidth;
    handleEl.classList.add('is-nudge');
    window.setTimeout(() => {
      handleEl?.classList.remove('is-nudge');
      if (handleEl) handleEl.innerHTML = HANDLE_DEFAULT;
    }, 5200);
  }
}

export function closeLearn(): void {
  panel?.classList.remove('is-open', 'is-peek');
  expanded = false;
}

export function isLearnOpen(): boolean {
  return panel?.classList.contains('is-open') ?? false;
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] ?? ch));
}

function learnHtml(): string {
  if (!current) return '<p class="learn-panel__empty">Tap a clue or a medical word to learn about it.</p>';
  let title = '';
  let simple = '';
  let detailed = '';
  let tip = '';
  let source = 'Pixel Doc Knowledge Base · fictional educational content';
  let vocab: string[] = [];
  let bodySystem = '';
  if (current.kind === 'symptom') {
    const s = getSymptom(current.id);
    title = s.name;
    simple = s.simple;
    detailed = s.detailed;
    tip = s.doctorTip;
    vocab = TERMS.filter((t) => t.id.includes('symptom')).map((t) => t.id);
    bodySystem = s.bodySystem;
    source = `Symptom card · ${s.bodySystem} system`;
  } else if (current.kind === 'illness') {
    const ill = getIllness(current.id);
    if (!ill) return '<p>Illness card unavailable.</p>';
    title = ill.name;
    simple = ill.teaching.simple;
    detailed = ill.teaching.detailed;
    tip = ill.teaching.didYouKnow;
    source = `Illness card · ${ill.bodySystem} · review: ${ill.reviewStatus}`;
    vocab = ill.vocabulary;
    bodySystem = ill.bodySystem;
  } else if (current.kind === 'term') {
    const t = getTerm(current.id);
    if (!t) return '<p>Word card unavailable.</p>';
    title = t.term;
    simple = t.simple;
    detailed = t.detailed;
    tip = t.didYouKnow;
    source = 'Dictionary entry';
    vocab = [t.id];
    if (discoverWord(t.id)) setTimeout(() => audio.sfx('unlock'), 250);
  } else {
    title = current.title;
    simple = current.simple;
    detailed = current.detailed;
    tip = current.tip;
    vocab = current.vocab ?? [];
  }
  return `
    <div class="learn-card">
      <div class="learn-card__icon" aria-hidden="true">${current.kind === 'illness' ? '🦠' : current.kind === 'term' ? '📖' : '🔎'}</div>
      <div class="learn-card__main">
        <h3>${escapeHtml(title)}</h3>
        <p class="learn-card__simple">${escapeHtml(simple)}</p>
        <div class="learn-card__more" ${expanded ? '' : 'hidden'}>
          <p>${escapeHtml(detailed)}</p>
          <div class="learn-card__tip"><b>${current.kind === 'illness' || current.kind === 'term' ? 'Did you know?' : 'Doctor tip'}</b> ${escapeHtml(tip)}</div>
          ${bodySystem ? `<div class="learn-card__meta">Body system: ${escapeHtml(bodySystem)}</div>` : ''}
          ${vocab.length > 0 ? `<div class="learn-card__vocab">${vocab.map((id) => {
            const t = getTerm(id);
            return t ? `<button class="wordchip" data-word="${t.id}">${escapeHtml(t.term)}</button>` : '';
          }).join('')}</div>` : ''}
        </div>
        <div class="learn-card__actions">
          <button class="btn btn--tiny" data-more>${expanded ? 'Less ▴' : 'More ▾'}</button>
          <button class="btn btn--tiny btn--ghost" data-speak title="Read aloud">🔊 Read</button>
          <span class="learn-card__source">${escapeHtml(source)}</span>
        </div>
      </div>
    </div>
  `;
}

function wordsHtml(): string {
  const unique = [...new Set([...context.terms, ...TERMS.slice(0, 8).map((t) => t.id)])];
  return `
    <p class="learn-panel__hintline">Words from this case and the starter dictionary. Tap one to read it.</p>
    <div class="wordgrid">
      ${unique.map((id) => {
        const t = getTerm(id);
        return t ? `<button class="wordcard" data-word="${t.id}"><b>${escapeHtml(t.term)}</b><span>${escapeHtml(t.simple.slice(0, 64))}…</span></button>` : '';
      }).join('')}
    </div>
  `;
}

function notesHtml(): string {
  if (context.notes.length === 0) return '<p class="learn-panel__empty">No clues recorded yet. Observe the patient, ask questions and use a tool.</p>';
  return `<ul class="notelist">${context.notes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>`;
}


function render(): void {
  if (!panel || !bodyEl) return;
  panel.querySelectorAll<HTMLElement>('[data-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.tab === tab));
  if (tab === 'learn') bodyEl.innerHTML = learnHtml();
  else if (tab === 'words') bodyEl.innerHTML = wordsHtml();
  else bodyEl.innerHTML = notesHtml();

  bodyEl.querySelector<HTMLElement>('[data-more]')?.addEventListener('click', () => {
    expanded = !expanded;
    panel?.classList.remove('is-peek');
    panel?.classList.add('is-open');
    audio.sfx('click');
    render();
  });
  bodyEl.querySelector<HTMLElement>('[data-speak]')?.addEventListener('click', () => {
    const text = bodyEl?.querySelector('.learn-card__simple')?.textContent ?? '';
    if (!text || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
    audio.sfx('click');
  });
  bodyEl.querySelectorAll<HTMLElement>('[data-word]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.word;
      if (id) openLearn({ kind: 'term', id });
    });
  });
}

