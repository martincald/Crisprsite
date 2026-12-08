import { useEffect, useState, useSyncExternalStore } from 'react';
import type { Mouth } from '../sprites/cow';

const QUERY = '(prefers-reduced-motion: reduce)';

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

const CHOMP: Mouth[] = ['open', 'half', 'closed', 'half'];

/** Idle chomp for decorative cows: two chomps, then a rest. Off with reduced motion. */
export function useIdleChomp(): Mouth {
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let timer: number;
    const tick = () => {
      i = (i + 1) % 30; // 8 chomp frames, then 22 frames of rest
      setFrame(i < 8 ? i % 4 : 0);
      timer = window.setTimeout(tick, 70);
    };
    timer = window.setTimeout(tick, 900);
    return () => window.clearTimeout(timer);
  }, [reduce]);
  return reduce ? 'open' : CHOMP[frame];
}
