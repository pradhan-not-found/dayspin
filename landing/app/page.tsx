import { Wheel } from '@/components/Wheel';

function Logo() {
  return (
    <svg viewBox="0 0 26 26" width="26" height="26" aria-hidden="true">
      <g transform="translate(13 13)">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a0 = ((i * 60 - 30) * Math.PI) / 180;
          const a1 = ((i * 60 + 30) * Math.PI) / 180;
          const p = (a: number) => `${(12 * Math.sin(a)).toFixed(2)} ${(-12 * Math.cos(a)).toFixed(2)}`;
          return <path key={i} d={`M0 0L${p(a0)}A12 12 0 0 1 ${p(a1)}Z`} fill={i % 2 ? '#fff' : '#0B0B0F'} stroke="#0B0B0F" strokeWidth={0.8} />;
        })}
        <circle r="4" fill="#0B0B0F" stroke="#fff" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

const APPLE =
  'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
const PLAY =
  'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z';

/** Store badge: the store's own mark, in monochrome to match the page. */
function StoreButton({ store, inverted }: { store: 'ios' | 'android'; inverted?: boolean }) {
  const ios = store === 'ios';
  return (
    <a href="#download" className={`store ${inverted ? 'store-inv' : ''}`} aria-label={ios ? 'Download on the App Store' : 'Get it on Google Play'}>
      <svg viewBox="0 0 24 24" width={ios ? 26 : 23} height={ios ? 26 : 23} aria-hidden="true" fill="currentColor">
        <path d={ios ? APPLE : PLAY} />
      </svg>
      <span>
        <small>{ios ? 'Download on the' : 'Get it on'}</small>
        {ios ? 'App Store' : 'Google Play'}
      </span>
    </a>
  );
}

function PlanScreen() {
  return (
    <div className="scr">
      <div className="s-label">Today&apos;s main task</div>
      <div className="s-card">
        <div className="s-title">Study for exam</div>
        <span className="s-tag">Study</span>
        <span className="s-meta">2h block</span>
      </div>
      <div className="s-why">
        <b>Why this?</b>
        <div>Deadline in 3 days</div>
        <div>You have high energy</div>
        <div>Skipped for 2 days</div>
      </div>
      <div className="s-tl">
        {[
          ['9:00', 'AM', 'Study for exam', 'Main task · 2h', true],
          ['2:00', 'PM', 'Gym', 'Side task · 1h', false],
          ['9:00', 'PM', 'Evening review', 'Close the day', false],
        ].map(([t, m, title, meta, main]) => (
          <div className="s-row" key={String(title)}>
            <div className="s-time">
              {t}
              <small>{m}</small>
            </div>
            <i className={main ? 'on' : ''} />
            <div className="s-x">
              {title}
              <small>{meta}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="s-btns">
        <span className="s-btn">Start now</span>
        <span className="s-btn s-btn-2">Mark done</span>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main>
      <div className="wrap">
        <nav className="nav">
          <a className="brand" href="#">
            <Logo />
            Dayspin
          </a>
          <div className="links">
            <a href="#how">How it works</a>
            <a href="#why">Why this?</a>
            <a href="#download">Download</a>
          </div>
          <a className="btn btn-dark" href="#download">
            Get the app
          </a>
        </nav>

        <header className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <i />
              The daily decision app
            </span>
            <h1>
              Can&apos;t decide?
              <br />
              Spin your <em>day.</em>
            </h1>
            <p className="lede">
              A 20-second check-in, one tap, and Dayspin lands on the single task that matters most today, with the reasons behind it.
            </p>
            <div className="ctas">
              <StoreButton store="ios" />
              <StoreButton store="android" />
            </div>
            <ul className="facts">
              <li>Scored, never random</li>
              <li>Works offline</li>
              <li>Private by default</li>
            </ul>
          </div>

          <div className="showcase" aria-hidden="true">
          <div className="phones">
            <div className="phone p1">
              <div className="notch" />
              <div className="screen">
                <div className="scr">
                  <div className="s-label">Sunday, 6 December</div>
                  <div className="s-head">
                    Your day,
                    <br />
                    <em>decided.</em>
                  </div>
                  <div className="s-wheel">
                    <Wheel />
                  </div>
                  <span className="s-btn">Spin my day</span>
                </div>
              </div>
            </div>
            <div className="phone p2">
              <div className="notch" />
              <div className="screen">
                <PlanScreen />
              </div>
            </div>
          </div>
          <div className="showcase-foot">
            <span>Dayspin</span>
            <span>iOS · Android</span>
          </div>
          </div>
        </header>

        <section id="how" className="section">
          <div className="kicker">How it works</div>
          <h2>
            Three steps. Every morning. <em>Twenty seconds.</em>
          </h2>
          <div className="steps">
            {[
              ['01', 'Check in', 'Energy, free time, mood. Three taps on one screen.'],
              ['02', 'Spin', 'The wheel lands on the best task for today, chosen by a scoring engine.'],
              ['03', 'Follow through', 'A simple time plan, a focus timer, and nudges until it is done.'],
            ].map(([n, t, d]) => (
              <article className="step" key={n}>
                <div className="num">{n}</div>
                <h3>{t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="why" className="section signals">
          <div>
            <div className="kicker">Why this?</div>
            <h2>
              The spin is the reveal. The decision is <em>smart.</em>
            </h2>
            <p className="muted">
              Every task is scored on what matters today: priority, deadlines, your energy, your free time, and what you have been
              putting off. Every pick comes with its reasons in plain words, and tonight&apos;s review shapes tomorrow&apos;s spin.
            </p>
          </div>
          <div className="score">
            <div className="score-label">Today&apos;s main task</div>
            <div className="score-title">Study for exam</div>
            {[
              ['Top priority', '+50'],
              ['Deadline in 3 days', '+26'],
              ['You have high energy', '+12'],
              ['Skipped for 2 days', '+10'],
            ].map(([r, p]) => (
              <div className="score-row" key={r}>
                <span>{r}</span>
                <span>{p}</span>
              </div>
            ))}
            <div className="score-row score-total">
              <span>Score</span>
              <span>98</span>
            </div>
          </div>
        </section>

        <section id="download" className="final">
          <h2>
            Stop deciding. Start <em>doing.</em>
          </h2>
          <p>Free on iOS and Android. Your first spin takes a minute.</p>
          <div className="ctas center">
            <StoreButton store="ios" inverted />
            <StoreButton store="android" inverted />
          </div>
        </section>

        <footer className="footer">
          <span>© 2026 Dayspin</span>
          <span>Can&apos;t decide? Spin your day.</span>
        </footer>
      </div>
    </main>
  );
}
