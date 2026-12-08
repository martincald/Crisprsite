import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FACTS } from '../content/facts';
import { DNA, type DnaColor } from '../sprites/cow';
import { Cow, Strand } from '../sprites/Sprites';
import { LockIcon } from '../components/LockIcon';
import { Rich } from '../components/Rich';

export type QuizState = { picked: string | null };

const OPTIONS = [
  { id: 'a', label: '2 of 7' },
  { id: 'b', label: '4 of 7' },
  { id: 'c', label: '6 of 7', right: true },
];

const TINT: Record<DnaColor, string> = {
  cyan: 'rgba(34,211,238,0.12)',
  magenta: 'rgba(244,114,182,0.12)',
  amber: 'rgba(251,191,36,0.12)',
  lime: 'rgba(163,230,53,0.12)',
};

export default function Results({
  outcome,
  pasture,
  score,
  edited,
  lives,
  unlocked,
  quiz,
  onAnswer,
  onNext,
}: {
  outcome: 'clear' | 'over';
  pasture: number;
  score: number;
  edited: number;
  lives: number;
  unlocked: DnaColor[];
  quiz: QuizState;
  onAnswer: (id: string, correct: boolean) => void;
  onNext: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  const picked = OPTIONS.find((o) => o.id === quiz.picked);
  const lastUnlocked = FACTS.filter((f) => unlocked.includes(f.id)).at(-1)?.id;

  return (
    <main className="results">
      <div className="results__head">
        <div className="results__title">
          <Cow size={96} edit={lastUnlocked ?? 'none'} mood={outcome === 'over' ? 'hurt' : 'happy'} />
          <div>
            <div className="label">Pasture {pasture}</div>
            <h1 className="results__banner" ref={headingRef} tabIndex={-1}>
              {outcome === 'clear' ? 'ROUND CLEAR' : 'GAME OVER'}
            </h1>
          </div>
        </div>
        <dl className="results__stats">
          <div className="card results__stat">
            <dt>Score</dt>
            <dd className="num">{score.toLocaleString('en-US')}</dd>
          </div>
          <div className="card results__stat">
            <dt>Ticks edited</dt>
            <dd className="num">{edited} of 4</dd>
          </div>
          <div className="card results__stat">
            <dt>Cows left</dt>
            <dd className="num">{lives}</dd>
          </div>
        </dl>
      </div>

      <div className="results__body">
        <section className="results__facts" aria-labelledby="facts-title">
          <h2 id="facts-title">Facts you unlocked</h2>
          <ul>
            {FACTS.map((f) =>
              unlocked.includes(f.id) ? (
                <li key={f.id} className="card results__fact">
                  <span className="results__chip" style={{ background: TINT[f.id] }}>
                    <Strand color={DNA[f.id]} size={20} strokeWidth={2.4} />
                  </span>
                  <p>
                    <strong>{f.name}.</strong> <Rich text={f.summary} />
                  </p>
                </li>
              ) : (
                <li key={f.id} className="results__fact results__fact--locked">
                  <span className="results__chip results__chip--locked">
                    <LockIcon />
                  </span>
                  <p>
                    {f.name} is still locked. Catch the {f.colorName} strand next round.
                  </p>
                </li>
              ),
            )}
          </ul>
        </section>

        <section className="card card--big quiz" aria-labelledby="quiz-title">
          <div className="label quiz__label">Bonus question · +500</div>
          <h2 id="quiz-title">By 2024, how many of the 7 acaricide classes sold in Brazil did cattle ticks resist?</h2>
          <div className="quiz__options">
            {OPTIONS.map((o) => {
              const isPicked = quiz.picked === o.id;
              const cls = isPicked ? (o.right ? ' quiz__opt--right' : ' quiz__opt--wrong') : '';
              return (
                <button
                  type="button"
                  key={o.id}
                  className={`press quiz__opt num${cls}`}
                  aria-pressed={isPicked}
                  disabled={quiz.picked !== null && !isPicked}
                  onClick={() => onAnswer(o.id, !!o.right)}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
          <div className="quiz__feedback" aria-live="polite">
            {picked?.right && (
              <p className="quiz__right">
                Correct. Ticks resisted 6 of 7 classes (Klafke et al., 2024). That's why farmers need new options.
              </p>
            )}
            {picked && !picked.right && (
              <p className="quiz__wrong">Not quite. It's worse than that: ticks resisted 6 of the 7 classes.</p>
            )}
          </div>
        </section>
      </div>

      <div className="results__actions">
        <Link className="link-quiet" to="/">
          Read the full findings
        </Link>
        <button type="button" className="press btn btn-primary" onClick={onNext}>
          {outcome === 'clear' ? 'Next pasture' : 'Play again'}
        </button>
      </div>
    </main>
  );
}
