/**
 * A sprite is a list of shapes described by SVG path strings. The same list
 * renders as React SVG (<path d>) and on canvas (new Path2D(d)), so the
 * geometry only exists once.
 */
export type Shape = {
  d: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  /** Draw this shape with the sprite's glow (edited cow patches). */
  glow?: boolean;
};

/** 2D affine matrix in SVG/canvas order: [a, b, c, d, e, f]. */
export type Matrix = [number, number, number, number, number, number];

export const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

export function circle(cx: number, cy: number, r: number): string {
  return ellipse(cx, cy, r, r);
}

export function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  return `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
}

export function matrixAttr(m: Matrix): string {
  return `matrix(${m.join(' ')})`;
}
