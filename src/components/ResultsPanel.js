import React, { useState } from 'react';
import './ResultsPanel.css';
import ConflictGraph from './ConflictGraph';
import TimetableCalendar from './TimetableCalendar';

const SLOT_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6',
  '#a855f7', '#e11d48',
];

const USE_CASE_LABELS = {
  exam: { activity: 'Exam', participant: 'Student' },
  meeting: { activity: 'Meeting', participant: 'Attendee' },
  task: { activity: 'Task', participant: 'Resource' },
  class: { activity: 'Subject', participant: 'Teacher' },
  event: { activity: 'Session', participant: 'Speaker' },
};

const STEPS_PAGE_SIZE = 50;

function downloadCSV(activities, slots, primary, useCaseId) {
  const labels = USE_CASE_LABELS[useCaseId] || USE_CASE_LABELS.exam;
  const rows = [
    [labels.activity, 'Slot', 'Slot Index'],
    ...activities.map((act, i) => [
      act,
      primary.colors[i] < slots.length ? slots[primary.colors[i]] : `Slot ${primary.colors[i] + 1}`,
      primary.colors[i] + 1,
    ]),
  ];
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `timetable-${useCaseId}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ResultsPanel({ result, onBack, onReset }) {
  const [view, setView] = useState('timetable'); // 'timetable' | 'graph' | 'compare' | 'steps'
  const [stepsShown, setStepsShown] = useState(STEPS_PAGE_SIZE);

  if (!result) {
    return (
      <div className="results-empty">
        <div className="results-empty-icon">📊</div>
        <h2>No results yet</h2>
        <p>Run an algorithm to generate a conflict-free schedule.</p>
      </div>
    );
  }

  const { adj, activities, slots, participants, edges, cliqueLB, results, primary, feasible, ac3, selectedAlgo, useCaseId } = result;
  const labels = USE_CASE_LABELS[useCaseId] || USE_CASE_LABELS.exam;
  const n = activities.length;

  // Group activities by slot
  const slotGroups = {};
  if (primary && primary.colors) {
    primary.colors.forEach((slotIdx, actIdx) => {
      if (!slotGroups[slotIdx]) slotGroups[slotIdx] = [];
      slotGroups[slotIdx].push(activities[actIdx]);
    });
  }

  const slotsUsed = primary ? primary.numColors : 0;
  const efficiency = slots.length > 0 ? Math.round((slotsUsed / slots.length) * 100) : 0;

  // Find participants who would clash (for validation display)
  function getClashCheck() {
    if (!primary || !primary.colors) return [];
    const issues = [];
    for (const p of participants) {
      const pIndices = p.activities.map((a) => activities.indexOf(a)).filter((i) => i >= 0);
      for (let a = 0; a < pIndices.length; a++) {
        for (let b = a + 1; b < pIndices.length; b++) {
          const ia = pIndices[a], ib = pIndices[b];
          if (primary.colors[ia] === primary.colors[ib]) {
            issues.push({ participant: p.name, a: activities[ia], b: activities[ib], slot: primary.colors[ia] });
          }
        }
      }
    }
    return issues;
  }
  const clashes = getClashCheck();

  return (
    <div className="results-panel">
      {/* Summary bar */}
      <div className="summary-bar">
        <div className={`summary-status ${feasible && clashes.length === 0 ? 'success' : 'warning'}`}>
          {feasible && clashes.length === 0
            ? '✅ Clash-Free Schedule Generated!'
            : feasible
            ? '⚠️ Schedule found but some clashes remain'
            : '❌ Not feasible with given slots'}
        </div>
        <div className="summary-stats">
          <div className="stat">
            <span className="stat-val">{slotsUsed}</span>
            <span className="stat-lbl">Slots used</span>
          </div>
          <div className="stat">
            <span className="stat-val">{slots.length}</span>
            <span className="stat-lbl">Slots available</span>
          </div>
          <div className="stat">
            <span className="stat-val">{cliqueLB}</span>
            <span className="stat-lbl">Min possible (LB)</span>
          </div>
          <div className="stat">
            <span className="stat-val">{edges}</span>
            <span className="stat-lbl">Conflicts</span>
          </div>
          <div className="stat">
            <span className="stat-val">{primary ? primary.algorithm : '—'}</span>
            <span className="stat-lbl">Algorithm</span>
          </div>
          <div className="stat">
            <span className="stat-val">{primary ? primary.time.toFixed(1) + 'ms' : '—'}</span>
            <span className="stat-lbl">Time</span>
          </div>
        </div>
      </div>

      {/* View tabs */}
      <div className="view-tabs">
        {[
          { id: 'timetable', label: '📋 Timetable' },
          { id: 'graph', label: '🔗 Conflict Graph' },
          ...(selectedAlgo === 'all' ? [{ id: 'compare', label: '📊 Comparison' }] : []),
          { id: 'steps', label: '🔬 Algorithm Steps' },
        ].map((tab) => (
          <button
            key={tab.id}
            className={`view-tab ${view === tab.id ? 'active' : ''}`}
            onClick={() => setView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Timetable view ── */}
      {view === 'timetable' && primary && primary.colors && (
        <div className="timetable-view">
          <TimetableCalendar
            activities={activities}
            slots={slots}
            participants={participants}
            colors={primary.colors}
          />

          {/* Clash check */}
          <div className={`clash-report card ${clashes.length === 0 ? 'clash-ok' : 'clash-bad'}`}>
            {clashes.length === 0 ? (
              <p>✅ <strong>Zero clashes!</strong> No {labels.participant.toLowerCase()} has two events in the same slot.</p>
            ) : (
              <>
                <p>⚠️ <strong>{clashes.length} clash(es) detected:</strong></p>
                {clashes.map((c, i) => (
                  <p key={i} className="clash-item">
                    {labels.participant} <strong>{c.participant}</strong>: "{c.a}" and "{c.b}" both in Slot {c.slot + 1}
                  </p>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Graph view ── */}
      {view === 'graph' && (
        <div className="card">
          <h3 className="card-title">Conflict Graph (nodes colored by slot)</h3>
          <p className="card-hint" style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Each node = {labels.activity.toLowerCase()}. An edge connects two {labels.activity.toLowerCase()}s
            that share at least one {labels.participant.toLowerCase()} — they cannot be in the same slot.
          </p>
          <ConflictGraph
            activities={activities}
            adj={adj}
            colors={primary ? primary.colors : null}
            slots={slots}
          />
          <div className="graph-stats">
            <span>Nodes: {n}</span>
            <span>Edges: {edges}</span>
            <span>Chromatic LB: {cliqueLB}</span>
            <span>Colors used: {slotsUsed}</span>
          </div>
        </div>
      )}

      {/* ── Comparison view ── */}
      {view === 'compare' && selectedAlgo === 'all' && (
        <div className="card">
          <h3 className="card-title">Algorithm Comparison</h3>
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>Algorithm</th>
                  <th>Slots Used</th>
                  <th>Time (ms)</th>
                  <th>Optimal?</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(results).map(([key, r]) => {
                  const minSlots = Math.min(...Object.values(results).filter((x) => x.colors).map((x) => x.numColors));
                  const isOpt = r.colors && r.numColors === minSlots;
                  return (
                    <tr key={key}>
                      <td>
                        <span className="algo-label">{r.algorithm}</span>
                      </td>
                      <td>
                        <div className="slots-bar-wrap">
                          <div
                            className="slots-bar"
                            style={{
                              width: `${(r.numColors / slots.length) * 100}%`,
                              background: SLOT_COLORS[r.numColors % SLOT_COLORS.length],
                            }}
                          />
                          <span>{r.numColors}</span>
                        </div>
                      </td>
                      <td>{r.time.toFixed(2)}</td>
                      <td>{isOpt ? '⭐ Yes' : 'No'}</td>
                      <td>
                        {r.timedOut ? (
                          <span className="badge-warn">Timed out</span>
                        ) : r.colors ? (
                          <span className="badge-ok">Success</span>
                        ) : (
                          <span className="badge-err">No solution</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="ac3-info">
            <h4>AC-3 Constraint Propagation</h4>
            <p>
              Arc consistency reduced <strong>{ac3.steps.length}</strong> domain values before search.
              {ac3.reducedAny ? ' Domains were tightened, pruning the search space.' : ' No reductions needed — domains were already consistent.'}
            </p>
          </div>
        </div>
      )}

      {/* ── Steps view ── */}
      {view === 'steps' && primary && (
        <div className="card">
          <h3 className="card-title">Algorithm Execution Steps ({primary.algorithm})</h3>
          <div className="steps-list">
            {(primary.steps || []).slice(0, stepsShown).map((step, i) => (
              <div key={i} className="step-item">
                <span className="step-num">{i + 1}</span>
                {step.action === 'assign' && (
                  <span>
                    Assign <strong style={{ color: '#a5b4fc' }}>{activities[step.vertex]}</strong> →{' '}
                    <span style={{ color: SLOT_COLORS[step.color % SLOT_COLORS.length] }}>Slot {step.color + 1}</span>
                  </span>
                )}
                {step.action === 'backtrack' && (
                  <span style={{ color: '#ef4444' }}>
                    Backtrack from <strong>{activities[step.vertex]}</strong> (slot {step.color + 1} failed)
                  </span>
                )}
                {step.vertex !== undefined && step.action === undefined && (
                  <span>
                    Step {step.step + 1}: <strong style={{ color: '#a5b4fc' }}>{activities[step.vertex]}</strong>{' '}
                    (saturation {step.saturation}) → Slot {step.assignedColor + 1}{' '}
                    <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                      [{step.neighborColors.map((c) => `S${c + 1}`).join(', ')}]
                    </span>
                  </span>
                )}
              </div>
            ))}
            {(primary.steps || []).length > stepsShown && (
              <button
                className="btn-load-more"
                onClick={() => setStepsShown((n) => n + STEPS_PAGE_SIZE)}
              >
                Show more ({(primary.steps || []).length - stepsShown} remaining)
              </button>
            )}
            {(!primary.steps || primary.steps.length === 0) && (
              <p style={{ color: '#6b7280' }}>No detailed steps available for this algorithm.</p>
            )}
          </div>
          <div className="ac3-info">
            <h4>AC-3 Constraint Propagation</h4>
            <p>
              Arc consistency reduced <strong>{ac3.steps.length}</strong> domain values before search.
              {ac3.reducedAny ? ' Domains were tightened, pruning the search space.' : ' No reductions needed — domains were already consistent.'}
            </p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="result-actions">
        <button className="btn-back" onClick={onBack}>← Back to Algorithm</button>
        {primary && primary.colors && (
          <button className="btn-export" onClick={() => downloadCSV(activities, slots, primary, useCaseId)}>
            ↓ Export CSV
          </button>
        )}
        <button className="btn-reset" onClick={onReset}>🔄 Start New Schedule</button>
      </div>
    </div>
  );
}
