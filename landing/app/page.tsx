import { Wheel } from '@/components/Wheel';

/*
 * Download links. Point these at the real builds (an EAS Android APK, a TestFlight
 * or App Store link). The Android default is the APK attached to the latest
 * GitHub release, so publishing a release named with `dayspin.apk` makes the
 * button start the download straight away.
 */
const ANDROID_URL =
  process.env.NEXT_PUBLIC_ANDROID_URL ?? 'https://github.com/pradhan-not-found/dayspin/releases/latest/download/dayspin.apk';
const IOS_URL = process.env.NEXT_PUBLIC_IOS_URL ?? 'https://github.com/pradhan-not-found/dayspin/releases/latest';

/* The Dayspin bloom: a citron → stone → sky disc with a six-lobed cut-out. */
function flower(cx: number, cy: number, r: number, amp = 0.14, steps = 144) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const rr = r * (1 - amp + amp * Math.cos(6 * (a + Math.PI / 2)));
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`;
  }
  return `${d}Z`;
}

function Bloom({ id, className }: { id: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E9DF4F" />
          <stop offset="0.5" stopColor="#A29F96" />
          <stop offset="1" stopColor="#5DB5EC" />
        </linearGradient>
      </defs>
      <path d={`M0 50A50 50 0 1 0 100 50A50 50 0 1 0 0 50Z${flower(50, 50, 40)}`} fill={`url(#${id})`} fillRule="evenodd" />
    </svg>
  );
}

/** The app icon: white tile with the bloom, exactly as on the home screen. */
function AppIcon({ id, className = '' }: { id: string; className?: string }) {
  return (
    <span className={`appicon ${className}`}>
      <Bloom id={id} />
    </span>
  );
}

const APPLE =
  'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
/** Direct download: the Android button fetches the APK on click. */
function DownloadButton({ os, tone = 'dark' }: { os: 'ios' | 'android'; tone?: 'dark' | 'light' }) {
  const ios = os === 'ios';
  return (
    <a
      href={ios ? IOS_URL : ANDROID_URL}
      className={`dl dl-${tone}`}
      {...(ios ? { target: '_blank', rel: 'noopener' } : { download: 'dayspin.apk' })}
    >
      {ios ? (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
          <path d={APPLE} />
        </svg>
      ) : (
        /* Android head: dome, two antennae, two eyes */
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
          <path d="M2 18.5a10 10 0 0 1 20 0z" />
          <path d="M6.2 9.6 4.4 6.6M17.8 9.6l1.8-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="7.6" cy="14.6" r="1.15" fill="var(--eye)" />
          <circle cx="16.4" cy="14.6" r="1.15" fill="var(--eye)" />
        </svg>
      )}
      Download for {ios ? 'iPhone' : 'Android'}
    </a>
  );
}

/** iPhone frame: status bar, Dynamic Island, home indicator. */
function Phone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`phone ${className}`}>
      <div className="screen">
        <div className="status">
          <span>9:41</span>
          <span className="island" />
          <span className="sys">
            <b className="sig" />
            <b className="bat" />
          </span>
        </div>
        {children}
        <div className="homebar" />
      </div>
    </div>
  );
}

function TopBar({ title }: { title: string }) {
  return (
    <div className="bar">
      <span className="round">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </span>
      <span className="bar-t">{title}</span>
      <span className="round">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <circle cx="5" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="19" cy="12" r="2" />
        </svg>
      </span>
    </div>
  );
}

function SpinScreen() {
  return (
    <div className="scr">
      <TopBar title="Sun, 6 Dec" />
      <div className="s-label">Good morning</div>
      <div className="s-head">Your day, decided.</div>
      <div className="s-wheel">
        <Wheel />
      </div>
      <span className="s-btn">Spin my day</span>
    </div>
  );
}

const REASONS = ['Deadline in 3 days', 'You have high energy', 'Skipped for 2 days'];
const PLAN = [
  ['Study for exam', '9:00'],
  ['Gym', '14:00'],
  ['Evening review', '21:00'],
];

function PlanScreen() {
  return (
    <div className="scr">
      <TopBar title="Today" />
      <div className="s-card">
        <AppIcon id="b-card" className="s-badge" />
        <div className="s-label">Today&apos;s main task</div>
        <div className="s-title">Study for exam</div>
        <div className="s-meta">
          <span className="s-tag">Study</span> 2h block
        </div>
      </div>
      <div className="s-list">
        <div className="s-sub">Why this?</div>
        {REASONS.map((r) => (
          <div className="s-li" key={r}>
            {r}
          </div>
        ))}
      </div>
      <div className="s-list">
        <div className="s-sub">Plan</div>
        {PLAN.map(([t, v]) => (
          <div className="s-li s-row" key={t}>
            <span>{t}</span>
            <span className="s-num">{v}</span>
          </div>
        ))}
      </div>
      <div className="s-sheet">
        <span className="s-btn">Start now</span>
        <span className="s-btn s-btn-2">Mark done</span>
      </div>
    </div>
  );
}

const WEEK = ['on', 'on', 'half', 'on', 'on', 'off', 'today'];
const RATES = [
  ['Study', 86],
  ['Work', 72],
  ['Health', 58],
  ['Creative', 40],
] as const;

function Meters() {
  return (
    <>
      {RATES.map(([t, v]) => (
        <div className="s-meter" key={t}>
          <div className="s-row">
            <span>{t}</span>
            <span className="s-num">{v}%</span>
          </div>
          <i>
            <b style={{ width: `${v}%` }} />
          </i>
        </div>
      ))}
    </>
  );
}

function ProgressScreen() {
  return (
    <div className="scr">
      <TopBar title="Progress" />
      <div className="s-streak">
        <div>
          <div className="s-big">12</div>
          <div className="s-label">day streak</div>
        </div>
        <div>
          <div className="s-big s-dim">21</div>
          <div className="s-label">best</div>
        </div>
      </div>
      <div className="s-week">
        {WEEK.map((w, i) => (
          <span key={i} className={`d ${w}`}>
            {'MTWTFSS'[i]}
          </span>
        ))}
      </div>
      <div className="s-list">
        <div className="s-sub">By category</div>
        <Meters />
      </div>
      <div className="s-sheet s-sum">
        <div>
          <b>9:00</b>
          <small>best time</small>
        </div>
        <div>
          <b>34</b>
          <small>days done</small>
        </div>
        <div>
          <b>Gym</b>
          <small>most skipped</small>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* Sticky product bar */}
      <nav className="nav">
        <div className="nav-in">
          <a href="#" className="nav-brand">
            <AppIcon id="b-nav" className="nav-icon" />
            Dayspin
          </a>
          <div className="nav-links">
            <a href="#overview">Overview</a>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
          </div>
          <a href="#download" className="nav-cta">
            Download
          </a>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <section className="hero" id="overview">
          <div className="hero-copy">
            <AppIcon id="b-hero" className="hero-icon" />
            <h1>Dayspin</h1>
            <p className="hero-sub">Can&apos;t decide? Spin your day.</p>
            <p className="hero-lede">
              A 20-second check-in, one spin, and the one task that matters today, with the reasons behind it.
            </p>
            <div className="dls">
              <DownloadButton os="ios" />
              <DownloadButton os="android" tone="light" />
            </div>
          </div>

          <div className="stage" aria-hidden="true">
            <div className="stage-glow" />
            <Phone className="ph-side ph-l">
              <SpinScreen />
            </Phone>
            <Phone className="ph-main">
              <PlanScreen />
            </Phone>
            <Phone className="ph-side ph-r">
              <ProgressScreen />
            </Phone>
          </div>
        </section>

        {/* Highlights */}
        <section className="stats">
          {[
            ['20 sec', 'to check in each morning'],
            ['1 task', 'that matters, chosen for you'],
            ['0 cloud', 'everything stays on your phone'],
          ].map(([a, b]) => (
            <div key={a}>
              <strong>{a}</strong>
              <span>{b}</span>
            </div>
          ))}
        </section>

        {/* Bento features */}
        <section className="features" id="features">
          <h2>
            Less deciding.
            <br />
            More doing.
          </h2>
          <div className="bento">
            <article className="tile t-wheel">
              <div className="tile-copy">
                <h3>Scored, never random.</h3>
                <p>Priority, deadline, energy, mood and time all count. The wheel lands on the winner.</p>
              </div>
              <div className="tile-wheel" aria-hidden="true">
                <Wheel autoSpin={false} />
              </div>
            </article>

            <article className="tile t-why">
              <div className="tile-copy">
                <h3>It tells you why.</h3>
                <p>Every pick comes with plain reasons, so you trust it and get going.</p>
              </div>
              <div className="why" aria-hidden="true">
                <div className="why-head">
                  <AppIcon id="b-why" className="why-icon" />
                  <div>
                    <small>Today&apos;s main task</small>
                    <b>Study for exam</b>
                  </div>
                </div>
                {REASONS.map((r) => (
                  <div className="why-row" key={r}>
                    {r}
                  </div>
                ))}
              </div>
            </article>

            <article className="tile t-plan">
              <div className="tile-copy">
                <h3>Your day, planned.</h3>
                <p>The main task, a couple of side tasks, and a review. Drag to reorder.</p>
              </div>
              <div className="plan" aria-hidden="true">
                {PLAN.map(([t, v], i) => (
                  <div className={`plan-row ${i === 0 ? 'on' : ''}`} key={t}>
                    <span className="plan-time">{v}</span>
                    <i />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </article>

            <article className="tile t-streak">
              <div className="tile-copy">
                <h3>Streaks that stick.</h3>
                <p>See what you finish, what you skip, and the time of day you do your best work.</p>
              </div>
              <div className="streak" aria-hidden="true">
                <div className="streak-n">
                  <span className="s-big">12</span>
                  <small>day streak</small>
                </div>
                <div className="streak-m">
                  <Meters />
                </div>
              </div>
            </article>

            <article className="tile t-dark">
              <div className="tile-copy">
                <h3>Private by default.</h3>
                <p>No servers, no tracking. Your tasks, check-ins and account live on your phone and work offline.</p>
              </div>
              <ul className="chips">
                <li>Works offline</li>
                <li>Local account</li>
                <li>Smart reminders</li>
                <li>Focus timer</li>
              </ul>
            </article>
          </div>
        </section>

        {/* How it works */}
        <section className="how" id="how">
          <h2>Three steps. Every morning.</h2>
          <ol>
            {[
              ['Check in', 'Energy, free time and mood. Three taps on one screen.'],
              ['Spin', 'The wheel lands on the highest-scoring task, with its reasons.'],
              ['Do it', 'Start the focus timer, then close the day with a quick review.'],
            ].map(([t, d], i) => (
              <li key={t}>
                <span className="how-n">{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Download */}
        <section className="cta" id="download">
          <AppIcon id="b-cta" className="cta-icon" />
          <h2>Get Dayspin</h2>
          <p>Free on iPhone and Android.</p>
          <div className="dls">
            <DownloadButton os="ios" />
            <DownloadButton os="android" tone="light" />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="foot-in">
          <span className="nav-brand">
            <AppIcon id="b-foot" className="nav-icon" />
            Dayspin
          </span>
          <span>© 2026 Dayspin</span>
        </div>
      </footer>
    </>
  );
}
