// Port of reference/sprites/cow.js. Same path math, returned as shapes.
import { circle, ellipse, type Matrix, type Shape } from './shapes';

export type Mouth = 'open' | 'half' | 'closed';
export type Dir = 'right' | 'left' | 'up' | 'down';
export type DnaColor = 'cyan' | 'magenta' | 'amber' | 'lime';
export type CowEdit = 'none' | DnaColor;

export const DNA: Record<DnaColor, string> = {
  cyan: '#22D3EE',
  magenta: '#F472B6',
  amber: '#FBBF24',
  lime: '#A3E635',
};

const SPOT: Record<CowEdit, string> = { none: '#24242B', ...DNA };

export const MOUTH_ANGLE: Record<Mouth, number> = { open: 32, half: 16, closed: 2 };

/** The cow's viewBox. Its centre (48, 54) is the body centre. */
export const COW_VIEWBOX = { x: -10, y: -4, w: 116, h: 116 } as const;

/**
 * Direction transforms from cow.js, written as matrices so canvas can use them:
 * left  = matrix(-1 0 0 1 96 0)
 * up    = rotate(-90 48 54)
 * down  = rotate(-90 48 54) matrix(-1 0 0 1 96 0)
 */
export const COW_TURN: Record<Dir, Matrix> = {
  right: [1, 0, 0, 1, 0, 0],
  left: [-1, 0, 0, 1, 96, 0],
  up: [0, -1, 1, 0, -6, 102],
  down: [0, 1, 1, 0, -6, 6],
};

export type CowOptions = {
  mouth?: Mouth;
  edit?: CowEdit;
  mood?: 'happy' | 'hurt';
  detail?: 'full' | 'simple';
};

const cache = new Map<string, Shape[]>();

export function cowShapes({ mouth = 'open', edit = 'none', mood = 'happy', detail = 'full' }: CowOptions = {}): Shape[] {
  const key = `${mouth}|${edit}|${mood}|${detail}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const a = MOUTH_ANGLE[mouth];
  const cx = 48;
  const cy = 54;
  const R = 40;
  const Q = (deg: number, r: number): [number, number] => {
    const t = (deg * Math.PI) / 180;
    return [+(cx + r * Math.cos(t)).toFixed(2), +(cy - r * Math.sin(t)).toFixed(2)];
  };
  const P = (deg: number, r: number) => Q(deg, r).join(' ');

  const body = `M${cx} ${cy} L${P(a, R - 5)} Q${P(a, R)} ${P(a + 7, R)} A${R} ${R} 0 1 0 ${P(-a - 7, R)} Q${P(-a, R)} ${P(-a, R - 5)} Z`;
  const muzzle = `M${P(a, R - 5)} Q${P(a, R)} ${P(a + 7, R)} A${R} ${R} 0 0 0 ${P(a + 22, R)} C${P(a + 19, 28)} ${P(a + 10, 21)} ${P(a, 21)} Z`;
  const chin = `M${P(-a, R - 5)} Q${P(-a, R)} ${P(-a - 7, R)} A${R} ${R} 0 0 1 ${P(-a - 15, R)} C${P(-a - 12, 31)} ${P(-a - 6, 27)} ${P(-a, 27)} Z`;
  const left = `M${P(160, R)} A${R} ${R} 0 0 0 ${P(200, R)} C${P(196, 30)} ${P(188, 24)} ${P(178, 25)} C${P(170, 26)} ${P(163, 31)} ${P(160, R)} Z`;
  const belly = `M${P(222, R)} A${R} ${R} 0 0 0 ${P(262, R)} C${P(258, 30)} ${P(248, 25)} ${P(240, 27)} C${P(232, 29)} ${P(224, 32)} ${P(222, R)} Z`;
  const shade = `M${P(190, R)} A${R} ${R} 0 0 0 ${P(300, R)} A46 46 0 0 1 ${P(190, R)} Z`;
  const n = Q(a + 8, 33);
  const spot = SPOT[edit];
  const glow = edit !== 'none';
  const full = detail !== 'simple';

  const shapes: Shape[] = [];
  if (full) {
    shapes.push({ d: 'M12 69 C5 70, 1.5 75, 2.8 84', stroke: '#EADCC0', strokeWidth: 3.2 });
    shapes.push({ d: 'M2.8 82 C-0.6 84.5, -1 90, 2.6 94 C6 90, 6.2 84.5, 2.8 82 Z', fill: '#24242B' });
  }
  shapes.push(
    { d: 'M30 22.8 C22 10, 12 8, 6 11 C8 19, 14 27, 20.4 30.9 Z', fill: '#24242B' },
    { d: 'M26.5 22.5 C21 15, 14 12.5, 10 13.5 C12.5 18.5, 16.5 23.5, 21.5 27 Z', fill: '#F4A3B5' },
    { d: 'M43 16 C40.5 9, 43.5 4, 49 1.5 C46.5 6, 46.5 11, 49.5 15 Z', fill: '#D6C6A4' },
    { d: 'M53.1 17.4 C52 9, 58 4, 67 3 C63.5 7, 63 13, 63 20.2 Z', fill: '#EFE3C8' },
    { d: body, fill: '#FBF6EC' },
    { d: left, fill: spot, glow },
    { d: belly, fill: spot, glow },
    {
      d: 'M45 28 C46 21.5, 52 19, 58 20.5 C64 22, 65.5 29, 62.5 34.5 C59 40, 50.5 40.5, 46.5 37 C43.5 34.5, 43.5 31, 45 28 Z',
      fill: spot,
      glow,
    },
  );
  if (full) shapes.push({ d: ellipse(60, 76, 4.2, 3.4), fill: spot, glow });
  shapes.push({ d: muzzle, fill: '#F29BB0' }, { d: circle(n[0], n[1], 1.5), fill: '#B85C74' });
  if (full) shapes.push({ d: chin, fill: '#F6C6D0' }, { d: shade, fill: 'rgba(60,40,20,0.10)' });
  shapes.push({ d: circle(55.5, 29.5, 6.4), fill: '#FFFFFF' });
  if (mood === 'hurt') {
    shapes.push({ d: 'M52.8 26.8 L58.2 32.2 M58.2 26.8 L52.8 32.2', stroke: '#101014', strokeWidth: 2.2 });
  } else {
    shapes.push({ d: circle(57.2, 29.9, 3.7), fill: '#101014' }, { d: circle(58.6, 28.3, 1.3), fill: '#fff' });
  }

  cache.set(key, shapes);
  return shapes;
}

/** Glow colour for an edited cow: the DNA colour at 60% alpha ("99" in cow.js). */
export function cowGlow(edit: CowEdit): string | undefined {
  return edit === 'none' ? undefined : `${DNA[edit]}99`;
}
