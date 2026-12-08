// Moo-Man game rules. Pure TypeScript, no DOM: the canvas and React read this state.
import type { Dir, DnaColor } from '../sprites/cow';
import { COLS, MAZE, ROWS, STRANDS, cellAt, findCell, inHouse } from './maze';

export const DIRS: Record<Dir, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  down: { x: 0, y: 1 },
  right: { x: 1, y: 0 },
};
/** Tie-break order when two moves are equally good. */
const DIR_ORDER: Dir[] = ['up', 'left', 'down', 'right'];
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

export const SPEED = { cow: 5.5, tick: 5, edited: 3, leaving: 4, returning: 10 } as const; // tiles per second
export const SCORE = { grass: 10, dna: 50, tick: 200 } as const;
export const EDIT_SECONDS = 8;
export const BLINK_SECONDS = 2;
export const SLOW_SECONDS = 5;
export const SLOW_FACTOR = 0.8;
export const HURT_SECONDS = 0.6;
export const START_LIVES = 3;
export const TICK_ORDER: DnaColor[] = ['cyan', 'magenta', 'amber', 'lime'];

const READY_SECONDS = 1.6;
const DYING_SECONDS = 1.2;
const HIT_DISTANCE = 0.6;
/** Seconds a tick waits in the house before it comes out, at round start and after being eaten. */
const FIRST_WAIT: Record<DnaColor, number> = { cyan: 0, magenta: 3, amber: 6, lime: 9 };
const RESPAWN_WAIT: Record<DnaColor, number> = { cyan: 3, magenta: 3, amber: 3, lime: 1 };
const PATROL = [
  { x: 1, y: 1 },
  { x: 17, y: 1 },
  { x: 17, y: 11 },
  { x: 1, y: 11 },
];

/** Moves along the grid: from tile (tx, ty) towards the next tile in `dir`, `t` of the way there. */
export type Mover = { tx: number; ty: number; dir: Dir | null; t: number };

export type Cow = Mover & {
  next: Dir | null;
  facing: Dir;
  moving: boolean;
  chomp: number;
  hurtFor: number;
  slowFor: number;
};

export type TickMode = 'house' | 'leaving' | 'active' | 'returning';

export type Tick = Mover & {
  color: DnaColor;
  mode: TickMode;
  wait: number;
  editedFor: number;
  home: { x: number; y: number };
  patrol: number;
};

export type Phase = 'ready' | 'playing' | 'dying' | 'clear' | 'over';

export type GameEvent =
  | { type: 'grass' }
  | { type: 'strand'; color: DnaColor; first: boolean }
  | { type: 'eatTick'; color: DnaColor }
  | { type: 'hurt'; livesLeft: number }
  | { type: 'clear' }
  | { type: 'over' };

export type Game = {
  grid: string[][];
  grassLeft: number;
  score: number;
  lives: number;
  pasture: number;
  phase: Phase;
  phaseTime: number;
  cow: Cow;
  ticks: Tick[];
  /** Strand colours ever eaten (facts unlocked), kept across rounds. */
  unlocked: Set<DnaColor>;
  /** Tick colours edited this round. */
  editedThisRound: Set<DnaColor>;
  events: GameEvent[];
  random: () => number;
};

const HOMES: Record<DnaColor, { x: number; y: number }> = {
  cyan: { x: 9, y: 7 },
  magenta: { x: 8, y: 7 },
  amber: { x: 10, y: 7 },
  lime: { x: 9, y: 7 },
};

export function newGame(random: () => number = Math.random): Game {
  const g: Game = {
    grid: [],
    grassLeft: 0,
    score: 0,
    lives: START_LIVES,
    pasture: 1,
    phase: 'ready',
    phaseTime: READY_SECONDS,
    cow: makeCow(),
    ticks: [],
    unlocked: new Set(),
    editedThisRound: new Set(),
    events: [],
    random,
  };
  startRound(g);
  return g;
}

/** Fresh maze and positions. Score, lives and unlocked facts carry over. */
export function startRound(g: Game) {
  g.grid = MAZE.map((row) => [...row]);
  g.grassLeft = g.grid.flat().filter((c) => c === '.').length;
  g.editedThisRound = new Set();
  resetPositions(g);
}

export function nextPasture(g: Game) {
  g.pasture += 1;
  startRound(g);
}

function makeCow(): Cow {
  const start = findCell('C')[0];
  return { tx: start.x, ty: start.y, dir: null, t: 0, next: null, facing: 'left', moving: false, chomp: 0, hurtFor: 0, slowFor: 0 };
}

function makeTick(color: DnaColor): Tick {
  const home = HOMES[color];
  // BABS starts outside, above the house; the rest start inside.
  const outside = color === 'cyan';
  return {
    tx: outside ? 9 : home.x,
    ty: outside ? 3 : home.y,
    dir: outside ? 'left' : null,
    t: 0,
    color,
    mode: outside ? 'active' : 'house',
    wait: FIRST_WAIT[color],
    editedFor: 0,
    home,
    patrol: 0,
  };
}

function resetPositions(g: Game) {
  g.cow = makeCow();
  g.ticks = TICK_ORDER.map(makeTick);
  g.phase = 'ready';
  g.phaseTime = READY_SECONDS;
}

// ---------- input ----------

export function setDirection(g: Game, d: Dir) {
  const c = g.cow;
  c.next = d;
  // Reversing never has to wait for a tile centre.
  if (c.dir && d === OPPOSITE[c.dir] && c.t > 0) {
    reverse(c);
    c.facing = d;
  }
}

// ---------- movement ----------

export function position(m: Mover): { x: number; y: number } {
  if (!m.dir) return { x: m.tx, y: m.ty };
  const v = DIRS[m.dir];
  return { x: m.tx + v.x * m.t, y: m.ty + v.y * m.t };
}

function reverse(m: Mover) {
  if (!m.dir) return;
  const v = DIRS[m.dir];
  m.tx = wrapX(m.tx + v.x);
  m.ty += v.y;
  m.dir = OPPOSITE[m.dir];
  m.t = 1 - m.t;
}

function wrapX(x: number) {
  return (x + COLS) % COLS;
}

function walkable(x: number, y: number, houseOk: boolean): boolean {
  const c = cellAt(x, y);
  if (c === '#') return false;
  if (inHouse(wrapX(x), y)) return houseOk;
  return true;
}

function canGo(m: Mover, d: Dir, houseOk: boolean) {
  const v = DIRS[d];
  return walkable(m.tx + v.x, m.ty + v.y, houseOk);
}

/** Move `dist` tiles. At each tile centre `choose` picks the next direction (null = stop). */
function advance(m: Mover, dist: number, choose: (m: Mover) => Dir | null, arrive?: () => void): number {
  let moved = 0;
  let guard = 0;
  while (dist > 1e-9 && guard++ < 8) {
    if ((m as Tick).mode === 'house') break;
    if (m.t === 0) {
      const d = choose(m);
      if (!d) {
        m.dir = null;
        break;
      }
      m.dir = d;
    }
    const left = 1 - m.t;
    if (dist < left - 1e-9) {
      m.t += dist;
      moved += dist;
      dist = 0;
    } else {
      const v = DIRS[m.dir!];
      m.tx = wrapX(m.tx + v.x);
      m.ty += v.y;
      m.t = 0;
      dist -= left;
      moved += left;
      arrive?.();
    }
  }
  return moved;
}

function chooseCow(c: Cow) {
  return (m: Mover): Dir | null => {
    if (c.next && canGo(m, c.next, false)) {
      c.facing = c.next;
      return c.next;
    }
    if (m.dir && canGo(m, m.dir, false)) return m.dir;
    return null;
  };
}

function cowTile(c: Cow) {
  return { x: c.tx, y: c.ty };
}

function targetFor(g: Game, k: Tick): { x: number; y: number } | 'random' {
  if (k.mode === 'returning') return k.home;
  if (k.mode === 'leaving') return { x: 9, y: 3 };
  if (k.editedFor > 0) return 'random';
  const cow = cowTile(g.cow);
  switch (k.color) {
    case 'cyan': // BABS chases the cow's tile
      return cow;
    case 'magenta': {
      // ANA aims 4 tiles ahead of the cow
      const v = DIRS[g.cow.facing];
      return { x: cow.x + v.x * 4, y: cow.y + v.y * 4 };
    }
    case 'amber': // RESI picks randomly at junctions
      return 'random';
    case 'lime': {
      // BACK patrols the four corners
      let p = PATROL[k.patrol];
      if (Math.hypot(p.x - k.tx, p.y - k.ty) < 3) {
        k.patrol = (k.patrol + 1) % PATROL.length;
        p = PATROL[k.patrol];
      }
      return p;
    }
  }
}

function chooseTick(g: Game, k: Tick) {
  return (m: Mover): Dir | null => {
    const houseOk = k.mode !== 'active';
    const back = m.dir ? OPPOSITE[m.dir] : null;
    let options = DIR_ORDER.filter((d) => d !== back && canGo(m, d, houseOk));
    if (options.length === 0) options = back && canGo(m, back, houseOk) ? [back] : [];
    if (options.length === 0) return null;
    const target = targetFor(g, k);
    if (target === 'random') return options[Math.floor(g.random() * options.length)];
    let best = options[0];
    let bestDist = Infinity;
    for (const d of options) {
      const v = DIRS[d];
      const dist = Math.hypot(m.tx + v.x - target.x, m.ty + v.y - target.y);
      if (dist < bestDist) {
        bestDist = dist;
        best = d;
      }
    }
    return best;
  };
}

function tickSpeed(k: Tick) {
  if (k.mode === 'returning') return SPEED.returning;
  if (k.editedFor > 0) return SPEED.edited;
  if (k.mode === 'leaving') return SPEED.leaving;
  return SPEED.tick;
}

// ---------- step ----------

export function step(g: Game, dt: number) {
  const c = g.cow;
  c.hurtFor = Math.max(0, c.hurtFor - dt);

  if (g.phase === 'ready') {
    g.phaseTime -= dt;
    if (g.phaseTime <= 0) g.phase = 'playing';
    return;
  }
  if (g.phase === 'dying') {
    g.phaseTime -= dt;
    if (g.phaseTime <= 0) {
      if (g.lives > 0) resetPositions(g);
      else {
        g.phase = 'over';
        g.events.push({ type: 'over' });
      }
    }
    return;
  }
  if (g.phase !== 'playing') return;

  // Cow
  c.slowFor = Math.max(0, c.slowFor - dt);
  const speed = SPEED.cow * (c.slowFor > 0 ? SLOW_FACTOR : 1);
  const moved = advance(c, speed * dt, chooseCow(c));
  c.moving = moved > 0;
  c.chomp = c.moving ? c.chomp + dt : 0;
  if (c.dir) c.facing = c.dir;
  eat(g);
  if (g.grassLeft === 0) {
    g.phase = 'clear';
    g.events.push({ type: 'clear' });
    return;
  }

  // Ticks
  for (const k of g.ticks) {
    k.editedFor = Math.max(0, k.editedFor - dt);
    if (k.mode === 'house') {
      k.wait -= dt;
      if (k.wait <= 0) k.mode = 'leaving';
      continue;
    }
    advance(k, tickSpeed(k) * dt, chooseTick(g, k), () => {
      if (k.mode === 'leaving' && !inHouse(k.tx, k.ty)) k.mode = 'active';
      if (k.mode === 'returning' && k.tx === k.home.x && k.ty === k.home.y) {
        k.mode = 'house';
        k.wait = RESPAWN_WAIT[k.color];
      }
    });
    if ((k.mode as TickMode) === 'house') k.dir = null; // may have changed on arrival
  }

  collide(g);
}

function eat(g: Game) {
  const p = position(g.cow);
  const x = wrapX(Math.round(p.x));
  const y = Math.round(p.y);
  if (y < 0 || y >= ROWS) return;
  const cell = g.grid[y][x];
  if (cell === '.') {
    g.grid[y][x] = '_';
    g.grassLeft -= 1;
    g.score += SCORE.grass;
    g.events.push({ type: 'grass' });
  } else if (cell === 'o') {
    g.grid[y][x] = '_';
    g.score += SCORE.dna;
    const color = STRANDS[`${x},${y}`];
    editTick(g, color);
  }
}

/** A strand edits one gene: only the tick with the same colour turns harmless. */
export function editTick(g: Game, color: DnaColor) {
  const k = g.ticks.find((t) => t.color === color)!;
  if (k.mode !== 'returning') {
    k.editedFor = EDIT_SECONDS;
    if (k.mode === 'active' && k.t > 0) reverse(k);
  }
  if (color === 'amber') g.cow.slowFor = SLOW_SECONDS; // off-target effect
  g.editedThisRound.add(color);
  const first = !g.unlocked.has(color);
  g.unlocked.add(color);
  g.events.push({ type: 'strand', color, first });
}

function collide(g: Game) {
  const cp = position(g.cow);
  for (const k of g.ticks) {
    if (k.mode === 'house' || k.mode === 'returning') continue;
    const kp = position(k);
    let dx = Math.abs(cp.x - kp.x);
    if (dx > COLS / 2) dx = COLS - dx;
    if (Math.hypot(dx, cp.y - kp.y) >= HIT_DISTANCE) continue;
    if (k.editedFor > 0) {
      k.editedFor = 0;
      k.mode = 'returning';
      g.score += SCORE.tick;
      g.events.push({ type: 'eatTick', color: k.color });
    } else {
      g.lives -= 1;
      g.cow.hurtFor = HURT_SECONDS;
      g.cow.moving = false;
      g.cow.chomp = 0;
      g.phase = 'dying';
      g.phaseTime = DYING_SECONDS;
      g.events.push({ type: 'hurt', livesLeft: g.lives });
      return;
    }
  }
}

/** Mouth frame for the chomp: open, half, closed, half at 70ms each, only while moving. */
export function mouthFrame(c: Cow): 'open' | 'half' | 'closed' {
  if (!c.moving) return 'open';
  const frame = Math.floor(c.chomp / 0.07) % 4;
  return (['open', 'half', 'closed', 'half'] as const)[frame];
}

/** Edited ticks blink in their last 2 seconds. */
export function showsEdited(k: Tick): boolean {
  if (k.editedFor <= 0) return false;
  if (k.editedFor > BLINK_SECONDS) return true;
  return Math.floor(k.editedFor / 0.2) % 2 === 0;
}
