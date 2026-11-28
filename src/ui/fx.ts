import { audio } from '../core/audio';
import { getState } from '../core/store';

export function reduceMotion(): boolean {
  return getState().settings.reduceMotion;
}

export function shake(el: HTMLElement): void {
  if (reduceMotion()) return;
  el.classList.remove('fx-shake');
  void el.offsetWidth;
  el.classList.add('fx-shake');
  window.setTimeout(() => el.classList.remove('fx-shake'), 400);
}

export function flash(el: HTMLElement, kind: 'success' | 'error' = 'success'): void {
  el.classList.remove('fx-flash--success', 'fx-flash--error');
  void el.offsetWidth;
  el.classList.add(kind === 'success' ? 'fx-flash--success' : 'fx-flash--error');
  window.setTimeout(() => el.classList.remove('fx-flash--success', 'fx-flash--error'), 600);
}

interface ParticleOpts {
  count?: number;
  spread?: number;
  duration?: number;
  symbols?: string[];
  className?: string;
}

/** Lightweight DOM particle burst. Capped and skipped in reduced-motion mode. */
export function burst(x: number, y: number, opts: ParticleOpts = {}): void {
  if (reduceMotion()) return;
  const count = Math.min(opts.count ?? 12, 24);
  const symbols = opts.symbols ?? ['✦', '✦', '•', '✧'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = `fx-particle ${opts.className ?? ''}`;
    el.textContent = symbols[i % symbols.length] ?? '✦';
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const distance = 26 + Math.random() * (opts.spread ?? 60);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    el.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    el.style.animationDuration = `${opts.duration ?? 700 + Math.random() * 350}ms`;
    document.getElementById('overlays')?.appendChild(el);
    window.setTimeout(() => el.remove(), 1200);
  }
}

export function coinBurst(x: number, y: number, count = 10): void {
  if (reduceMotion()) return;
  burst(x, y, { count, symbols: ['🪙', '✦'], spread: 90, className: 'fx-particle--coin' });
  audio.sfx('coin');
}

export function sparkle(x: number, y: number): void {
  burst(x, y, { count: 8, symbols: ['✦', '✧'], spread: 40, className: 'fx-particle--gem' });
  audio.sfx('star');
}

export function confetti(): void {
  if (reduceMotion()) return;
  const colors = ['#2EC4B6', '#FFC93C', '#8E5CF7', '#E63946', '#52B788'];
  for (let i = 0; i < 30; i++) {
    const el = document.createElement('i');
    el.className = 'fx-confetti';
    el.style.left = `${Math.random() * 100}%`;
    el.style.background = colors[i % colors.length] ?? '#2EC4B6';
    el.style.animationDelay = `${Math.random() * 0.4}s`;
    el.style.animationDuration = `${1.4 + Math.random()}s`;
    document.getElementById('overlays')?.appendChild(el);
    window.setTimeout(() => el.remove(), 2800);
  }
  audio.sfx('levelup');
}

export function typeText(el: HTMLElement, text: string, speed = 18): void {
  if (reduceMotion()) {
    el.textContent = text;
    return;
  }
  el.textContent = '';
  let i = 0;
  const timer = window.setInterval(() => {
    i += 1;
    el.textContent = text.slice(0, i);
    if (i % 3 === 0) audio.sfx('blip');
    if (i >= text.length) window.clearInterval(timer);
  }, speed);
}

export function popNumber(el: HTMLElement, from: number, to: number, suffix = ''): void {
  if (reduceMotion()) {
    el.textContent = `${to}${suffix}`;
    return;
  }
  const start = performance.now();
  const dur = 550;
  const step = (now: number): void => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = `${Math.round(from + (to - from) * eased)}${suffix}`;
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
