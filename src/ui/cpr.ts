import { getApp } from './app';
import { audio } from '../core/audio';
import { TRACKS } from '../core/tracks';
import { getState, setCprResult } from '../core/store';
import { CprScene } from '../render/cpr';
import { confetti } from './fx';
import { openLearn } from './learnPanel';
import { cprHtml } from './cprMarkup';

const DURATION = 25;
const TARGET_BPM = 110;

export function renderCpr(params: Record<string, unknown>): () => void {
  const body = params.__body as HTMLElement;
  const app = getApp();
  const save = getState();
  const reduce = save.settings.reduceMotion;
  let running = false;
  let ended = false;
  let taps: number[] = [];
  let combo = 0;
  let bestCombo = 0;
  let startTime = 0;
  let raf = 0;
  let scene: CprScene | null = null;
  let lastBpm = 0;

  body.innerHTML = cprHtml(save);
  const canvas = body.querySelector<HTMLCanvasElement>('#cpr-canvas');
  if (canvas) {
    scene = new CprScene(canvas, reduce);
    scene.start();
  }
  const overlay = body.querySelector<HTMLElement>('#cpr-overlay');
  const coach = body.querySelector<HTMLElement>('#cpr-coach');

  function computeBpm(): number {
    if (taps.length < 2) return 0;
    const recent = taps.slice(-7);
    let sum = 0;
    for (let i = 1; i < recent.length; i++) sum += (recent[i] ?? 0) - (recent[i - 1] ?? 0);
    const avg = sum / (recent.length - 1);
    return avg > 0 ? Math.round(60000 / avg) : 0;
  }

  function targetPercent(): number {
    if (taps.length < 2) return 0;
    const recent = taps.slice(-8);
    let good = 0;
    for (let i = 1; i < recent.length; i++) {
      const dt = (recent[i] ?? 0) - (recent[i - 1] ?? 0);
      if (dt >= 500 && dt <= 600) good += 1;
    }
    return Math.round((good / (recent.length - 1)) * 100);
  }

  function updateLive(): void {
    if (!running) return;
    const elapsed = (performance.now() - startTime) / 1000;
    const remaining = Math.max(0, DURATION - elapsed);
    const bar = body.querySelector<HTMLElement>('#cpr-timebar');
    if (bar) bar.style.width = `${(remaining / DURATION) * 100}%`;
    const time = body.querySelector<HTMLElement>('#cpr-time');
    if (time) time.textContent = `${remaining.toFixed(1)}s`;
    const phase = ((performance.now() - startTime) % (60000 / TARGET_BPM)) / (60000 / TARGET_BPM);
    scene?.setBeatPhase(phase);
    if (remaining <= 0) {
      endSession();
      return;
    }
    raf = requestAnimationFrame(updateLive);
  }

  function tap(): void {
    if (!running) return;
    const now = performance.now();
    const prev = taps[taps.length - 1];
    if (prev !== undefined) {
      const dt = now - prev;
      if (dt < 260) return;
      if (dt >= 380 && dt <= 750) combo += 1;
      else combo = 1;
      bestCombo = Math.max(bestCombo, combo);
    } else {
      combo = 1;
      bestCombo = 1;
    }
    taps.push(now);
    scene?.compress();
    audio.sfx('click');
    const bpm = computeBpm();
    lastBpm = bpm;
    scene?.setBpm(bpm);
    const bpmEl = body.querySelector<HTMLElement>('#cpr-bpm');
    if (bpmEl) bpmEl.textContent = bpm > 0 ? String(bpm) : '--';
    const tEl = body.querySelector<HTMLElement>('#cpr-target');
    if (tEl) tEl.textContent = String(targetPercent());
    const cEl = body.querySelector<HTMLElement>('#cpr-combo');
    if (cEl) cEl.textContent = String(combo);
    if (coach) {
      if (taps.length < 3) coach.textContent = 'Good start. Keep a steady rhythm.';
      else if (bpm < 100) coach.textContent = 'A little faster — push the pace toward 100–120.';
      else if (bpm > 120) coach.textContent = 'Slow down slightly — let the chest come back up.';
      else coach.textContent = 'Perfect range. Stay steady and let the chest recoil.';
    }
    if (combo > 0 && combo % 10 === 0) {
      audio.sfx('star');
      if (coach) coach.textContent = `🔥 ${combo} in a row — excellent rhythm!`;
    }
  }

  function endSession(): void {
    if (ended) return;
    ended = true;
    running = false;
    cancelAnimationFrame(raf);
    audio.sfx('medal');
    const intervals: number[] = [];
    for (let i = 1; i < taps.length; i++) intervals.push((taps[i] ?? 0) - (taps[i - 1] ?? 0));
    const inTarget = intervals.filter((dt) => dt >= 500 && dt <= 600).length;
    const ratio = intervals.length ? inTarget / intervals.length : 0;
    const avgInterval = intervals.length ? intervals.reduce((a, b) => a + b, 0) / intervals.length : 0;
    const avgBpm = avgInterval > 0 ? Math.round(60000 / avgInterval) : 0;
    const avgDev = intervals.length
      ? intervals.reduce((a, b) => a + Math.abs(b - 60000 / TARGET_BPM), 0) / intervals.length
      : 999;
    const devScore = Math.max(0, 100 - (avgDev / 250) * 100);
    let score = Math.round(ratio * 60 + devScore * 0.4);
    if (intervals.length < 8) score = Math.round(score * (intervals.length / 8));
    score = Math.max(0, Math.min(100, score));
    const medal = score >= 85 ? '🥇 Gold' : score >= 70 ? '🥈 Silver' : score >= 50 ? '🥉 Bronze' : '🌱 Keep practising';
    const result = setCprResult(score);
    app.refreshHud();
    const stats = body.querySelector<HTMLElement>('#cpr-stats');
    const fresh = getState();
    if (stats) {
      stats.innerHTML = `
        <span class="chip chip--gold">🏅 Best ${fresh.cprBest}</span>
        <span class="chip">${fresh.cprSessions} sessions</span>
      `;
    }
    if (score >= 85) confetti();
    if (overlay) {
      overlay.classList.add('is-report');
      overlay.innerHTML = `
        <div class="cpr-result">
          <div class="cpr-result__medal">${medal}</div>
          <h2>${score} / 100</h2>
          <p>${avgBpm ? `${avgBpm} average BPM` : 'Not enough taps recorded'} · ${Math.round(ratio * 100)}% of intervals in the 100–120 target</p>
          ${result.isBest ? '<span class="chip chip--gold">New personal best!</span>' : ''}
        </div>
      `;
    }
    const report = body.querySelector<HTMLElement>('#cpr-report');
    if (report) {
      report.className = 'cpr-report';
      report.innerHTML = `
        <div class="cpr-report__row"><span>Average rate</span><b>${avgBpm || '--'} bpm</b></div>
        <div class="cpr-report__row"><span>Time in target</span><b>${Math.round(ratio * 100)}%</b></div>
        <div class="cpr-report__row"><span>Best combo</span><b>${bestCombo}×</b></div>
        <div class="cpr-report__row"><span>Taps</span><b>${taps.length}</b></div>
        <div class="cpr-report__row"><span>Medal</span><b>${medal}</b></div>
        <p class="fineprint">${lastBpm ? 'Rhythm accuracy is the goal, not raw speed.' : 'Try to keep tapping for the full session.'}</p>
        <div class="cpr-report__actions">
          <button class="btn btn--primary btn--small" id="cpr-retry">Practise again</button>
          <button class="btn btn--ghost btn--small" id="cpr-hub">Back to hub</button>
        </div>
      `;
      report.querySelector<HTMLElement>('#cpr-retry')?.addEventListener('click', () => app.go('cpr'));
      report.querySelector<HTMLElement>('#cpr-hub')?.addEventListener('click', () => app.go('hub'));
    }
  }

  function startSession(): void {
    running = true;
    ended = false;
    taps = [];
    combo = 0;
    bestCombo = 0;
    startTime = performance.now();
    overlay?.classList.remove('is-report');
    if (overlay) overlay.innerHTML = '';
    void audio.unlock().then(() => {
      audio.setSettings(getState().settings);
      audio.playTrack(TRACKS.cpr110);
    });
    audio.sfx('heartbeat');
    updateLive();
  }

  body.querySelector<HTMLElement>('#cpr-start')?.addEventListener('click', startSession);
  body.querySelector<HTMLElement>('#compress')?.addEventListener('click', tap);
  body.querySelector<HTMLElement>('#cpr-learn')?.addEventListener('click', () => {
    openLearn({
      kind: 'custom',
      title: 'CPR: compressions',
      simple: 'Push hard and fast in the centre of the chest at 100–120 compressions per minute, letting the chest come back up between pushes.',
      detailed: 'Effective CPR needs good depth, full chest recoil and minimal interruptions. This trainer measures rhythm only. In a real emergency, call emergency services first and follow dispatcher guidance; use an AED if available and trained.',
      tip: 'The beat of “Stayin’ Alive” is close to 100 BPM — many trainers use it as a rhythm cue.',
      vocab: ['airway', 'oxygen_saturation'],
    });
  });

  const onKey = (e: KeyboardEvent): void => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (running) tap();
    }
  };
  window.addEventListener('keydown', onKey);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    scene?.stop();
  };
}

