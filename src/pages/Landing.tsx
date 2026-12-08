import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useIdleChomp } from '../components/hooks';
import { MISSING_SOURCES, SOURCES } from '../content/sources';
import { DNA } from '../sprites/cow';
import { Cow, Strand, Tick } from '../sprites/Sprites';
import '@fontsource/press-start-2p/latin-400.css';
import './landing.css';

/** The hero entrance plays once per page load, not every time you come back from /play. */
let heroPlayed = false;

const STATS = [
  { n: '$3.24B', text: "lost by Brazil's cattle industry to ticks every year", src: 'Grisi et al., 2014' },
  { n: '~80%', text: 'of cattle worldwide are affected by ticks', src: 'Narladkar, 2018' },
  { n: '44%', text: 'of sick cattle died in tick fever outbreaks in southern Rio Grande do Sul', src: 'Oliveira et al., 2017' },
  { n: '6 of 7', text: 'acaricide classes sold in Brazil that ticks now resist', src: 'Klafke et al., 2024' },
];

const LOSSES = [
  { label: 'Gastrointestinal nematodes', value: '$7.11B', pct: 100 },
  { label: 'Ticks', value: '$3.24B', pct: 46, highlight: true },
  { label: 'Horn flies', value: '$2.56B', pct: 36 },
];

const NOW = [
  { h: 'Acaricides', p: 'Chemicals that kill ticks on the cow. Ticks resist 6 of the 7 classes sold in Brazil (Klafke et al., 2024).' },
  {
    h: 'Gavac vaccine',
    p: 'Vaccinated cattle carried fewer ticks in a Brazilian field trial, but only one farm was tested (Rodríguez et al., 1995).',
  },
  { h: 'The US lesson', p: 'Eradication started in 1906, and a quarantine zone still runs along the Texas border (USDA APHIS, n.d.).' },
  { h: 'Dung beetles', p: 'Ivermectin in cattle dung hurt dung beetles and nutrient cycling in a Spanish trial (Verdú et al., 2018).' },
];

export default function Landing() {
  const [enter] = useState(() => !heroPlayed);
  useEffect(() => {
    heroPlayed = true;
  }, []);

  return (
    <div className="landing">
      <nav className="nav" aria-label="Main">
        <div className="nav__inner">
          <a href="#top" className="nav__brand">
            <Cow size={30} detail="simple" />
            Tick Fever
          </a>
          <div className="nav__links">
            <a className="nav__link" href="#problem">
              Problem
            </a>
            <a className="nav__link" href="#paths">
              CRISPR
            </a>
            <a className="nav__link" href="#ethics">
              Ethics
            </a>
            <a className="nav__link" href="#verdict">
              Verdict
            </a>
            <Link className="press btn btn-primary nav__cta" to="/play">
              Play Moo-Man
            </Link>
          </div>
        </div>
      </nav>

      <main className="wrap">
        <section id="top" className={`hero${enter ? ' hero--enter' : ''}`} aria-labelledby="hero-title">
          <div className="hero__copy">
            <div className="enter-item">
              <div className="label">Avenues São Paulo · Research workshop</div>
              <h1 id="hero-title" className="h1">
                Can CRISPR stop tick fever from draining Brazil's cattle industry?
              </h1>
            </div>
            <p className="hero__lede enter-item">
              Ticks cost Brazilian cattle farmers about $3.24 billion a year. We looked at two ways gene editing could fight back, what
              could go wrong, and whether it's worth it. Then we turned it into a game.
            </p>
            <div className="hero__actions enter-item">
              <Link className="press btn btn-primary" to="/play">
                Play Moo-Man
              </Link>
              <a className="press btn btn-ghost" href="#problem">
                Read the findings
              </a>
            </div>
          </div>

          <div className="card card--big preview enter-item">
            <div className="preview__bar num">
              <span>SCORE 004250</span>
              <span className="preview__logo">MOO-MAN</span>
            </div>
            <div className="preview__stage">
              <ChompingCow />
              <span className="dot" />
              <span className="dot" />
              <span className="preview__strand">
                <Strand color={DNA.cyan} size={30} />
              </span>
              <Tick size={52} color="cyan" className="preview__tick" />
              <Tick size={52} color="magenta" className="preview__tick" />
            </div>
            <p className="preview__note">
              You're the cow. Ticks are the ghosts. Each DNA strand is a CRISPR edit that only works on the tick with the same color.
            </p>
          </div>
        </section>

        <section aria-label="Key numbers" className="stats">
          {STATS.map((s) => (
            <div className="card stat" key={s.n}>
              <div className="stat__n num">{s.n}</div>
              <div className="stat__text">{s.text}</div>
              <div className="cite">{s.src}</div>
            </div>
          ))}
        </section>

        <section id="problem" className="split section" aria-labelledby="problem-title">
          <div className="split__text">
            <div className="label label--accent">01 · The problem</div>
            <h2 id="problem-title" className="h2">
              Meet <i>Rhipicephalus microplus</i>, the cattle tick
            </h2>
            <p className="body">
              This tick spreads the parasites behind babesiosis and anaplasmosis, known in Brazil as <i>tristeza parasitária bovina</i>,
              or tick fever. Even without disease, ticks drink blood, damage skin, and cut weight and milk production (García et al.,
              2019).
            </p>
            <p className="body">
              Vector-borne diseases hit tropical and subtropical regions hardest, which is where most of the world's cattle live:
              Brazil, India, Ethiopia and Pakistan.
            </p>
          </div>
          <figure className="card card--big chart">
            <figcaption className="chart__title">Yearly losses in Brazil from vector-borne problems, USD</figcaption>
            {LOSSES.map((l) => (
              <div key={l.label} className={l.highlight ? 'bar bar--hi' : 'bar'}>
                <div className="bar__row num">
                  <span>{l.label}</span>
                  <span>{l.value}</span>
                </div>
                <div className="bar__track" aria-hidden="true">
                  <div className="bar__fill" style={{ transform: `scaleX(${l.pct / 100})` }} />
                </div>
              </div>
            ))}
            <p className="chart__note num">
              At least $13.96B a year in total, about 7% of a roughly $200B industry (Grisi et al., 2014; Carvalho, 2025).
            </p>
          </figure>
        </section>

        <section id="paths" className="section" aria-labelledby="paths-title">
          <div className="label label--accent">02 · Two ways to use CRISPR</div>
          <h2 id="paths-title" className="h2">
            Edit the cow, or edit the tick?
          </h2>
          <p className="body intro">
            CRISPR removes or replaces a specific gene, which changes what the cell builds from it. In the game, each colored DNA strand
            stands for a different edit.
          </p>
          <div className="grid grid--2">
            <PathCard
              color="amber"
              tag="Path A"
              title="Edit the cow"
              rows={[
                ['How', "A germline edit, passed down to every calf, that makes the cow's cells a bad home for tick-borne parasites."],
                ['Why it might work', 'In humans, the sickle cell mutation in the HBB gene gives resistance to malaria (Williams et al., 2005).'],
                ['The catch', 'That same mutation lowers life expectancy by about 20 years. One switch can change a lot.'],
              ]}
              call="Our call: worth researching"
              callTone="accent"
            />
            <PathCard
              color="cyan"
              tag="Path B"
              title="Edit the tick"
              rows={[
                ['How', "Change the tick's genes so it can't pass the parasite on."],
                [
                  'Why it might work',
                  <>
                    Changing gene activity in cattle ticks affected whether <i>Babesia bovis</i> reached their offspring (Hussein et al.,
                    2019).
                  </>,
                ],
                ['The catch', 'That was RNA interference in a lab, for one parasite. Edited ticks could change wild populations far outside the farm.'],
              ]}
              call="Our call: not yet"
              callTone="amber"
            />
          </div>
        </section>

        <section className="section" aria-labelledby="now-title">
          <div className="label label--accent">03 · What farmers use now</div>
          <h2 id="now-title" className="h2 h2--gap">
            Why look for something new?
          </h2>
          <div className="grid grid--4">
            {NOW.map((n) => (
              <div className="card mini" key={n.h}>
                <h3>{n.h}</h3>
                <p>{n.p}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="ethics" className="section" aria-labelledby="ethics-title">
          <div className="label label--accent">04 · Is it right?</div>
          <h2 id="ethics-title" className="h2 h2--gap">
            Two ways to judge it
          </h2>
          <div className="grid grid--2">
            <div className="outline">
              <h3>Utilitarian</h3>
              <p>
                Add up the good and the bad. Healthier cattle, more income for farmers, fewer chemicals and cheaper beef. But nobody knows
                the long-term effects of gene editing on the environment, so the math is hard to finish.
              </p>
            </div>
            <div className="outline">
              <h3>Deontological</h3>
              <p>
                Focus on duties. Scientists owe farmers clear information about the real risks and a say in decisions that affect their
                land and income. Fairness matters too.{' '}
                <span className="todo">[TODO: finish the fairness point. The paper stops at “A large, mainstream producer”.]</span>
              </p>
            </div>
          </div>
        </section>

        <section id="verdict" className="verdict" aria-labelledby="verdict-title">
          <div className="label label--accent">Our verdict</div>
          <h2 id="verdict-title" className="h2 verdict__title">
            Research CRISPR to protect cattle: yes. Release gene-edited ticks: not yet.
          </h2>
          <p className="body verdict__body">
            While we wait, farmers can test combined treatments with better herd and pasture management. That also gives future research a
            baseline to compare against (Klafke et al., 2024).
          </p>
          <Link className="press btn btn-primary" to="/play">
            Test it in the game
          </Link>
        </section>

        <section className="sources" aria-labelledby="sources-title">
          <h2 id="sources-title">Sources</h2>
          <ol className="sources__list">
            {SOURCES.map((s) => (
              <li key={s.url}>
                {s.text}
                <i>{s.title}</i>
                {s.after}{' '}
                <a className="source-link" href={s.url} target="_blank" rel="noreferrer">
                  {s.url}
                </a>
              </li>
            ))}
          </ol>
          <p className="todo sources__todo">
            [TODO: these are cited in the paper but missing from its bibliography: {MISSING_SOURCES.join('; ')}.]
          </p>
        </section>

        <footer className="footer">
          <span>Made by Eduardo &amp; Martin · Avenues São Paulo · 2026</span>
          <Link className="link-quiet" to="/play">
            Play again
          </Link>
        </footer>
      </main>
    </div>
  );
}

/** Its own component so the 70ms chomp frames only re-render the cow. */
function ChompingCow() {
  const mouth = useIdleChomp();
  return <Cow size={120} mouth={mouth} className="preview__cow" title="Moo-Man the cow" />;
}

function PathCard({
  color,
  tag,
  title,
  rows,
  call,
  callTone,
}: {
  color: 'amber' | 'cyan';
  tag: string;
  title: string;
  rows: [string, React.ReactNode][];
  call: string;
  callTone: 'accent' | 'amber';
}) {
  return (
    <article className="card card--big path">
      <div className="path__head">
        <span className={`chip chip--${color}`}>
          <Strand color={DNA[color]} size={24} />
        </span>
        <div>
          <div className="path__tag">{tag.toUpperCase()}</div>
          <h3>{title}</h3>
        </div>
      </div>
      <dl>
        {rows.map(([dt, dd]) => (
          <div key={dt}>
            <dt>{dt}</dt>
            <dd>{dd}</dd>
          </div>
        ))}
      </dl>
      <span className={`call call--${callTone}`}>{call}</span>
    </article>
  );
}
