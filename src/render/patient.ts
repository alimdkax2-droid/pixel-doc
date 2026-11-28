import type { CasePatient, BodyRegion } from '../types';
import { PALETTE, circle, drawText, heart, rect, setupCanvas } from './pixel';

/** Percentage positions of body regions inside the 320×180 scene. */
export const HOTSPOT_POS: Record<BodyRegion, { x: number; y: number }> = {
  face: { x: 74, y: 38 },
  eyes: { x: 66, y: 32 },
  skin: { x: 61, y: 50 },
  chest: { x: 69, y: 52 },
  hands: { x: 57, y: 62 },
  posture: { x: 77, y: 50 },
  throat: { x: 76, y: 44 },
  ear: { x: 60, y: 37 },
  abdomen: { x: 70, y: 61 },
  mouth: { x: 69, y: 43 },
  wound: { x: 56, y: 55 },
};

interface SceneState {
  symptoms: string[];
  recovered: boolean;
  mood: CasePatient['mood'];
}

export class PatientScene {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private last = 0;
  private startTime = performance.now();
  private state: SceneState;
  private reduceMotion: boolean;
  private patient: CasePatient;

  constructor(
    canvas: HTMLCanvasElement,
    patient: CasePatient,
    symptoms: string[],
    reduceMotion: boolean,
  ) {
    this.ctx = setupCanvas(canvas, 320, 180);
    this.patient = patient;
    this.state = { symptoms, recovered: false, mood: patient.mood };
    this.reduceMotion = reduceMotion;
  }

  start(): void {
    this.startTime = performance.now();
    const tick = (now: number): void => {
      this.raf = requestAnimationFrame(tick);
      if (now - this.last < 75) return;
      this.last = now;
      this.draw((now - this.startTime) / 1000);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
  }

  setRecovered(): void {
    this.state.recovered = true;
    this.state.mood = 'calm';
  }

  setSymptoms(ids: string[]): void {
    this.state.symptoms = ids;
  }

  private draw(t: number): void {
    const c = this.ctx;
    const has = (s: string): boolean => this.state.symptoms.includes(s);
    const bob = this.reduceMotion ? 0 : Math.floor((Math.sin(t * 2.1) + 1) / 2);
    const jitter = !this.reduceMotion && (has('fever') || has('shivering')) ? (Math.floor(t * 8) % 2) : 0;

    // room
    rect(c, 0, 0, 320, 180, PALETTE.mist);
    rect(c, 0, 0, 320, 98, '#E8EFF2');
    for (let x = 0; x < 320; x += 16) rect(c, x, 0, 1, 98, '#DCE7EA');
    for (let y = 0; y < 98; y += 16) rect(c, 0, y, 320, 1, '#DCE7EA');
    rect(c, 0, 96, 320, 5, PALETTE.tealDeep);
    rect(c, 0, 101, 320, 79, '#C9D7D9');
    for (let i = 0; i < 8; i++) rect(c, i * 40 + 6, 110 + (i % 2) * 26, 30, 1, '#B9CBCD');

    // window
    rect(c, 22, 18, 58, 44, PALETTE.white);
    rect(c, 24, 20, 54, 40, '#A9D6F5');
    rect(c, 24, 20, 54, 14, '#BFE3F7');
    rect(c, 24, 46, 54, 14, '#8CC9EE');
    rect(c, 49, 20, 3, 40, PALETTE.white);
    rect(c, 24, 37, 54, 3, PALETTE.white);
    if (!this.reduceMotion) {
      const cloudX = 26 + ((t * 3) % 46);
      rect(c, cloudX, 25, 11, 4, '#FFFFFF');
      rect(c, cloudX + 3, 23, 7, 2, '#FFFFFF');
    }

    // poster + clock
    rect(c, 92, 22, 22, 28, PALETTE.white);
    rect(c, 93, 23, 20, 26, PALETTE.teal);
    rect(c, 101, 28, 4, 14, PALETTE.white);
    rect(c, 96, 33, 14, 4, PALETTE.white);
    circle(c, 136, 32, 8, PALETTE.navy);
    circle(c, 136, 32, 6, PALETTE.white);
    rect(c, 136, 32, 1, -4, PALETTE.ink);

    // plant
    rect(c, 296, 82, 12, 14, PALETTE.woodDark);
    rect(c, 294, 80, 16, 4, PALETTE.wood);
    for (let i = 0; i < 5; i++) rect(c, 296 + i * 2, 68 + (i % 2) * 4, 3, 12 - (i % 3) * 2, PALETTE.green);

    // monitor
    const monitorX = 16;
    const monitorY = 62;
    rect(c, monitorX, monitorY, 52, 34, PALETTE.navy);
    rect(c, monitorX + 2, monitorY + 2, 48, 24, PALETTE.ink);
    for (let x = 0; x < 46; x++) {
      const p = (t * 34 + x) % 46;
      const spike = p > 20 && p < 24 ? -6 : p > 24 && p < 27 ? 5 : 0;
      rect(c, monitorX + 3 + x, monitorY + 14 + spike, 1, 1, PALETTE.green);
    }
    const hr = this.state.recovered ? 78 : Math.round(78 + Math.sin(t) * 3);
    drawText(c, `${hr}`, monitorX + 4, monitorY + 27, PALETTE.greenLight, 1);
    drawText(c, 'bpm', monitorX + 22, monitorY + 27, PALETTE.steel, 1);
    rect(c, monitorX + 48, monitorY + 4, 2, 2, this.state.recovered ? PALETTE.green : PALETTE.gold);

    // bed
    const bedX = 168;
    const bedY = 92;
    rect(c, bedX - 4, bedY + 52, 128, 5, PALETTE.steel);
    rect(c, bedX - 2, bedY + 57, 4, 18, PALETTE.navy);
    rect(c, bedX + 116, bedY + 57, 4, 18, PALETTE.navy);
    rect(c, bedX + 4, bedY + 20, 112, 32, PALETTE.white);
    rect(c, bedX + 4, bedY + 20, 112, 6, PALETTE.mist);
    rect(c, bedX + 6, bedY + 38, 108, 16, PALETTE.blue);
    for (let i = 0; i < 6; i++) rect(c, bedX + 10 + i * 18, bedY + 38, 1, 16, PALETTE.blueDeep);

    this.drawPatient(t, jitter, bob, has);
  }

  private drawPatient(t: number, jitter: number, bob: number, has: (s: string) => boolean): void {
    const c = this.ctx;
    const px = 202 + jitter;
    const py = 88 + bob;
    const skin = this.patient.skin;
    const hair = this.patient.hair;
    const outfit = this.patient.outfit;
    const dark = PALETTE.navy;

    rect(c, px - 6, py + 24, 43, 14, outfit);
    rect(c, px - 6, py + 24, 43, 3, PALETTE.blueDeep);
    rect(c, px + 2, py + 10, 26, 18, outfit);
    rect(c, px + 2, py + 10, 26, 2, PALETTE.ink);
    rect(c, px + 2, py + 10, 2, 18, PALETTE.ink);
    rect(c, px + 26, py + 10, 2, 18, PALETTE.ink);
    rect(c, px - 3, py + 12, 5, 13, skin);
    rect(c, px + 28, py + 12, 5, 13, skin);
    rect(c, px - 3, py + 24, 5, 2, PALETTE.ink);
    rect(c, px + 28, py + 24, 5, 2, PALETTE.ink);
    rect(c, px + 10, py + 6, 10, 5, skin);
    circle(c, px + 15, py - 2, 11, dark);
    circle(c, px + 15, py - 2, 10, skin);
    rect(c, px + 3, py - 4, 2, 5, skin);
    rect(c, px + 25, py - 4, 2, 5, skin);

    rect(c, px + 5, py - 12, 20, 7, hair);
    rect(c, px + 4, py - 8, 3, 7, hair);
    rect(c, px + 23, py - 8, 3, 7, hair);
    if (this.patient.accessory === 'headscarf') {
      rect(c, px + 4, py - 13, 23, 9, PALETTE.violet);
      rect(c, px + 2, py - 8, 4, 14, PALETTE.violet);
      rect(c, px + 24, py - 8, 4, 14, PALETTE.violet);
    }
    if (this.patient.accessory === 'cap') {
      rect(c, px + 3, py - 14, 24, 6, PALETTE.red);
      rect(c, px + 2, py - 9, 27, 2, PALETTE.redDeep);
    }
    if (this.patient.accessory === 'hearing_aid') rect(c, px + 25, py - 2, 2, 3, PALETTE.gold);

    this.drawFace(t, px, py, has);

    if (has('bleeding') || has('tenderness')) {
      rect(c, px - 2, py + 16, 6, 4, PALETTE.goldLight);
      rect(c, px, py + 17, 2, 2, PALETTE.mist);
    }

    if (!this.state.recovered) {
      const bx = px + 30;
      const by = py - 26 + bob;
      rect(c, bx, by, 14, 10, PALETTE.white);
      rect(c, bx + 2, by + 8, 3, 2, PALETTE.white);
      if (this.state.mood === 'scared') {
        rect(c, bx + 6, by + 2, 2, 4, PALETTE.red);
        rect(c, bx + 6, by + 7, 2, 1, PALETTE.red);
      } else if (this.state.mood === 'hurting') {
        rect(c, bx + 4, by + 3, 2, 2, PALETTE.blueDeep);
        rect(c, bx + 8, by + 5, 2, 2, PALETTE.blueDeep);
      } else if (this.state.mood === 'tired') {
        drawText(c, 'z', bx + 4, by + 2, PALETTE.steel, 1);
        drawText(c, 'z', bx + 8, by - 1, PALETTE.steel, 1);
      } else {
        rect(c, bx + 5, by + 2, 1, 1, PALETTE.steel);
        rect(c, bx + 8, by + 2, 1, 1, PALETTE.steel);
        rect(c, bx + 6, by + 4, 2, 1, PALETTE.steel);
      }
    }

    this.drawDoctor();
  }


  private drawFace(t: number, px: number, py: number, has: (s: string) => boolean): void {
    const c = this.ctx;
    const dark = PALETTE.navy;
    const blinking = !this.reduceMotion && (t % 3.6) > 3.35;
    if (this.state.recovered) {
      rect(c, px + 9, py - 4, 2, 1, PALETTE.ink);
      rect(c, px + 19, py - 4, 2, 1, PALETTE.ink);
      rect(c, px + 12, py + 2, 6, 1, PALETTE.redDeep);
      rect(c, px + 13, py + 1, 1, 1, PALETTE.redDeep);
      rect(c, px + 16, py + 1, 1, 1, PALETTE.redDeep);
      if (!this.reduceMotion) {
        for (let i = 0; i < 3; i++) {
          const hy = py - 20 - ((t * 10 + i * 9) % 24);
          heart(c, px + 4 + i * 11, hy, PALETTE.pink);
        }
      }
      return;
    }
    const scared = this.state.mood === 'scared';
    const hurt = this.state.mood === 'hurting';
    const tired = this.state.mood === 'tired';
    const eyeH = blinking ? 1 : scared ? 3 : 2;
    rect(c, px + 9, py - 4, 2, eyeH, PALETTE.ink);
    rect(c, px + 19, py - 4, 2, eyeH, PALETTE.ink);
    if (scared) {
      rect(c, px + 9, py - 6, 3, 1, dark);
      rect(c, px + 18, py - 6, 3, 1, dark);
    }
    if (hurt || tired) {
      rect(c, px + 8, py - 4, 4, 1, this.patient.skin);
      rect(c, px + 18, py - 4, 4, 1, this.patient.skin);
    }
    if (hurt || scared) {
      rect(c, px + 13, py + 3, 4, 1, PALETTE.redDeep);
      rect(c, px + 13, py + 4, 1, 1, PALETTE.redDeep);
      rect(c, px + 16, py + 4, 1, 1, PALETTE.redDeep);
    } else {
      rect(c, px + 13, py + 3, 4, 1, PALETTE.ink);
    }
    if (has('fever') || has('sweating')) {
      rect(c, px + 7, py - 1, 3, 2, PALETTE.pink);
      rect(c, px + 20, py - 1, 3, 2, PALETTE.pink);
      if (!this.reduceMotion) {
        const dropY = py - 8 + ((t * 9) % 10);
        rect(c, px + 24, dropY, 1, 3, PALETTE.blue);
      }
    }
    if (has('rash') || has('blisters')) {
      rect(c, px + 6, py + 1, 2, 2, PALETTE.pink);
      rect(c, px + 21, py + 3, 2, 2, PALETTE.pink);
      rect(c, px + 24, py - 3, 1, 1, PALETTE.pink);
    }
    if (has('runny_nose')) {
      const drip = 2 + Math.round((Math.sin(t * 3) + 1) * 2);
      rect(c, px + 15, py + 1, 1, drip, PALETTE.blueLight);
    }
    if (has('cough')) {
      const phase = t % 4;
      if (phase < 0.55 && !this.reduceMotion) {
        for (let i = 0; i < 3; i++) {
          const cx = px + 30 + i * (4 + phase * 14);
          const cy = py + 4 - i * 2 - phase * 6;
          circle(c, cx, cy, 1 + i, 'rgba(255,255,255,0.75)');
        }
      }
    }
    if (has('wheeze') || has('breathless')) {
      const rise = Math.round((Math.sin(t * 4) + 1) / 2);
      rect(c, px + 6, py + 12, 18, 1, PALETTE.blueLight);
      rect(c, px + 7, py + 12 - rise, 16, 1, PALETTE.blue);
    }
    if (this.patient.accessory === 'glasses') {
      rect(c, px + 7, py - 5, 5, 4, PALETTE.steel);
      rect(c, px + 18, py - 5, 5, 4, PALETTE.steel);
      rect(c, px + 12, py - 4, 6, 1, PALETTE.steel);
      rect(c, px + 8, py - 4, 3, 2, '#EAF7FF');
      rect(c, px + 19, py - 4, 3, 2, '#EAF7FF');
    }
  }


  private drawDoctor(): void {
    const c = this.ctx;
    const dx = 88;
    const dy = 106;
    circle(c, dx + 8, dy - 8, 6, PALETTE.ink);
    circle(c, dx + 8, dy - 8, 5, '#D9A074');
    rect(c, dx + 3, dy - 5, 11, 16, PALETTE.white);
    rect(c, dx + 3, dy - 5, 2, 16, PALETTE.ink);
    rect(c, dx + 12, dy - 5, 2, 16, PALETTE.ink);
    rect(c, dx + 6, dy + 11, 4, 8, PALETTE.navy);
    rect(c, dx + 7, dy + 19, 2, 6, PALETTE.ink);
    rect(c, dx + 6, dy - 1, 5, 1, PALETTE.teal);
    rect(c, dx + 8, dy + 2, 1, 3, PALETTE.teal);
    rect(c, dx + 14, dy + 2, 10, 8, PALETTE.navy);
    rect(c, dx + 15, dy + 3, 8, 3, PALETTE.mint);
    for (let i = 0; i < 3; i++) rect(c, dx + 15, dy + 7 + i, 6 - i, 1, PALETTE.steel);
  }
}

