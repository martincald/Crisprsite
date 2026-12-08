import type { Matrix, Shape } from './shapes';

const pathCache = new Map<string, Path2D>();

function path(d: string): Path2D {
  let p = pathCache.get(d);
  if (!p) {
    p = new Path2D(d);
    pathCache.set(d, p);
  }
  return p;
}

/**
 * Draw sprite shapes into the current canvas transform. The caller positions
 * and scales the sprite's viewBox; `turn` is the sprite's own direction matrix.
 */
export function drawShapes(
  ctx: CanvasRenderingContext2D,
  shapes: Shape[],
  turn?: Matrix,
  glow?: { color: string; blur: number },
) {
  ctx.save();
  if (turn) ctx.transform(...turn);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of shapes) {
    const p = path(s.d);
    if (s.glow && glow) {
      ctx.shadowColor = glow.color;
      ctx.shadowBlur = glow.blur;
    }
    if (s.fill) {
      ctx.fillStyle = s.fill;
      ctx.fill(p);
    }
    if (s.stroke) {
      ctx.strokeStyle = s.stroke;
      ctx.lineWidth = s.strokeWidth ?? 1;
      ctx.stroke(p);
    }
    if (s.glow && glow) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
}
