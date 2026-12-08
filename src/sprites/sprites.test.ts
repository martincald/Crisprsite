import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import { cowShapes, type CowOptions } from './cow';
import { tickShapes } from './tick';

const require = createRequire(import.meta.url);
const cowJs = require('../../reference/sprites/cow.js') as (o: object) => string;
const tickJs = require('../../reference/sprites/tick.js') as (c: string, l: string, e?: boolean) => string;

/** All `d` attributes in an SVG string, in order. */
const ds = (svg: string) => [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
/** Our shapes minus circles and ellipses (the original uses <circle>/<ellipse>). */
const N = '[\\d.-]+';
const ELLIPSE = `M${N} ${N} A${N} ${N} 0 1 0 ${N} ${N} A${N} ${N} 0 1 0 ${N} ${N} Z`;
const ellipseOnly = new RegExp(`^(${ELLIPSE} ?)+$`);
const pathsOnly = (s: { d: string }[]) => s.map((x) => x.d).filter((d) => !ellipseOnly.test(d));

describe('cow port matches reference/sprites/cow.js', () => {
  const cases: CowOptions[] = [
    { mouth: 'open' },
    { mouth: 'half' },
    { mouth: 'closed' },
    { mouth: 'open', edit: 'amber', mood: 'hurt' },
    { mouth: 'half', edit: 'lime', detail: 'simple' },
  ];
  for (const c of cases) {
    it(JSON.stringify(c), () => {
      expect(pathsOnly(cowShapes(c))).toEqual(ds(cowJs(c)));
    });
  }
});

describe('tick port matches reference/sprites/tick.js', () => {
  it('normal and edited', () => {
    // tick.js joins the 8 legs as separate <path>s; we join them into one d.
    const ref = ds(tickJs('#22D3EE', '#0E9FB8'));
    const ours = pathsOnly(tickShapes('cyan'));
    expect(ours[0]).toBe(ref.slice(0, 8).join(' '));
    expect(ours.slice(1)).toEqual(ref.slice(8));
    const refE = ds(tickJs('#22D3EE', '#0E9FB8', true));
    expect(pathsOnly(tickShapes('cyan', true)).slice(1)).toEqual(refE.slice(8));
  });
});
