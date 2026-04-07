import { useEffect, useState } from 'react';
import './LoadingScreen.css';

export default function LoadingScreen({ onDone }) {
  const [phase, setPhase] = useState('in'); // 'in' | 'out'

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('out'), 1800);
    const t2 = setTimeout(() => onDone(), 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div className={`ls-root ${phase === 'out' ? 'ls-exit' : ''}`}>
      {/* Animated grid */}
      <div className="ls-grid" />

      <div className="ls-center">
        <div className="ls-logo">
          <span className="ls-logo-icon">◈</span>
        </div>
        <h1 className="ls-title">
          {'TIMETABLE'.split('').map((ch, i) => (
            <span key={i} className="ls-letter" style={{ animationDelay: `${i * 60}ms` }}>{ch}</span>
          ))}
        </h1>
        <p className="ls-sub">Graph Coloring · Branch &amp; Bound · DSatur</p>
        <div className="ls-bar-wrap">
          <div className="ls-bar" />
        </div>
      </div>
    </div>
  );
}
