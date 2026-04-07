import { useEffect, useRef, useState } from 'react';
import './HomePage.css';

const FEATURES = [
  {
    symbol: '01',
    title: 'Graph Coloring',
    body: 'Activities become nodes. Shared participants become edges. The scheduler colors the graph so no two adjacent nodes share a slot.',
  },
  {
    symbol: '02',
    title: 'Branch & Bound',
    body: 'Exhaustive tree search with aggressive pruning finds the true chromatic number — the absolute minimum slots required.',
  },
  {
    symbol: '03',
    title: 'AC-3 Propagation',
    body: 'Arc-consistency preprocessing tightens variable domains before search begins, slashing the space algorithms must explore.',
  },
  {
    symbol: '04',
    title: 'Excel Import',
    body: 'Drop a spreadsheet of participants and events. The engine reads it, builds the conflict graph, and schedules in milliseconds.',
  },
];

const STATS = [
  { value: '4',    label: 'Algorithms' },
  { value: 'O(n²)', label: 'DSatur complexity' },
  { value: '12',   label: 'Slot colours' },
  { value: '∞',    label: 'Participants' },
];

function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, inView];
}

export default function HomePage({ onStart, onManual }) {
  const [heroRef, heroIn]       = useInView();
  const [statsRef, statsIn]     = useInView();
  const [featRef, featIn]       = useInView();

  return (
    <div className="home">

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section className="home-hero" ref={heroRef}>
        {/* Animated background grid */}
        <div className="home-grid" />
        {/* Soft accent glow */}
        <div className="home-glow" />

        <div className={`home-hero-inner ${heroIn ? 'visible' : ''}`}>
          <p className="home-eyebrow">Algorithm-Powered Scheduling</p>

          <h1 className="home-headline">
            <span className="home-headline-line">Conflict‑Free</span>
            <span className="home-headline-line accent">Timetables.</span>
          </h1>

          <p className="home-desc">
            Turn any scheduling problem into a graph coloring challenge.
            Add events, enroll participants, and let DSatur, Backtracking,
            or Branch &amp; Bound generate a provably clash-free schedule — instantly.
          </p>

          <div className="home-ctas">
            <button className="home-cta-primary" onClick={onStart}>
              Start with Wizard
              <span className="home-cta-arrow">→</span>
            </button>
            <button className="home-cta-secondary" onClick={onManual}>
              Manual Input
            </button>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="home-scroll-hint">
          <span className="home-scroll-line" />
          <span className="home-scroll-label">Scroll</span>
        </div>
      </section>

      {/* ── STATS STRIP ───────────────────────────────────────────────── */}
      <section className="home-stats-strip" ref={statsRef}>
        <div className={`home-stats-inner ${statsIn ? 'visible' : ''}`}>
          {STATS.map((s, i) => (
            <div key={i} className="home-stat" style={{ '--delay': `${i * 80}ms` }}>
              <span className="home-stat-val">{s.value}</span>
              <span className="home-stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── DIVIDER ───────────────────────────────────────────────────── */}
      <div className="home-rule" />

      {/* ── FEATURE CARDS ─────────────────────────────────────────────── */}
      <section className="home-features" ref={featRef}>
        <div className={`home-features-header ${featIn ? 'visible' : ''}`}>
          <p className="home-section-label">How it works</p>
          <h2 className="home-section-title">Four algorithms. One optimal schedule.</h2>
        </div>
        <div className={`home-feat-grid ${featIn ? 'visible' : ''}`}>
          {FEATURES.map((f, i) => (
            <div key={i} className="home-feat-card" style={{ '--delay': `${i * 90}ms` }}>
              <span className="home-feat-symbol">{f.symbol}</span>
              <h3 className="home-feat-title">{f.title}</h3>
              <p className="home-feat-body">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── BOTTOM CTA ────────────────────────────────────────────────── */}
      <section className="home-bottom-cta">
        <div className="home-bottom-inner">
          <h2 className="home-bottom-title">Ready to schedule?</h2>
          <p className="home-bottom-sub">No sign-up. No server. Runs entirely in your browser.</p>
          <button className="home-cta-primary" onClick={onStart}>
            Open the Wizard
            <span className="home-cta-arrow">→</span>
          </button>
        </div>
      </section>

    </div>
  );
}
