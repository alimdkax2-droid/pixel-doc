import { PALETTE, circle, drawText, rect, setupCanvas } from './pixel';

/** Pixel CPR manikin with compression dip, pulse rings and a live BPM readout. */
export class CprScene {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private startedAt = performance.now();
  private lastCompression = -1000;
  private bpm = 0;
  private beatPhase = 0;
  private running = true;
  private reduceMotion: boolean;

  constructor(canvas: HTMLCanvasElement, reduceMotion: boolean) {
    this.ctx = setupCanvas(canvas, 320, 180);
    this.reduceMotion = reduceMotion;
  }

  start(): void {
    this.startedAt = performance.now();
    this.running = true;
    const tick = (now: number): void => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(tick);
      this.draw((now - this.startedAt) / 1000, now);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  compress(): void {
    this.lastCompression = performance.now();
  }

  setBpm(bpm: number): void {
    this.bpm = Math.round(bpm);
  }

  setBeatPhase(phase: number): void {
    this.beatPhase = phase;
  }

  private draw(t: number, now: number): void {
    const c = this.ctx;
    rect(c, 0, 0, 320, 180, '#16223A');
    rect(c, 0, 0, 320, 120, '#1B2A41');
    for (let x = 0; x < 320; x += 20) rect(c, x, 0, 1, 120, '#223454');
    for (let y = 0; y < 120; y += 20) rect(c, 0, y, 320, 1, '#223454');
    rect(c, 0, 120, 320, 60, '#2C3E5C');
    for (let i = 0; i < 8; i++) rect(c, i * 40 + 4, 132 + (i % 2) * 22, 32, 1, '#385074');

    // floor mat
    rect(c, 70, 118, 180, 34, PALETTE.blueDeep);
    rect(c, 74, 120, 172, 28, PALETTE.blue);
    for (let i = 0; i < 6; i++) rect(c, 82 + i * 26, 124, 1, 20, PALETTE.blueDeep);

    // manikin body
    const dip = !this.reduceMotion && now - this.lastCompression < 140 ? 2 : 0;
    const chestY = 126 + dip;
    circle(c, 92, 128, 9, PALETTE.navy);
    circle(c, 92, 128, 8, '#D9A074');
    rect(c, 100, 121, 64, 22, PALETTE.mist);
    rect(c, 100, 121, 64, 3, PALETTE.white);
    rect(c, 102, chestY, 58, 18, PALETTE.white);
    rect(c, 102, chestY, 58, 2, PALETTE.gray);
    rect(c, 160, 124, 28, 16, PALETTE.navy);
    rect(c, 186, 128, 22, 10, PALETTE.navy);
    rect(c, 98, 140, 58, 4, PALETTE.steel);
    // arms out
    rect(c, 112, 140, 6, 14, '#D9A074');
    rect(c, 150, 140, 6, 14, '#D9A074');
    // compression hands
    const handY = 112 + dip;
    rect(c, 124, handY, 14, 8, '#F2C29B');
    rect(c, 126, handY - 5, 10, 6, PALETTE.white);
    rect(c, 126, handY - 5, 10, 1, PALETTE.teal);

    // pulse rings
    if (!this.reduceMotion) {
      const age = (now - this.lastCompression) / 1000;
      if (age < 0.45) {
        const r = Math.round(6 + age * 60);
        c.strokeStyle = `rgba(143,227,217,${0.7 - age})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(131, 128, r, 0, Math.PI * 2);
        c.stroke();
      }
    }

    // beat indicator
    const beatOn = this.beatPhase < 0.18;
    circle(c, 44, 32, 14, beatOn ? PALETTE.teal : PALETTE.slate);
    circle(c, 44, 32, 10, beatOn ? PALETTE.mint : PALETTE.navy);
    drawText(c, '110', 36, 28, beatOn ? PALETTE.ink : PALETTE.mist, 1);
    drawText(c, 'bpm target', 26, 50, PALETTE.gray, 1);

    // live bpm
    rect(c, 232, 18, 70, 38, PALETTE.navy);
    rect(c, 234, 20, 66, 34, PALETTE.ink);
    drawText(c, this.bpm > 0 ? String(this.bpm) : '--', 244, 28, this.bpm >= 100 && this.bpm <= 120 ? PALETTE.green : PALETTE.gold, 3);
    drawText(c, 'bpm', 286, 36, PALETTE.gray, 1);

    // heart monitor
    rect(c, 12, 80, 56, 26, PALETTE.navy);
    rect(c, 14, 82, 52, 22, PALETTE.ink);
    for (let x = 0; x < 50; x++) {
      const p = (t * 50 + x) % 50;
      const spike = p > 20 && p < 23 ? -5 : p > 23 && p < 26 ? 4 : 0;
      rect(c, 15 + x, 93 + spike, 1, 1, PALETTE.green);
    }
  }
}
