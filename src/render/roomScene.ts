/**
 * Per-room pixel-art interiors for the hospital hub.
 *
 * Every room is drawn procedurally on a 112×64 canvas: ceiling, wall, wainscot,
 * tiled floor, then hand-placed furniture, props and characters. Each scene has
 * its own idle animation (ECG sweeps, blinking lamps, fish, plants, breathing
 * patients) so the hospital feels alive instead of like a static diagram.
 *
 * All art is original and generated from primitives — no external assets.
 */

import { PALETTE, circle, heart, plus, rect } from './pixel';

export type RoomSceneId =
  | 'reception' | 'exam' | 'er' | 'cpr'
  | 'library' | 'shop' | 'academy' | 'ward';

export const ROOM_ART_W = 112;
export const ROOM_ART_H = 64;

export interface SceneOpts {
  reduceMotion: boolean;
  night: boolean;
}

interface Tint {
  wall: string;
  wallDark: string;
  floor: string;
  floorLine: string;
  accent: string;
}

const TINTS: Record<RoomSceneId, Tint> = {
  reception: { wall: '#EDF4F4', wallDark: '#D5E4E6', floor: '#C7D8DA', floorLine: '#B4C8CB', accent: PALETTE.teal },
  exam: { wall: '#EAF2F7', wallDark: '#D1E1EA', floor: '#C2D5DF', floorLine: '#AFC5D1', accent: PALETTE.blue },
  er: { wall: '#F5ECEE', wallDark: '#E3D3D7', floor: '#D6C6CA', floorLine: '#C3B0B5', accent: PALETTE.red },
  cpr: { wall: '#E9EEF8', wallDark: '#CFD9EC', floor: '#BBC7DF', floorLine: '#A8B5D0', accent: PALETTE.pink },
  library: { wall: '#F4EFE4', wallDark: '#E2DAC7', floor: '#D2C5AA', floorLine: '#BFAF90', accent: PALETTE.goldDeep },
  shop: { wall: '#F6F0E7', wallDark: '#E6D9C5', floor: '#D9C8AB', floorLine: '#C5B091', accent: PALETTE.violet },
  academy: { wall: '#EBF4ED', wallDark: '#D0E4D5', floor: '#C3D9C9', floorLine: '#AFC9B7', accent: PALETTE.green },
  ward: { wall: '#EEF4F5', wallDark: '#D3E2E5', floor: '#C6D9DC', floorLine: '#B3C8CC', accent: PALETTE.teal },
};

/** Shared room shell: ceiling lamp, wall, wainscot, skirting and tiled floor. */
function shell(ctx: CanvasRenderingContext2D, tint: Tint, opts: SceneOpts): void {
  rect(ctx, 0, 0, ROOM_ART_W, 6, '#16223a');
  rect(ctx, 0, 5, ROOM_ART_W, 1, '#0b1020');
  rect(ctx, 44, 2, 24, 2, opts.reduceMotion ? '#FFE9A8' : '#FFF3C9');
  rect(ctx, 48, 1, 16, 1, '#FFE9A8');

  rect(ctx, 0, 6, ROOM_ART_W, 34, tint.wall);
  for (let x = 12; x < ROOM_ART_W; x += 24) rect(ctx, x, 6, 1, 34, tint.wallDark);
  rect(ctx, 0, 34, ROOM_ART_W, 10, tint.wallDark);
  rect(ctx, 0, 34, ROOM_ART_W, 1, tint.accent);
  rect(ctx, 0, 43, ROOM_ART_W, 1, '#2c3e5c');

  rect(ctx, 0, 44, ROOM_ART_W, ROOM_ART_H - 44, tint.floor);
  for (let x = 0; x < ROOM_ART_W; x += 16) rect(ctx, x, 44, 1, ROOM_ART_H - 44, tint.floorLine);
  rect(ctx, 0, 54, ROOM_ART_W, 1, tint.floorLine);
  ctx.fillStyle = 'rgba(11,16,32,0.10)';
  ctx.fillRect(0, 44, ROOM_ART_W, 2);
}

function window_(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, opts: SceneOpts): void {
  rect(ctx, x - 1, y - 1, w + 2, h + 2, '#8a5a3a');
  rect(ctx, x, y, w, h, opts.night ? '#1b2a41' : '#8cc9ee');
  if (opts.night) {
    for (let i = 0; i < 6; i++) rect(ctx, x + 2 + ((i * 7) % (w - 4)), y + 2 + ((i * 5) % (h - 4)), 1, 1, PALETTE.white);
    circle(ctx, x + w - 6, y + 5, 2, PALETTE.goldLight);
  } else {
    rect(ctx, x + 2, y + 3, 7, 2, PALETTE.white);
    rect(ctx, x + 4, y + 2, 4, 1, PALETTE.white);
    rect(ctx, x + w - 9, y + h - 6, 6, 2, PALETTE.white);
  }
  rect(ctx, x + Math.floor(w / 2), y, 1, h, '#8a5a3a');
  rect(ctx, x, y + Math.floor(h / 2), w, 1, '#8a5a3a');
  rect(ctx, x - 2, y + h + 1, w + 4, 1, PALETTE.mist);
}

function plant(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, opts: SceneOpts): void {
  rect(ctx, x, y + 6, 9, 7, PALETTE.wood);
  rect(ctx, x, y + 6, 9, 2, PALETTE.woodDark);
  rect(ctx, x + 1, y + 13, 7, 1, PALETTE.woodDark);
  const sway = opts.reduceMotion ? 0 : Math.round(Math.sin(t * 1.6 + x) * 0.9);
  rect(ctx, x + 4, y + 1, 1, 6, PALETTE.greenDeep);
  for (let i = 0; i < 3; i++) {
    const ly = y + i * 2;
    rect(ctx, x + 2 + sway, ly, 3, 1, PALETTE.green);
    rect(ctx, x + 5, ly + 1, 3, 1, PALETTE.greenLight);
    rect(ctx, x + 1 - sway, ly + 1, 2, 1, PALETTE.greenDeep);
  }
  rect(ctx, x + 3 + sway, y, 2, 1, PALETTE.greenLight);
}

interface NpcLook {
  coat: string;
  hair: string;
  skin: string;
  trousers?: string;
  coat2?: string;
}

/** 9×17 character sprite with a coat collar and stethoscope. */
function npc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: NpcLook,
  opts: SceneOpts,
  phase = 0,
): void {
  const bob = opts.reduceMotion ? 0 : Math.round(Math.sin(phase) * 0.6);
  const yy = y + bob;
  rect(ctx, x + 2, yy, 5, 2, look.hair);
  rect(ctx, x + 2, yy + 2, 5, 3, look.skin);
  rect(ctx, x + 1, yy + 1, 1, 3, look.hair);
  rect(ctx, x + 7, yy + 1, 1, 3, look.hair);
  rect(ctx, x + 3, yy + 3, 1, 1, PALETTE.ink);
  rect(ctx, x + 6, yy + 3, 1, 1, PALETTE.ink);
  rect(ctx, x + 1, yy + 5, 7, 7, look.coat);
  rect(ctx, x + 1, yy + 5, 7, 1, look.coat2 ?? PALETTE.mist);
  rect(ctx, x + 4, yy + 5, 1, 7, look.coat2 ?? PALETTE.mist);
  rect(ctx, x, yy + 6, 1, 5, look.coat);
  rect(ctx, x + 8, yy + 6, 1, 5, look.coat);
  rect(ctx, x + 2, yy + 6, 1, 4, PALETTE.steel);
  rect(ctx, x + 6, yy + 6, 1, 4, PALETTE.steel);
  rect(ctx, x + 3, yy + 9, 3, 1, PALETTE.steel);
  rect(ctx, x + 4, yy + 10, 1, 1, PALETTE.goldLight);
  rect(ctx, x + 2, yy + 12, 2, 4, look.trousers ?? PALETTE.navy);
  rect(ctx, x + 5, yy + 12, 2, 4, look.trousers ?? PALETTE.navy);
  rect(ctx, x + 1, yy + 16, 3, 1, PALETTE.ink);
  rect(ctx, x + 5, yy + 16, 3, 1, PALETTE.ink);
}

function patientInBed(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  opts: SceneOpts,
  blanket: string = PALETTE.blueLight,
): void {
  const breath = opts.reduceMotion ? 0 : Math.round(Math.sin(t * 1.1 + x * 0.1) * 0.8);
  circle(ctx, x + 3, y - 1, 3, PALETTE.ink);
  circle(ctx, x + 3, y - 1, 2, '#D9A074');
  rect(ctx, x + 2, y - 3, 4, 1, PALETTE.brown);
  rect(ctx, x + 3, y, 1, 1, '#B07850');
  rect(ctx, x + 7, y - 2 - breath, 24, 5 + breath, blanket);
  rect(ctx, x + 7, y - 2 - breath, 24, 1, PALETTE.white);
  rect(ctx, x + 7, y + 2, 24, 1, PALETTE.blueDeep);
}

function bed(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  rect(ctx, x - 1, y - 6, 2, 12, PALETTE.steel);
  rect(ctx, x + 26, y - 3, 2, 9, PALETTE.steel);
  rect(ctx, x, y, 28, 4, PALETTE.white);
  rect(ctx, x, y, 28, 1, PALETTE.mist);
  rect(ctx, x + 1, y + 4, 2, 3, PALETTE.navy);
  rect(ctx, x + 24, y + 4, 2, 3, PALETTE.navy);
  circle(ctx, x + 2, y + 7, 1, PALETTE.ink);
  circle(ctx, x + 25, y + 7, 1, PALETTE.ink);
  rect(ctx, x, y - 2, 7, 2, PALETTE.mist);
}

function monitor(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, opts: SceneOpts, color = PALETTE.green): void {
  rect(ctx, x, y, 20, 14, PALETTE.ink);
  rect(ctx, x + 1, y + 1, 18, 9, '#0f2a22');
  const off = opts.reduceMotion ? 0 : Math.floor(t * 16);
  for (let i = 0; i < 18; i++) {
    const p = (i + off) % 18;
    const v = p === 5 ? -2 : p === 6 ? 3 : p === 7 ? -1 : 0;
    rect(ctx, x + 1 + i, y + 5 + v, 1, 1, color);
  }
  rect(ctx, x + 2, y + 10, 5, 2, PALETTE.tealDeep);
  rect(ctx, x + 9, y + 10, 4, 2, PALETTE.blue);
  rect(ctx, x + 9, y + 14, 2, 4, PALETTE.steel);
  rect(ctx, x + 5, y + 18, 10, 1, PALETTE.steel);
}

function ivDrip(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, opts: SceneOpts): void {
  rect(ctx, x + 4, y, 1, 20, PALETTE.steel);
  rect(ctx, x, y + 20, 9, 1, PALETTE.steel);
  rect(ctx, x + 1, y + 1, 5, 6, PALETTE.mist);
  rect(ctx, x + 1, y + 3, 5, 4, PALETTE.blueLight);
  rect(ctx, x + 1, y + 1, 5, 1, PALETTE.white);
  rect(ctx, x + 3, y + 7, 1, 8, PALETTE.blueLight);
  if (!opts.reduceMotion && Math.floor(t * 2) % 2 === 0) rect(ctx, x + 3, y + 12, 1, 1, PALETTE.blue);
}

function chair(ctx: CanvasRenderingContext2D, x: number, y: number, color = PALETTE.tealDeep): void {
  rect(ctx, x, y - 5, 2, 7, color);
  rect(ctx, x, y, 8, 2, color);
  rect(ctx, x, y + 2, 8, 4, color);
  rect(ctx, x, y + 6, 1, 3, PALETTE.steel);
  rect(ctx, x + 7, y + 6, 1, 3, PALETTE.steel);
}

function desk(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  rect(ctx, x, y, w, 3, PALETTE.wood);
  rect(ctx, x, y, w, 1, '#E0A96D');
  rect(ctx, x + 1, y + 3, w - 2, 8, PALETTE.woodDark);
  rect(ctx, x + 3, y + 5, w - 10, 4, '#6E4630');
  rect(ctx, x + 2, y + 11, 2, 2, PALETTE.navy);
  rect(ctx, x + w - 4, y + 11, 2, 2, PALETTE.navy);
}

function bookshelf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  rect(ctx, x, y, w, h, PALETTE.woodDark);
  const spine = [PALETTE.red, PALETTE.teal, PALETTE.gold, PALETTE.violet, PALETTE.blue, PALETTE.green];
  const rowH = Math.floor((h - 4) / 3);
  for (let row = 0; row < 3; row++) {
    const base = y + 3 + row * rowH;
    rect(ctx, x + 2, base + rowH - 2, w - 4, 2, '#5c3a26');
    let bx = x + 2;
    let i = row * 3;
    while (bx < x + w - 4) {
      const bw = 2 + ((i * 7) % 2);
      const bh = Math.min(6, 4 + ((i * 5) % 3));
      rect(ctx, bx, base + rowH - 2 - bh, bw, bh, spine[i % spine.length]!);
      bx += bw + 1;
      i++;
    }
  }
}

function crossSign(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  rect(ctx, x, y, size, size, PALETTE.white);
  rect(ctx, x + 1, y + 1, size - 2, size - 2, '#EAF4F0');
  const arm = Math.max(2, Math.floor(size / 3));
  rect(ctx, x + Math.floor((size - arm) / 2), y + 2, arm, size - 4, color);
  rect(ctx, x + 2, y + Math.floor((size - arm) / 2), size - 4, arm, color);
}

function posters(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, opts: SceneOpts): void {
  rect(ctx, x, y, 14, 16, PALETTE.white);
  rect(ctx, x, y, 14, 2, PALETTE.teal);
  heart(ctx, x + 7, y + 8, PALETTE.red);
  rect(ctx, x + 3, y + 14, 8, 1, PALETTE.gray);
  rect(ctx, x + 17, y + 2, 10, 8, PALETTE.white);
  rect(ctx, x + 19, y + 4, 6, 1, PALETTE.gray);
  rect(ctx, x + 19, y + 6, 4, 1, PALETTE.gray);
  if (!opts.reduceMotion && Math.floor(t * 2) % 2 === 0) rect(ctx, x + 24, y + 7, 2, 2, PALETTE.green);
}

/** Draw one room interior at time `t` (seconds). */
export function drawRoomScene(
  ctx: CanvasRenderingContext2D,
  id: RoomSceneId,
  t: number,
  opts: SceneOpts,
): void {
  const tint = TINTS[id];
  ctx.clearRect(0, 0, ROOM_ART_W, ROOM_ART_H);
  shell(ctx, tint, opts);

  switch (id) {
    case 'reception': {
      window_(ctx, 74, 10, 28, 16, opts);
      // notice board with pinned notes
      rect(ctx, 8, 11, 34, 19, PALETTE.wood);
      rect(ctx, 9, 12, 32, 17, '#D9C7A8');
      rect(ctx, 12, 15, 8, 6, PALETTE.white);
      rect(ctx, 23, 14, 9, 8, PALETTE.goldLight);
      rect(ctx, 13, 24, 10, 3, PALETTE.white);
      rect(ctx, 26, 25, 8, 3, PALETTE.mint);
      rect(ctx, 15, 17, 2, 2, PALETTE.red);
      rect(ctx, 26, 17, 2, 2, PALETTE.blue);
      // reception desk + computer + phone
      desk(ctx, 18, 32, 46);
      rect(ctx, 23, 25, 13, 7, PALETTE.ink);
      rect(ctx, 24, 26, 11, 4, '#123a4a');
      rect(ctx, 25, 27, 8, 1, PALETTE.mint);
      rect(ctx, 25, 29, 5, 1, PALETTE.mint);
      rect(ctx, 40, 28, 5, 4, PALETTE.navy);
      rect(ctx, 41, 27, 3, 1, PALETTE.navy);
      rect(ctx, 30, 30, 10, 2, PALETTE.gold);
      // receptionist behind the counter
      npc(ctx, 34, 15, { coat: PALETTE.tealDeep, hair: '#3B2A20', skin: '#D9A074', coat2: PALETTE.mint }, opts, t * 1.2);
      // waiting chairs + fern + queue sign
      chair(ctx, 6, 40, PALETTE.tealDeep);
      chair(ctx, 84, 40, PALETTE.tealDeep);
      plant(ctx, 98, 30, t, opts);
      rect(ctx, 92, 10, 13, 7, PALETTE.white);
      rect(ctx, 93, 11, 11, 5, PALETTE.gold);
      rect(ctx, 95, 12, 7, 1, PALETTE.ink);
      rect(ctx, 95, 14, 4, 1, PALETTE.ink);
      break;
    }

    case 'exam': {
      posters(ctx, 84, 8, t, opts);
      bed(ctx, 14, 34);
      patientInBed(ctx, 16, 31, t, opts);
      // doctor standing with a chart
      npc(ctx, 58, 20, { coat: PALETTE.white, hair: '#1B2A41', skin: '#C98B6B' }, opts, t * 1.4);
      rect(ctx, 68, 30, 5, 6, PALETTE.mist);
      rect(ctx, 69, 32, 3, 1, PALETTE.gray);
      monitor(ctx, 44, 9, t, opts);
      // stool + instrument tray
      rect(ctx, 44, 40, 10, 2, PALETTE.steel);
      rect(ctx, 47, 42, 4, 4, PALETTE.steel);
      rect(ctx, 80, 36, 20, 2, PALETTE.mist);
      rect(ctx, 82, 38, 2, 6, PALETTE.steel);
      rect(ctx, 96, 38, 2, 6, PALETTE.steel);
      rect(ctx, 85, 33, 6, 3, PALETTE.white);
      rect(ctx, 87, 34, 2, 1, PALETTE.red);
      // sink in the corner
      rect(ctx, 4, 30, 8, 5, PALETTE.mist);
      rect(ctx, 5, 31, 6, 3, PALETTE.blueLight);
      rect(ctx, 7, 27, 1, 3, PALETTE.steel);
      break;
    }

    case 'er': {
      crossSign(ctx, 92, 8, 14, PALETTE.red);
      rect(ctx, 10, 9, 28, 9, PALETTE.redDeep);
      rect(ctx, 11, 10, 26, 7, PALETTE.red);
      rect(ctx, 14, 12, 3, 4, PALETTE.white);
      rect(ctx, 19, 12, 2, 4, PALETTE.white);
      rect(ctx, 23, 12, 3, 4, PALETTE.white);
      // gurney with a patient
      rect(ctx, 18, 36, 36, 2, PALETTE.mist);
      rect(ctx, 18, 38, 36, 1, PALETTE.steel);
      rect(ctx, 20, 39, 2, 5, PALETTE.steel);
      rect(ctx, 50, 39, 2, 5, PALETTE.steel);
      circle(ctx, 21, 44, 1, PALETTE.ink);
      circle(ctx, 51, 44, 1, PALETTE.ink);
      patientInBed(ctx, 20, 33, t, opts, PALETTE.mist);
      // defibrillator cart
      rect(ctx, 62, 27, 20, 15, PALETTE.white);
      rect(ctx, 63, 28, 18, 6, PALETTE.ink);
      for (let i = 0; i < 9; i++) {
        const p = (i + Math.floor(t * 14)) % 9;
        rect(ctx, 65 + i, 31 + (p === 3 ? -1 : p === 4 ? 1 : 0), 1, 1, PALETTE.green);
      }
      rect(ctx, 64, 36, 7, 4, PALETTE.gold);
      rect(ctx, 73, 36, 7, 4, PALETTE.gold);
      rect(ctx, 65, 37, 5, 1, PALETTE.ink);
      rect(ctx, 74, 37, 5, 1, PALETTE.ink);
      rect(ctx, 64, 42, 2, 2, PALETTE.navy);
      rect(ctx, 78, 42, 2, 2, PALETTE.navy);
      ivDrip(ctx, 56, 22, t, opts);
      npc(ctx, 86, 26, { coat: PALETTE.goldDeep, hair: '#2C1B12', skin: '#8D5524', coat2: PALETTE.goldLight }, opts, t * 1.6);
      break;
    }

    case 'cpr': {
      // padded dojo floor
      rect(ctx, 6, 44, 100, 16, PALETTE.blueDeep);
      rect(ctx, 6, 44, 100, 1, PALETTE.blue);
      for (let x = 14; x < 106; x += 16) rect(ctx, x, 44, 1, 16, '#1a4478');
      // wall emblem + BPM board
      circle(ctx, 20, 17, 11, 'rgba(255,154,162,0.16)');
      heart(ctx, 20, 17, PALETTE.pink);
      rect(ctx, 38, 9, 28, 13, PALETTE.ink);
      rect(ctx, 39, 10, 26, 11, '#1a1030');
      rect(ctx, 42, 13, 4, 5, PALETTE.pink);
      rect(ctx, 48, 13, 4, 5, PALETTE.pink);
      rect(ctx, 54, 13, 4, 5, PALETTE.pink);
      rect(ctx, 60, 15, 2, 1, PALETTE.pink);
      rect(ctx, 41, 19, 22, 1, PALETTE.steel);
      // pulsing target ring
      if (!opts.reduceMotion) {
        const r = 12 + (Math.floor(t * 2) % 2) * 3;
        ctx.strokeStyle = 'rgba(255,154,162,0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(78 - r / 2), Math.round(20 - r / 2), r, r);
      }
      // manikin on the mat
      rect(ctx, 34, 48, 34, 3, PALETTE.mist);
      rect(ctx, 34, 51, 34, 1, PALETTE.steel);
      circle(ctx, 40, 45, 3, '#D9A074');
      rect(ctx, 38, 43, 5, 1, PALETTE.brown);
      rect(ctx, 45, 46, 22, 4, PALETTE.goldLight);
      rect(ctx, 45, 46, 22, 1, PALETTE.gold);
      // kneeling trainee
      npc(ctx, 74, 26, { coat: PALETTE.white, hair: '#8A5A3A', skin: '#D9A074' }, opts, t * 1.8);
      // mat corner markers
      rect(ctx, 8, 46, 6, 1, PALETTE.gold);
      rect(ctx, 8, 49, 4, 1, PALETTE.gold);
      rect(ctx, 98, 46, 6, 1, PALETTE.gold);
      break;
    }

    case 'library': {
      bookshelf(ctx, 6, 9, 34, 31);
      bookshelf(ctx, 44, 9, 26, 31);
      // reading table with an open book and a lamp
      rect(ctx, 72, 34, 32, 3, PALETTE.wood);
      rect(ctx, 72, 34, 32, 1, '#E0A96D');
      rect(ctx, 76, 37, 2, 7, PALETTE.woodDark);
      rect(ctx, 98, 37, 2, 7, PALETTE.woodDark);
      rect(ctx, 79, 31, 18, 3, PALETTE.white);
      rect(ctx, 79, 31, 9, 3, PALETTE.mist);
      rect(ctx, 88, 31, 1, 3, PALETTE.gray);
      rect(ctx, 102, 23, 1, 11, PALETTE.steel);
      rect(ctx, 98, 21, 8, 3, PALETTE.goldLight);
      rect(ctx, 100, 24, 4, 1, 'rgba(255,233,168,0.7)');
      // globe + stacked books
      circle(ctx, 18, 46, 4, PALETTE.blue);
      rect(ctx, 15, 45, 2, 2, PALETTE.green);
      rect(ctx, 19, 47, 2, 1, PALETTE.greenLight);
      rect(ctx, 17, 50, 2, 2, PALETTE.woodDark);
      rect(ctx, 58, 46, 9, 2, PALETTE.red);
      rect(ctx, 59, 44, 8, 2, PALETTE.teal);
      rect(ctx, 58, 42, 7, 2, PALETTE.gold);
      break;
    }

    case 'shop': {
      // striped awning
      for (let i = 0; i < 8; i++) rect(ctx, 8 + i * 12, 8, 12, 6, i % 2 === 0 ? PALETTE.violet : PALETTE.white);
      rect(ctx, 8, 14, 96, 1, PALETTE.violetDeep);
      for (let i = 0; i < 8; i++) {
        rect(ctx, 8 + i * 12, 15, 6, 2, i % 2 === 0 ? PALETTE.violetDeep : PALETTE.mist);
        rect(ctx, 14 + i * 12, 15, 6, 2, i % 2 === 0 ? PALETTE.mist : PALETTE.violetDeep);
      }
      // counter with goods
      rect(ctx, 12, 32, 64, 3, PALETTE.wood);
      rect(ctx, 12, 32, 64, 1, '#E0A96D');
      rect(ctx, 12, 35, 64, 9, PALETTE.woodDark);
      rect(ctx, 16, 37, 56, 5, '#6E4630');
      // potted fern
      rect(ctx, 18, 27, 6, 5, PALETTE.woodDark);
      for (let i = 0; i < 3; i++) rect(ctx, 19 + i * 2, 22 + (i % 2), 2, 6, PALETTE.green);
      // warm lamp
      rect(ctx, 30, 28, 1, 4, PALETTE.steel);
      rect(ctx, 27, 25, 7, 3, PALETTE.goldLight);
      // fish tank
      rect(ctx, 40, 22, 16, 10, PALETTE.navy);
      rect(ctx, 41, 23, 14, 8, PALETTE.blueDeep);
      if (!opts.reduceMotion) {
        for (let i = 0; i < 3; i++) rect(ctx, 42 + ((t * 6 + i * 5) % 12), 25 + (i % 2) * 3, 2, 1, PALETTE.gold);
      } else {
        rect(ctx, 44, 26, 2, 1, PALETTE.gold);
      }
      // price tags
      rect(ctx, 60, 28, 5, 3, PALETTE.white);
      rect(ctx, 61, 29, 3, 1, PALETTE.ink);
      rect(ctx, 67, 28, 5, 3, PALETTE.white);
      rect(ctx, 68, 29, 3, 1, PALETTE.ink);
      // shopkeeper
      npc(ctx, 84, 24, { coat: PALETTE.violet, hair: '#6B3E1E', skin: '#F0C4A0', coat2: PALETTE.violetLight }, opts, t * 1.1);
      break;
    }

    case 'academy': {
      // chalkboard with first-aid steps
      rect(ctx, 7, 8, 64, 27, PALETTE.woodDark);
      rect(ctx, 8, 9, 62, 25, '#2D6A4F');
      rect(ctx, 8, 9, 62, 1, '#3d8a66');
      rect(ctx, 12, 12, 22, 2, PALETTE.greenLight);
      for (let i = 0; i < 3; i++) {
        rect(ctx, 12, 17 + i * 5, 3, 3, PALETTE.gold);
        rect(ctx, 17, 18 + i * 5, 26 - i * 5, 1, '#A8D5BA');
      }
      heart(ctx, 52, 17, PALETTE.pink);
      rect(ctx, 49, 23, 14, 1, PALETTE.greenLight);
      rect(ctx, 61, 21, 1, 5, PALETTE.greenLight);
      rect(ctx, 7, 35, 64, 2, PALETTE.wood);
      rect(ctx, 13, 34, 6, 1, PALETTE.white);
      // first-aid kit on a table
      rect(ctx, 76, 34, 28, 3, PALETTE.mist);
      rect(ctx, 76, 37, 2, 7, PALETTE.steel);
      rect(ctx, 102, 37, 2, 7, PALETTE.steel);
      rect(ctx, 82, 27, 14, 7, PALETTE.white);
      rect(ctx, 88, 26, 2, 1, PALETTE.steel);
      plus(ctx, 89, 30, PALETTE.red);
      // student desk
      rect(ctx, 14, 44, 24, 2, PALETTE.wood);
      rect(ctx, 14, 46, 2, 6, PALETTE.steel);
      rect(ctx, 36, 46, 2, 6, PALETTE.steel);
      rect(ctx, 18, 42, 9, 2, PALETTE.white);
      npc(ctx, 44, 20, { coat: PALETTE.white, hair: '#B07850', skin: '#8D5524' }, opts, t * 1.3);
      break;
    }

    case 'ward': {
      // curtain rail + privacy curtain
      rect(ctx, 2, 7, 108, 1, PALETTE.steel);
      rect(ctx, 2, 8, 28, 19, 'rgba(143,227,217,0.35)');
      rect(ctx, 4, 8, 1, 19, PALETTE.mint);
      rect(ctx, 28, 8, 1, 19, PALETTE.mint);
      for (let i = 0; i < 3; i++) {
        const bx = 4 + i * 36;
        bed(ctx, bx, 40);
        patientInBed(ctx, bx + 2, 37, t + i, opts, i === 1 ? PALETTE.pink : PALETTE.blueLight);
        ivDrip(ctx, bx + 30, 24, t + i, opts);
      }
      if (!opts.reduceMotion) {
        const nx = 8 + Math.abs(((t * 9) % 76) - 38) * 1.6;
        npc(ctx, nx, 45, { coat: PALETTE.white, hair: '#3B2A20', skin: '#C98B6B', coat2: PALETTE.mint }, opts, t * 3);
      }
      break;
    }

    default:
      break;
  }

  if (opts.night) {
    ctx.fillStyle = 'rgba(27,42,65,0.14)';
    ctx.fillRect(0, 6, ROOM_ART_W, ROOM_ART_H - 6);
  }
  ctx.strokeStyle = 'rgba(11,16,32,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, ROOM_ART_W - 1, ROOM_ART_H - 1);
}

/**
 * Small pixel-art skyline used at the bottom of the title screen:
 * Pixel General Hospital, two trees, a street lamp and a blinking sign.
 */
export function drawTitleGround(
  ctx: CanvasRenderingContext2D,
  t: number,
  opts: { reduceMotion: boolean },
): void {
  const W = 200;
  const H = 44;
  ctx.clearRect(0, 0, W, H);

  // ground
  rect(ctx, 0, 38, W, 6, '#16223a');
  rect(ctx, 0, 38, W, 1, PALETTE.tealDeep);

  // trees
  const tree = (x: number, scale: number): void => {
    rect(ctx, x + 3 * scale, 30, 2 * scale, 8, PALETTE.woodDark);
    circle(ctx, x + 4 * scale, 27, 6 * scale, PALETTE.greenDeep);
    circle(ctx, x + 2 * scale, 24, 4 * scale, PALETTE.green);
    circle(ctx, x + 7 * scale, 25, 3 * scale, PALETTE.green);
  };
  tree(16, 1);
  tree(174, 1);

  // hospital building
  rect(ctx, 56, 12, 88, 26, '#E8EFF2');
  rect(ctx, 56, 12, 88, 2, PALETTE.mist);
  rect(ctx, 54, 9, 92, 4, PALETTE.navy);
  rect(ctx, 58, 4, 84, 6, '#F4F7F5');
  rect(ctx, 58, 4, 84, 1, PALETTE.mist);
  // roof sign
  rect(ctx, 84, 1, 32, 5, PALETTE.redDeep);
  rect(ctx, 85, 2, 30, 3, PALETTE.red);
  plus(ctx, 100, 3, PALETTE.white);
  // windows (lit at random-looking but deterministic times)
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 62 + col * 16;
      const y = 17 + row * 9;
      const on = opts.reduceMotion || Math.floor(t * 0.7 + col + row * 3) % 4 !== 0;
      rect(ctx, x, y, 10, 6, PALETTE.navy);
      rect(ctx, x + 1, y + 1, 8, 4, on ? PALETTE.goldLight : '#2C3E5C');
      if (on) rect(ctx, x + 1, y + 1, 8, 1, '#FFF8DC');
    }
  }
  // entrance
  rect(ctx, 92, 30, 16, 8, PALETTE.blueLight);
  rect(ctx, 92, 30, 16, 1, PALETTE.white);
  rect(ctx, 99, 30, 2, 8, PALETTE.mist);
  // street lamp
  rect(ctx, 44, 22, 1, 16, PALETTE.steel);
  rect(ctx, 42, 20, 5, 2, PALETTE.goldLight);
  if (!opts.reduceMotion) {
    ctx.fillStyle = 'rgba(255,233,168,0.10)';
    ctx.fillRect(36, 22, 18, 16);
  }
}

/**
 * One animation loop shared by every room canvas on the hub.
 * Painting is throttled to ~11 fps: pixel art looks intentional and the CPU
 * cost stays negligible even with eight live scenes.
 */
export class HospitalRooms {
  private items: { id: RoomSceneId; ctx: CanvasRenderingContext2D }[] = [];
  private raf = 0;
  private last = 0;
  private startedAt = 0;
  private opts: SceneOpts;

  constructor(reduceMotion: boolean) {
    const hour = new Date().getHours();
    this.opts = { reduceMotion, night: hour < 6 || hour >= 20 };
  }

  add(id: RoomSceneId, canvas: HTMLCanvasElement): void {
    canvas.width = ROOM_ART_W;
    canvas.height = ROOM_ART_H;
    canvas.style.imageRendering = 'pixelated';
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    this.items.push({ id, ctx });
    // Paint one frame immediately so cards never show an empty canvas.
    drawRoomScene(ctx, id, 0, this.opts);
  }

  start(): void {
    this.startedAt = performance.now();
    const tick = (now: number): void => {
      this.raf = requestAnimationFrame(tick);
      if (now - this.last < 90) return;
      this.last = now;
      const t = (now - this.startedAt) / 1000;
      for (const item of this.items) drawRoomScene(item.ctx, item.id, t, this.opts);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
  }
}
