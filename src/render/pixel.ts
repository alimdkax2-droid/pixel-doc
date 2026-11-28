/** Tiny pixel-drawing helpers shared by the procedural scenes. */

export const PALETTE = {
  ink: '#0B1020',
  navy: '#1B2A41',
  slate: '#2C3E5C',
  steel: '#4A5D7E',
  gray: '#A8B5C2',
  mist: '#D5DEE6',
  white: '#F4F7F5',
  tealDeep: '#14867D',
  teal: '#2EC4B6',
  mint: '#8FE3D9',
  greenDeep: '#2D6A4F',
  green: '#52B788',
  greenLight: '#B7E4C7',
  blueDeep: '#1D4E89',
  blue: '#4EA8DE',
  blueLight: '#A9D6F5',
  redDeep: '#9D1F2E',
  red: '#E63946',
  pink: '#FF9AA2',
  goldDeep: '#F28C28',
  gold: '#FFC93C',
  goldLight: '#FFE9A8',
  violetDeep: '#5B3CC4',
  violet: '#8E5CF7',
  violetLight: '#D3BFFF',
  wood: '#C98B4A',
  woodDark: '#8A5A3A',
  brown: '#3B2A20',
} as const;

export function setupCanvas(canvas: HTMLCanvasElement, w: number, h: number): CanvasRenderingContext2D {
  canvas.width = w;
  canvas.height = h;
  canvas.style.imageRendering = 'pixelated';
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

export function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function frame(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, border: string): void {
  rect(ctx, x, y, w, h, border);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
}

export function circle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const span = Math.floor(Math.sqrt(r * r - y * y));
    ctx.fillRect(Math.round(cx - span), Math.round(cy + y), span * 2 + 1, 1);
  }
}

/** 3×5 bitmap font for HUD numbers and small labels on canvas. */
const GLYPHS: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'],
  '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'],
  '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'],
  '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'],
  '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'],
  '9': ['111', '101', '111', '001', '111'],
  ':': ['000', '010', '000', '010', '000'],
  '.': ['000', '000', '000', '000', '010'],
  '/': ['001', '001', '010', '100', '100'],
  '%': ['101', '001', '010', '100', '101'],
  '°': ['111', '101', '111', '000', '000'],
  C: ['111', '100', '100', '100', '111'],
  b: ['100', '100', '111', '101', '111'],
  p: ['111', '101', '111', '100', '100'],
  m: ['101', '111', '101', '101', '101'],
  ' ': ['000', '000', '000', '000', '000'],
};

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string = PALETTE.ink,
  scale = 1,
): number {
  let cursor = x;
  for (const ch of text) {
    const glyph = GLYPHS[ch];
    if (glyph) {
      glyph.forEach((row, ry) => {
        for (let rx = 0; rx < row.length; rx++) {
          if (row[rx] === '1') {
            ctx.fillStyle = color;
            ctx.fillRect(cursor + rx * scale, y + ry * scale, scale, scale);
          }
        }
      });
    }
    cursor += 4 * scale;
  }
  return cursor - x;
}

export function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string): void {
  rect(ctx, cx - 2, cy - 1, 2, 2, color);
  rect(ctx, cx + 1, cy - 1, 2, 2, color);
  rect(ctx, cx - 3, cy, 7, 2, color);
  rect(ctx, cx - 2, cy + 2, 5, 1, color);
  rect(ctx, cx - 1, cy + 3, 3, 1, color);
  rect(ctx, cx, cy + 4, 1, 1, color);
}

export function plus(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string): void {
  rect(ctx, cx - 1, cy - 3, 3, 7, color);
  rect(ctx, cx - 3, cy - 1, 7, 3, color);
}
