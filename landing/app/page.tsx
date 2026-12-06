import { Wheel } from '@/components/Wheel';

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
          <stop offset="0" stopColor="#EEE873" />
          <stop offset="0.5" stopColor="#ABA9A3" />
          <stop offset="1" stopColor="#7EC7F2" />
        </linearGradient>
      </defs>
      <path d={`M0 50A50 50 0 1 0 100 50A50 50 0 1 0 0 50Z${flower(50, 50, 40)}`} fill={`url(#${id})`} fillRule="evenodd" />
    </svg>
  );
}

const APPLE =
  'M12.152 6.896c-.948 0-2.415-1.078-3.960-1.040-2.040.027-3.910 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.090 1.013 1.454 2.208 3.090 3.792 3.039 1.520-.065 2.090-.987 3.935-.987 1.831 0 2.350.987 3.960.948 1.637-.026 2.676-1.480 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.220-4.857-.026-3.040 2.480-4.494 2.597-4.559-1.429-2.090-3.623-2.324-4.390-2.376-2-.156-3.675 1.090-4.610 1.090zM15.530 3.830c.843-1.012 1.400-2.427 1.245-3.830-1.207.052-2.662.805-3.532 1.818-.780.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701';
const PLAY =
  'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z';

function StoreButton({ store }: { store: 'ios' | 'android' }) {
  const ios = store === 'ios';
  return (
    <a href="#" className="store" aria-label={ios ? 'Download on the App Store' : 'Get it on Google Play'}>
      <svg viewBox="0 0 24 24" width={ios ? 24 : 21} height={ios ? 24 : 21} aria-hidden="true" fill="currentColor">
        <path d={ios ? APPLE : PLAY} />
      </svg>
      <span>
        <small>{ios ? 'Download on the' : 'Get it on'}</small>
        {ios ? 'App Store' : 'Google Play'}
      </span>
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

function PlanScreen() {
  return (
    <div className="scr">
      <TopBar title="Today" />
      <div className="s-card">
        <Bloom id="b-card" className="s-bloom" />
        <div className="s-label">Today&apos;s main task</div>
        <div className="s-title">Study for exam</div>
        <div className="s-meta">
          <span className="s-tag">Study</span> 2h block
        </div>
      </div>
      <div className="s-list">
        <div className="s-sub">Why this?</div>
        {['Deadline in 3 days', 'You have high energy', 'Skipped for 2 days'].map((r) => (
          <div className="s-li" key={r}>
            {r}
          </div>
        ))}
      </div>
      <div className="s-list">
        <div className="s-sub">Plan</div>
        {[
          ['Study for exam', '9:00'],
          ['Gym', '14:00'],
          ['Evening review', '21:00'],
        ].map(([t, v]) => (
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

function ProgressScreen() {
  const week = ['on', 'on', 'half', 'on', 'on', 'off', 'today'];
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
        {week.map((w, i) => (
          <span key={i} className={`d ${w}`}>
            {'MTWTFSS'[i]}
          </span>
        ))}
      </div>
      <div className="s-list">
        <div className="s-sub">By category</div>
        {(
          [
            ['Study', 86],
            ['Work', 72],
            ['Health', 58],
            ['Creative', 40],
          ] as const
        ).map(([t, v]) => (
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
    <main className="page">
      <header className="intro">
        <div className="icon">
          <Bloom id="b-icon" className="icon-bloom" />
        </div>
        <div className="copy">
          <h1>Dayspin</h1>
          <p>Check in, spin once, and get the one task that matters today, with the reasons behind it.</p>
        </div>
        <div className="stores">
          <StoreButton store="ios" />
          <StoreButton store="android" />
        </div>
      </header>

      <section className="phones" aria-hidden="true">
        <Phone className="side">
          <SpinScreen />
        </Phone>
        <Phone>
          <PlanScreen />
        </Phone>
        <Phone className="side">
          <ProgressScreen />
        </Phone>
      </section>

      <footer className="foot">
        <span>Scored, never random · Works offline · Private by default</span>
        <span>© 2026 Dayspin</span>
      </footer>
    </main>
  );
}
