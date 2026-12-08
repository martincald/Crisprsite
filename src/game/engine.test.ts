import { describe, expect, it } from 'vitest';
import { COLS, MAZE, ROWS, TUNNEL_ROW, cellAt } from './maze';
import { EDIT_SECONDS, SCORE, editTick, newGame, position, setDirection, step, type Game } from './engine';

const DT = 1 / 120;
function run(g: Game, seconds: number) {
  for (let i = 0; i < Math.round(seconds / DT); i++) step(g, DT);
}
function play(g: Game) {
  g.phase = 'playing';
  g.phaseTime = 0;
}
/** Park every tick in the house so they can't interfere. */
function parkTicks(g: Game) {
  for (const k of g.ticks) {
    k.mode = 'house';
    k.wait = 999;
  }
}

describe('maze', () => {
  it('is 19 by 13', () => {
    expect(MAZE.length).toBe(ROWS);
    for (const row of MAZE) expect(row.length).toBe(COLS);
  });
  it('wraps the tunnel row only', () => {
    expect(cellAt(-1, TUNNEL_ROW)).toBe('_');
    expect(cellAt(COLS, TUNNEL_ROW)).toBe('_');
    expect(cellAt(-1, 3)).toBe('#');
  });
});

describe('cow', () => {
  it('queues a turn pressed early and takes it at the junction', () => {
    const g = newGame(() => 0);
    play(g);
    parkTicks(g);
    // Cow starts at (8,11). Go left, and press "up" early: the first opening up is column 4.
    setDirection(g, 'left');
    run(g, 0.05);
    setDirection(g, 'up');
    run(g, 1.5);
    expect(g.cow.tx).toBe(4);
    expect(g.cow.ty).toBeLessThan(11);
  });

  it('wraps through the tunnel on row 7', () => {
    const g = newGame(() => 0);
    play(g);
    parkTicks(g);
    Object.assign(g.cow, { tx: 1, ty: TUNNEL_ROW, dir: 'left', t: 0, next: 'left' });
    run(g, 0.6);
    expect(g.cow.tx).toBeGreaterThan(15);
    expect(g.cow.ty).toBe(TUNNEL_ROW);
  });

  it('scores grass and ends the round when every dot is gone', () => {
    const g = newGame(() => 0);
    play(g);
    parkTicks(g);
    setDirection(g, 'right');
    run(g, 0.3);
    expect(g.score).toBeGreaterThanOrEqual(SCORE.grass);
    for (const row of g.grid) for (let x = 0; x < row.length; x++) if (row[x] === '.') row[x] = '_';
    g.grassLeft = 1;
    g.grid[11][9] = '.';
    Object.assign(g.cow, { tx: 9, ty: 11, dir: null, t: 0 });
    step(g, DT);
    expect(g.phase).toBe('clear');
  });
});

describe('CRISPR edits', () => {
  it('a strand edits only the tick with the same colour', () => {
    const g = newGame(() => 0);
    play(g);
    editTick(g, 'magenta');
    for (const k of g.ticks) expect(k.editedFor > 0).toBe(k.color === 'magenta');
    expect(g.unlocked.has('magenta')).toBe(true);
    expect(g.events.at(-1)).toEqual({ type: 'strand', color: 'magenta', first: true });
    editTick(g, 'magenta');
    expect(g.events.at(-1)).toEqual({ type: 'strand', color: 'magenta', first: false });
  });

  it('amber slows the cow as an off-target effect', () => {
    const g = newGame(() => 0);
    editTick(g, 'amber');
    expect(g.cow.slowFor).toBe(5);
    editTick(g, 'cyan');
    expect(g.cow.slowFor).toBe(5);
  });

  it('the edit wears off after 8 seconds', () => {
    const g = newGame(() => 0);
    play(g);
    parkTicks(g);
    editTick(g, 'cyan');
    run(g, EDIT_SECONDS - 0.1);
    expect(g.ticks[0].editedFor).toBeGreaterThan(0);
    run(g, 0.2);
    expect(g.ticks[0].editedFor).toBe(0);
  });

  it('eating an edited tick scores 200 and sends it home', () => {
    const g = newGame(() => 0);
    play(g);
    parkTicks(g);
    const k = g.ticks[0];
    Object.assign(k, { mode: 'active', tx: 9, ty: 11, dir: null, t: 0 });
    editTick(g, 'cyan');
    Object.assign(g.cow, { tx: 9, ty: 11, dir: null, t: 0 });
    const before = g.score;
    step(g, DT);
    expect(g.score - before).toBeGreaterThanOrEqual(SCORE.tick);
    expect(k.mode).toBe('returning');
  });

  it('an unedited tick costs a life', () => {
    const g = newGame(() => 0);
    play(g);
    parkTicks(g);
    const k = g.ticks[1];
    Object.assign(k, { mode: 'active', tx: 9, ty: 11, dir: null, t: 0 });
    editTick(g, 'cyan'); // a different colour does not protect you
    Object.assign(g.cow, { tx: 9, ty: 11, dir: null, t: 0 });
    step(g, DT);
    expect(g.lives).toBe(2);
    expect(g.phase).toBe('dying');
    expect(g.cow.hurtFor).toBeGreaterThan(0);
  });
});

describe('ticks', () => {
  it('leave the house and reach the maze', () => {
    const g = newGame(() => 0.5);
    play(g);
    g.cow.tx = 1; // keep the cow out of the way
    g.cow.ty = 11;
    const seenActive = new Set<string>();
    for (let i = 0; i < 12 * 120; i++) {
      step(g, DT);
      g.phase = 'playing'; // ignore hits on the cow; this is only about leaving the house
      for (const k of g.ticks) if (k.mode === 'active') seenActive.add(k.color);
    }
    expect([...seenActive].sort()).toEqual(['amber', 'cyan', 'lime', 'magenta']);
    for (const k of g.ticks) {
      const p = position(k);
      expect(Number.isFinite(p.x) && Number.isFinite(p.y)).toBe(true);
    }
  });
});

describe('eaten ticks', () => {
  it('always make it back to the house', () => {
    const starts = [
      [1, 1], [17, 1], [1, 11], [17, 11], [9, 3], [4, 7], [14, 7], [8, 9], [1, 5], [17, 9],
    ];
    for (const color of ['cyan', 'magenta', 'amber', 'lime'] as const) {
      for (const [x, y] of starts) {
        const g = newGame(() => 0.3);
        play(g);
        parkTicks(g);
        Object.assign(g.cow, { tx: 1, ty: 3 });
        const k = g.ticks.find((t) => t.color === color)!;
        Object.assign(k, { mode: 'returning', tx: x, ty: y, dir: null, t: 0, editedFor: 0 });
        for (let i = 0; i < 6 * 120 && k.mode === 'returning'; i++) {
          step(g, DT);
          g.phase = 'playing';
        }
        expect(`${color} from ${x},${y}: ${k.mode}`).toBe(`${color} from ${x},${y}: house`);
      }
    }
  });
});
