import { italics } from '../content/facts';

/** Text with _species names_ in italics. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {italics(text).map((p, n) => (typeof p === 'string' ? p : <i key={n}>{p.i}</i>))}
    </>
  );
}
