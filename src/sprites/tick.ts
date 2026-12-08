// Port of reference/sprites/tick.js. Same path math, returned as shapes.
import { circle, ellipse, type Shape } from './shapes';
import type { DnaColor } from './cow';

export const TICK_VIEWBOX = { x: 0, y: 0, w: 40, h: 40 } as const;

/** Body, legs and name for each tick (from Tick.dc.html). */
export const TICKS: Record<DnaColor, { body: string; legs: string; name: string }> = {
  cyan: { body: '#22D3EE', legs: '#0E9FB8', name: 'BABS' },
  magenta: { body: '#F472B6', legs: '#C94C8E', name: 'ANA' },
  amber: { body: '#FBBF24', legs: '#C78E0B', name: 'RESI' },
  lime: { body: '#A3E635', legs: '#71A81A', name: 'BACK' },
};

const EDITED_BODY = '#3A4A8F';
const EDITED_LEGS = '#2C3870';

const LEGS = [
  'M13 17 L7.5 12.5 L4 14',
  'M12 21 L5.5 20 L2.5 23',
  'M12.5 25 L6.5 27.5 L4.5 32',
  'M14.5 28.5 L11 33 L10.5 37.5',
  'M27 17 L32.5 12.5 L36 14',
  'M28 21 L34.5 20 L37.5 23',
  'M27.5 25 L33.5 27.5 L35.5 32',
  'M25.5 28.5 L29 33 L29.5 37.5',
].join(' ');

const cache = new Map<string, Shape[]>();

export function tickShapes(color: DnaColor, edited = false): Shape[] {
  const key = `${color}|${edited}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const body = edited ? EDITED_BODY : TICKS[color].body;
  const leg = edited ? EDITED_LEGS : TICKS[color].legs;
  const shapes: Shape[] = [
    { d: LEGS, stroke: leg, strokeWidth: 2.4 },
    { d: 'M17.2 10 L18.4 4.5 M22.8 10 L21.6 4.5', stroke: leg, strokeWidth: 2.2 },
    { d: ellipse(20, 10.5, 4.2, 3), fill: leg },
    {
      d: 'M20 12 C28 12, 30.5 19, 30 25 C29.5 32, 25 36.5, 20 36.5 C15 36.5, 10.5 32, 10 25 C9.5 19, 12 12, 20 12 Z',
      fill: body,
    },
    {
      d: 'M20 12 C25.5 12, 27.5 15.5, 27.5 19 C27.5 22.5, 24 24.5, 20 24.5 C16 24.5, 12.5 22.5, 12.5 19 C12.5 15.5, 14.5 12, 20 12 Z',
      fill: 'rgba(0,0,0,0.22)',
    },
    { d: 'M13.5 31 Q16 33.5 20 33.6 Q24 33.5 26.5 31', stroke: 'rgba(0,0,0,0.18)', strokeWidth: 1.4 },
    ...tickEyes(edited),
  ];
  cache.set(key, shapes);
  return shapes;
}

/** Just the eyes. Used for a tick that was eaten and is heading home. */
export function tickEyes(edited = false): Shape[] {
  return [
    { d: circle(16.6, 19, 3.4), fill: '#fff' },
    { d: circle(23.4, 19, 3.4), fill: '#fff' },
    edited
      ? { d: 'M15 19.2 Q16.6 17.6 18.2 19.2 M21.8 19.2 Q23.4 17.6 25 19.2', stroke: '#101014', strokeWidth: 1.6 }
      : { d: `${circle(17.6, 19.6, 1.7)} ${circle(24.4, 19.6, 1.7)}`, fill: '#101014' },
  ];
}
