import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '@fontsource/press-start-2p/latin-400.css';
import { FACT_BY_ID, FACTS } from '../content/facts';
import { newGame, nextPasture, setDirection, step, type Game, type GameEvent } from '../game/engine';
import { HEIGHT, WIDTH, render } from '../game/render';
import { play as playSound, setSound } from '../game/sound';
import { DNA, type Dir, type DnaColor } from '../sprites/cow';
import { Cow, Strand, Tick } from '../sprites/Sprites';
import { TICKS } from '../sprites/tick';
import { LockIcon } from '../components/LockIcon';
import { Rich } from '../components/Rich';
import Results, { type QuizState } from './Results';
import './play.css';

const STEP = 1 / 120;
const KEYS: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
  W: 'up',
  S: 'down',
  A: 'left',
  D: 'right',
};
const TINT: Record<DnaColor, string> = {
  cyan: 'rgba(34,211,238,0.12)',
  magenta: 'rgba(244,114,182,0.12)',
  amber: 'rgba(251,191,36,0.12)',
  lime: 'rgba(163,230,53,0.12)',
};

type Hud = {
  score: number;
  lives: number;
  pasture: number;
  edited: Record<DnaColor, boolean>;
  unlocked: DnaColor[];
};

function snapshot(g: Game): Hud {
  return {
    score: g.score,
    lives: g.lives,
    pasture: g.pasture,
    edited: Object.fromEntries(g.ticks.map((k) => [k.color, k.editedFor > 0])) as Record<DnaColor, boolean>,
    unlocked: FACTS.map((f) => f.id).filter((id) => g.unlocked.has(id)),
  };
}
const hudKey = (h: Hud) =>
  `${h.score}|${h.lives}|${h.pasture}|${Object.values(h.edited).join()}|${h.unlocked.join()}`;


export default function Play() {
  const gameRef = useRef<Game>(null as unknown as Game);
  if (!gameRef.current) gameRef.current = newGame();
  const [view, setView] = useState<'game' | 'results'>('game');
  const [outcome, setOutcome] = useState<'clear' | 'over'>('clear');
  const [hud, setHud] = useState<Hud>(() => snapshot(gameRef.current));
  const [fact, setFact] = useState<DnaColor | null>(null);
  const [paused, setPaused] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [selected, setSelected] = useState<DnaColor>('cyan');
  const [announce, setAnnounce] = useState('');
  const [quiz, setQuiz] = useState<QuizState>({ picked: null });

  useEffect(() => {
    document.title = 'Play Moo-Man · Tick Fever';
    return () => {
      document.title = "Tick Fever · Can CRISPR stop tick fever in Brazil's cattle?";
    };
  }, []);

  const onEvents = useCallback((events: GameEvent[]) => {
    for (const e of events) {
      switch (e.type) {
        case 'grass':
          playSound('grass');
          break;
        case 'strand':
          playSound('strand');
          setSelected(e.color);
          if (e.first) {
            setFact(e.color);
            setAnnounce(`Fact unlocked: ${FACT_BY_ID[e.color].name}.`);
          }
          break;
        case 'eatTick':
          playSound('eatTick');
          setAnnounce(`Edited ${TICKS[e.color].name} eaten. Plus 200.`);
          break;
        case 'hurt':
          playSound('hurt');
          setAnnounce(
            e.livesLeft > 0
              ? `A tick bit Moo-Man. ${e.livesLeft} ${e.livesLeft === 1 ? 'cow' : 'cows'} left.`
              : 'A tick bit Moo-Man. No cows left.',
          );
          break;
        case 'clear':
          playSound('clear');
          setAnnounce('Round clear.');
          window.setTimeout(() => {
            setOutcome('clear');
            setView('results');
          }, 900);
          break;
        case 'over':
          setOutcome('over');
          setView('results');
          break;
      }
    }
  }, []);

  const toggleSound = () => {
    const on = !soundOn;
    setSound(on);
    setSoundOn(on);
  };

  const closeFact = () => setFact(null);

  const nextRound = () => {
    const g = gameRef.current;
    if (outcome === 'clear') nextPasture(g);
    else {
      const fresh = newGame();
      fresh.unlocked = g.unlocked;
      gameRef.current = fresh;
    }
    setHud(snapshot(gameRef.current));
    setPaused(false);
    setView('game');
  };

  const answerQuiz = (id: string, correct: boolean) => {
    if (quiz.picked) return;
    setQuiz({ picked: id });
    if (correct) {
      gameRef.current.score += 500;
      setHud(snapshot(gameRef.current));
    }
  };

  // Keyboard: arrows/WASD move, P pauses, Enter or Escape closes the fact card.
  useEffect(() => {
    if (view !== 'game') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (fact) {
        if (e.key === 'Enter' || e.key === 'Escape') {
          e.preventDefault();
          closeFact();
        }
        return;
      }
      const dir = KEYS[e.key];
      if (dir) {
        if (e.key.startsWith('Arrow')) e.preventDefault();
        setDirection(gameRef.current, dir);
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view, fact]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onVis = () => document.hidden && setPaused(true);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  if (view === 'results') {
    const g = gameRef.current;
    return (
      <Results
        outcome={outcome}
        pasture={g.pasture}
        score={hud.score}
        edited={g.editedThisRound.size}
        lives={g.lives}
        unlocked={hud.unlocked}
        quiz={quiz}
        onAnswer={answerQuiz}
        onNext={nextRound}
      />
    );
  }

  const sel = FACT_BY_ID[selected];
  const selUnlocked = hud.unlocked.includes(selected);

  return (
    <main className="play">
      <div className="play__main">
        <div className="play__top">
          <Link className="link-quiet" to="/">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 6 L9 12 L15 18" />
            </svg>
            Back to findings
          </Link>
          <h1 className="play__logo">MOO-MAN</h1>
          <div className="play__buttons">
            <button
              type="button"
              className="press icon-btn"
              aria-label={paused ? 'Resume' : 'Pause'}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? (
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                  <path d="M8 5.5 L18.5 12 L8 18.5 Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M8.5 5.5 V18.5 M15.5 5.5 V18.5" />
                </svg>
              )}
            </button>
            <button type="button" className="press icon-btn" aria-label="Sound" aria-pressed={soundOn} onClick={toggleSound}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
                <path d="M4 9.5 H7.5 L12.5 5.5 V18.5 L7.5 14.5 H4 Z" />
                {soundOn ? (
                  <path d="M16 9.5 C17.5 11, 17.5 13, 16 14.5 M18.8 7 C21.6 10, 21.6 14, 18.8 17" />
                ) : (
                  <path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" />
                )}
              </svg>
            </button>
          </div>
        </div>

        <div className="hud">
          <div>
            <span className="label">Score</span>
            <div className="hud__value num">{String(hud.score).padStart(6, '0')}</div>
          </div>
          <div className="hud__center">
            <span className="label">Pasture</span>
            <div className="hud__value num">{hud.pasture}</div>
          </div>
          <div className="hud__right">
            <span className="label">Herd</span>
            <div className="hud__herd" role="img" aria-label={`${hud.lives} ${hud.lives === 1 ? 'cow' : 'cows'} left`}>
              {Array.from({ length: hud.lives }, (_, i) => (
                <Cow key={i} size={26} detail="simple" />
              ))}
            </div>
          </div>
        </div>

        <Stage
          game={gameRef.current}
          paused={paused || fact !== null}
          showPaused={paused && fact === null}
          onEvents={onEvents}
          onHud={setHud}
        />

        <div className="play__help">
          <span>Arrow keys or WASD to move · Swipe on phone · P to pause</span>
          <span className="num">Grass 10 · DNA 50 · Edited tick 200</span>
        </div>
      </div>

      <aside className="toolkit" aria-labelledby="toolkit-title">
        <div className="label label--accent">CRISPR toolkit</div>
        <h2 id="toolkit-title" className="toolkit__title">
          Each DNA strand edits one gene
        </h2>
        <p className="toolkit__intro">
          Eat a strand and only the tick with the same color turns harmless. That's the point of CRISPR: a guide finds one exact target.
        </p>
        <div className="toolkit__list">
          {FACTS.map((f) => (
            <button
              type="button"
              key={f.id}
              className={`press edit-row${f.id === selected ? ' edit-row--on' : ''}`}
              style={f.id === selected ? { boxShadow: `inset 0 0 0 1.5px ${DNA[f.id]}` } : undefined}
              aria-pressed={f.id === selected}
              onClick={() => setSelected(f.id)}
            >
              <span className="edit-row__chip" style={{ background: TINT[f.id] }}>
                <Strand color={DNA[f.id]} size={22} strokeWidth={2.4} />
              </span>
              <span className="edit-row__text">
                <span className="edit-row__name">{f.name}</span>
                <span className="edit-row__kind">
                  {f.kind}
                  {hud.edited[f.id] ? ' · active' : ''}
                </span>
              </span>
              <Tick size={30} color={f.id} edited={hud.edited[f.id]} />
            </button>
          ))}
        </div>
        <div className="card fact-card" aria-live="polite">
          {selUnlocked ? (
            <>
              <div className="label fact-card__label">
                <span className="fact-card__dot" style={{ background: DNA[selected] }} />
                Fact unlocked
              </div>
              <p className="fact-card__fact"><Rich text={sel.fact} /></p>
              <div className="cite">{sel.source}</div>
              <div className="offtarget">
                <strong>Off-target effect.</strong> {sel.side}
              </div>
            </>
          ) : (
            <>
              <div className="label fact-card__label">
                <LockIcon />
                Fact locked
              </div>
              <p className="fact-card__fact fact-card__fact--locked">
                Eat the {sel.colorName} strand to unlock the {sel.name.toLowerCase()} fact.
              </p>
              <div className="offtarget">
                <strong>Off-target effect.</strong> {sel.side}
              </div>
            </>
          )}
        </div>
      </aside>

      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>

      {fact && <FactModal color={fact} onClose={closeFact} />}
    </main>
  );
}

// ---------- canvas stage ----------

function Stage({
  game,
  paused,
  showPaused,
  onEvents,
  onHud,
}: {
  game: Game;
  paused: boolean;
  showPaused: boolean;
  onEvents: (e: GameEvent[]) => void;
  onHud: (h: Hud) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({ game, paused, showPaused, onEvents, onHud, scale: 1, dpr: 1, lastHud: '' });
  live.current.game = game;
  live.current.paused = paused;
  live.current.showPaused = showPaused;
  live.current.onEvents = onEvents;
  live.current.onHud = onHud;
  if (import.meta.env.DEV) (window as unknown as { __game: Game }).__game = game;

  // Size the canvas to its box, crisp at devicePixelRatio.
  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const fit = () => {
      const w = Math.min(WIDTH, wrap.clientWidth);
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const scale = w / WIDTH;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${HEIGHT * scale}px`;
      canvas.width = Math.round(WIDTH * scale * dpr);
      canvas.height = Math.round(HEIGHT * scale * dpr);
      live.current.scale = scale;
      live.current.dpr = dpr;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Fixed-timestep loop on requestAnimationFrame.
  useEffect(() => {
    const ctx = canvasRef.current!.getContext('2d')!;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      const L = live.current;
      const g = L.game;
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (!L.paused) {
        acc += dt;
        while (acc >= STEP) {
          step(g, STEP);
          acc -= STEP;
        }
      } else {
        acc = 0;
      }
      if (g.events.length) {
        const events = g.events.splice(0);
        L.onEvents(events);
      }
      const h = snapshot(g);
      const key = hudKey(h);
      if (key !== L.lastHud) {
        L.lastHud = key;
        L.onHud(h);
      }
      render(ctx, g, { scale: L.scale, dpr: L.dpr, paused: L.showPaused });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // Redraw once the pixel font arrives, for the READY! banner.
    void document.fonts?.load('16px "Press Start 2P"');
    return () => cancelAnimationFrame(raf);
  }, []);

  // Swipe on touch: 10px threshold, a new swipe can start without lifting.
  useEffect(() => {
    const el = wrapRef.current!;
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      start = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      setDirection(live.current.game, dir);
      start = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      start = null;
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div className="stage">
      <div className="stage__fit" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="stage__canvas"
          role="img"
          aria-label="Moo-Man maze. You are the cow. Use the arrow keys or WASD to move, and P to pause. Eat the grass, and eat a DNA strand to edit the tick of the same color."
        />
      </div>
    </div>
  );
}

// ---------- fact modal ----------

function FactModal({ color, onClose }: { color: DnaColor; onClose: () => void }) {
  const f = FACT_BY_ID[color];
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    btnRef.current?.focus();
    return () => prev?.focus?.();
  }, []);
  return (
    <div className="modal-backdrop">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fact-title"
        aria-describedby="fact-body"
        onKeyDown={(e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            btnRef.current?.focus();
          }
        }}
      >
        <div className="modal__head">
          <span className="modal__chip" style={{ background: TINT[color] }}>
            <Strand color={DNA[color]} size={26} strokeWidth={2.4} />
          </span>
          <div>
            <div className="label">New fact · {TICKS[color].name}</div>
            <h2 id="fact-title" className="modal__title">
              {f.name}
            </h2>
          </div>
        </div>
        <p id="fact-body" className="modal__fact">
          <Rich text={f.fact} />
        </p>
        <div className="cite">{f.source}</div>
        <div className="offtarget">
          <strong>Off-target effect.</strong> {f.side}
        </div>
        <button ref={btnRef} type="button" className="press btn btn-primary modal__btn" onClick={onClose}>
          Continue
        </button>
      </div>
    </div>
  );
}
