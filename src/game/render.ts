import { drawShapes } from '../sprites/canvas';
import { COW_TURN, COW_VIEWBOX, DNA, cowShapes, type CowEdit } from '../sprites/cow';
import { TICK_VIEWBOX, tickEyes, tickShapes } from '../sprites/tick';
import { STRAND_PATHS } from '../sprites/Sprites';
import { mouthFrame, position, showsEdited, type Game } from './engine';
import { COLS, ROWS, STRANDS } from './maze';

export const TILE = 36;
export const WIDTH = COLS * TILE; // 684
export const HEIGHT = ROWS * TILE; // 468
const COW_SIZE = 48;
const TICK_SIZE = 34;

const WALL = '#1F2A5C';
const GRASS = '#E9D8A6';
const STAGE = '#07090D';

const strandPaths = STRAND_PATHS.map((d) => new Path2D(d));

/** The colour the cow's patches take: the most recent edit still active. */
export function cowEdit(g: Game): CowEdit {
  let best: CowEdit = 'none';
  let most = 0;
  for (const k of g.ticks) {
    if (k.editedFor > most) {
      most = k.editedFor;
      best = k.color;
    }
  }
  return best;
}

export type RenderOptions = {
  /** CSS pixels per maze pixel (1 on desktop, smaller on phones). */
  scale: number;
  dpr: number;
  paused: boolean;
};

export function render(ctx: CanvasRenderingContext2D, g: Game, o: RenderOptions) {
  const k = o.scale * o.dpr;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.fillStyle = STAGE;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Walls, grass and strands
  for (let y = 0; y < ROWS; y++) {
    const row = g.grid[y];
    for (let x = 0; x < COLS; x++) {
      const c = row[x];
      if (c === '#') {
        ctx.fillStyle = WALL;
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
      } else if (c === '.') {
        ctx.fillStyle = GRASS;
        ctx.beginPath();
        ctx.arc(x * TILE + TILE / 2, y * TILE + TILE / 2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (c === 'o') {
        drawStrand(ctx, x, y, DNA[STRANDS[`${x},${y}`]]);
      }
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, WIDTH, HEIGHT);
  ctx.clip();

  // Ticks
  for (const t of g.ticks) {
    const p = position(t);
    const shapes = t.mode === 'returning' ? tickEyes() : tickShapes(t.color, showsEdited(t));
    eachWrap(p.x, (x) => {
      ctx.save();
      ctx.translate(x * TILE + TILE / 2 - TICK_SIZE / 2, p.y * TILE + TILE / 2 - TICK_SIZE / 2);
      ctx.scale(TICK_SIZE / TICK_VIEWBOX.w, TICK_SIZE / TICK_VIEWBOX.h);
      drawShapes(ctx, shapes);
      ctx.restore();
    });
  }

  // Cow
  const cow = g.cow;
  const cp = position(cow);
  const edit = cowEdit(g);
  const shownSize = COW_SIZE * o.scale;
  const shapes = cowShapes({
    mouth: mouthFrame(cow),
    edit,
    mood: cow.hurtFor > 0 ? 'hurt' : 'happy',
    detail: shownSize < 40 ? 'simple' : 'full',
  });
  const s = COW_SIZE / COW_VIEWBOX.w;
  eachWrap(cp.x, (x) => {
    ctx.save();
    ctx.translate(x * TILE + TILE / 2 - COW_SIZE / 2, cp.y * TILE + TILE / 2 - COW_SIZE / 2);
    ctx.scale(s, s);
    ctx.translate(-COW_VIEWBOX.x, -COW_VIEWBOX.y);
    drawShapes(
      ctx,
      shapes,
      COW_TURN[cow.facing],
      edit === 'none' ? undefined : { color: `${DNA[edit]}99`, blur: 6 * k },
    );
    ctx.restore();
  });
  ctx.restore();

  // Banners
  if (o.paused) banner(ctx, 'PAUSED', '#EDEEF2');
  else if (g.phase === 'ready') banner(ctx, 'READY!', '#7BD88F');
}

function drawStrand(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  const size = 28;
  ctx.save();
  ctx.translate(x * TILE + (TILE - size) / 2, y * TILE + (TILE - size) / 2);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const p of strandPaths) ctx.stroke(p);
  ctx.restore();
}

/** Draw at x and, near the tunnel edges, at the wrapped copy too. */
function eachWrap(x: number, draw: (x: number) => void) {
  draw(x);
  if (x < 0.5) draw(x + COLS);
  if (x > COLS - 1.5) draw(x - COLS);
}

function banner(ctx: CanvasRenderingContext2D, text: string, color: string) {
  // Row 9, just below the tick house.
  const y = 9 * TILE + TILE / 2;
  ctx.font = '16px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = STAGE;
  ctx.fillRect(WIDTH / 2 - w / 2, y - 16, w, 32);
  ctx.fillStyle = color;
  ctx.fillText(text, WIDTH / 2, y + 1);
}
