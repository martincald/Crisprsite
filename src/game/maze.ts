import type { DnaColor } from '../sprites/cow';

// G = tick house, C = cow start, o = DNA strand, _ = empty floor.
// Row 7 wraps left/right as a tunnel.
export const MAZE = [
  '###################',
  '#o.......#.......o#',
  '#.##.###.#.###.##.#',
  '#.................#',
  '#.##.#.#####.#.##.#',
  '#....#...#...#....#',
  '####.###_#_###.####',
  '____.#__GGG__#.____',
  '####.#_#####_#.####',
  '#........#........#',
  '#o##.###.#.###.##o#',
  '#.......C.........#',
  '###################',
] as const;

export const COLS = 19;
export const ROWS = 13;
export const TUNNEL_ROW = 7;

/** Strand colour by "x,y": top-left cyan, top-right magenta, bottom-left amber, bottom-right lime. */
export const STRANDS: Record<string, DnaColor> = {
  '1,1': 'cyan',
  '17,1': 'magenta',
  '1,10': 'amber',
  '17,10': 'lime',
};

/**
 * The tick house and its doorways: rows 6 to 8, columns 6 to 12. Only ticks
 * that are at home, leaving or heading home can walk here.
 */
export function inHouse(x: number, y: number): boolean {
  return y >= 6 && y <= 8 && x >= 6 && x <= 12;
}

export function cellAt(x: number, y: number): string {
  if (y < 0 || y >= ROWS) return '#';
  if (x < 0 || x >= COLS) {
    if (y !== TUNNEL_ROW) return '#';
    x = (x + COLS) % COLS;
  }
  return MAZE[y][x];
}

export function findCell(ch: string): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  MAZE.forEach((row, y) => [...row].forEach((c, x) => c === ch && out.push({ x, y })));
  return out;
}
