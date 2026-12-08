import { COW_TURN, COW_VIEWBOX, cowGlow, cowShapes, type CowOptions, type Dir, type DnaColor } from './cow';
import { matrixAttr, type Shape } from './shapes';
import { TICK_VIEWBOX, tickShapes } from './tick';

function Paths({ shapes }: { shapes: Shape[] }) {
  return (
    <>
      {shapes.map((s, i) => (
        <path
          key={i}
          d={s.d}
          fill={s.fill ?? 'none'}
          stroke={s.stroke}
          strokeWidth={s.strokeWidth}
          strokeLinecap={s.stroke ? 'round' : undefined}
          strokeLinejoin={s.stroke ? 'round' : undefined}
        />
      ))}
    </>
  );
}

type CowProps = CowOptions & { size: number; dir?: Dir; className?: string; title?: string };

export function Cow({ size, dir = 'right', className, title, ...opts }: CowProps) {
  const detail = opts.detail ?? (size < 40 ? 'simple' : 'full');
  const glow = cowGlow(opts.edit ?? 'none');
  const v = COW_VIEWBOX;
  return (
    <svg
      viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`}
      width={size}
      height={size}
      className={className}
      style={glow ? { filter: `drop-shadow(0 0 6px ${glow})` } : undefined}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <g transform={matrixAttr(COW_TURN[dir])}>
        <Paths shapes={cowShapes({ ...opts, detail })} />
      </g>
    </svg>
  );
}

export function Tick({ size, color, edited = false, className }: { size: number; color: DnaColor; edited?: boolean; className?: string }) {
  const v = TICK_VIEWBOX;
  return (
    <svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <Paths shapes={tickShapes(color, edited)} />
    </svg>
  );
}

/** The DNA strand icon used in the mockups (24px viewBox). */
export const STRAND_PATHS = ['M7 2 C17 7, 7 17, 17 22', 'M17 2 C7 7, 17 17, 7 22', 'M9 6 H15 M9 18 H15'];

export function Strand({ color, size = 24, strokeWidth = 2.2 }: { color: string; size?: number; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <g fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
        {STRAND_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
