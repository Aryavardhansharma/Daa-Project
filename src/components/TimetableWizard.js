import React, { useState, useMemo } from 'react';
import './TimetableWizard.css';
import ExcelImport from './ExcelImport';

const STEP_LABELS = ['Setup', 'Events', 'Participants', 'Time Range', 'Review'];

function pad(n) {
  return String(n).padStart(2, '0');
}

function fmt12(h, m) {
  const period = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 || 12;
  return `${h12}:${pad(m)} ${period}`;
}

function generateTimeSlots(startDate, endDate, startTime, endTime, durationMins) {
  if (!startDate || !endDate || !startTime || !endTime || !durationMins) return [];

  const [startH, startM] = startTime.split(':').map(Number);
  const [endH, endM] = endTime.split(':').map(Number);
  const dayEnd = endH * 60 + endM;

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Collect all days in range
  const days = [];
  const current = new Date(startDate + 'T00:00:00');
  const last    = new Date(endDate   + 'T00:00:00');
  while (current <= last) {
    days.push(`${DAY_NAMES[current.getDay()]} ${MONTH_NAMES[current.getMonth()]} ${current.getDate()}`);
    current.setDate(current.getDate() + 1);
  }

  // Collect all time ranges in a day
  const times = [];
  let cursor = startH * 60 + startM;
  while (cursor + durationMins <= dayEnd) {
    const sh = Math.floor(cursor / 60), sm = cursor % 60;
    const eh = Math.floor((cursor + durationMins) / 60), em = (cursor + durationMins) % 60;
    times.push(`${fmt12(sh, sm)}–${fmt12(eh, em)}`);
    cursor += durationMins;
  }

  const D = days.length;
  const T = times.length;

  // DIAGONAL ordering: slot i → (day[i % D], time[i % T])
  // This spreads events across BOTH different days and different times.
  // e.g. colors 0,1,2,3 → Mon 9AM, Tue 10AM, Wed 11AM, Thu 12PM
  const slots = [];
  const seen = new Set();

  // Walk diagonals: main diagonal first (timeIdx = dayIdx offset by k)
  // k=0: (0,0),(1,1),(2,2)... k=1: (0,1),(1,2)... k=-1: (1,0),(2,1)... etc.
  const maxK = Math.max(D - 1, T - 1);
  for (let absK = 0; absK <= maxK; absK++) {
    const ks = absK === 0 ? [0] : [absK, -absK];
    for (const k of ks) {
      for (let d = 0; d < D; d++) {
        const t = d + k;
        if (t >= 0 && t < T) {
          const key = `${d}-${t}`;
          if (!seen.has(key)) {
            seen.add(key);
            slots.push(`${days[d]}, ${times[t]}`);
          }
        }
      }
    }
  }

  return slots;
}

export default function TimetableWizard({ onComplete }) {
  const [step, setStep] = useState(0);

  // Step 0
  const [numEvents, setNumEvents]           = useState(4);
  const [numParticipants, setNumParticipants] = useState(3);

  // Step 1
  const [eventNames, setEventNames] = useState([]);

  // Step 2
  const [participantNames, setParticipantNames] = useState([]);
  // assignments[pIdx] = Set<eIdx>
  const [assignments, setAssignments] = useState({});

  // Step 3
  const today = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState(today);
  const [endDate,   setEndDate]   = useState(today);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime,   setEndTime]   = useState('17:00');
  const [duration,  setDuration]  = useState(60);

  const slots = useMemo(
    () => generateTimeSlots(startDate, endDate, startTime, endTime, duration),
    [startDate, endDate, startTime, endTime, duration]
  );

  // ── Navigation ──────────────────────────────────────────────────────────
  function goNext() {
    if (step === 0) {
      const evts  = Array.from({ length: numEvents },       (_, i) => eventNames[i]       ?? `Event ${i + 1}`);
      const parts = Array.from({ length: numParticipants }, (_, i) => participantNames[i] ?? `Participant ${i + 1}`);
      const asgn  = {};
      for (let p = 0; p < numParticipants; p++) {
        asgn[p] = new Set(assignments[p] || []);
      }
      setEventNames(evts);
      setParticipantNames(parts);
      setAssignments(asgn);
    }
    setStep((s) => s + 1);
  }

  function goBack() { setStep((s) => s - 1); }

  // ── Helpers ──────────────────────────────────────────────────────────────
  function setEventName(i, val) {
    setEventNames((prev) => { const n = [...prev]; n[i] = val; return n; });
  }

  function setParticipantName(i, val) {
    setParticipantNames((prev) => { const n = [...prev]; n[i] = val; return n; });
  }

  function toggleAssignment(pIdx, eIdx) {
    setAssignments((prev) => {
      const next = { ...prev };
      const s = new Set(next[pIdx] || []);
      s.has(eIdx) ? s.delete(eIdx) : s.add(eIdx);
      next[pIdx] = s;
      return next;
    });
  }

  function selectAllForParticipant(pIdx) {
    setAssignments((prev) => ({
      ...prev,
      [pIdx]: new Set(eventNames.map((_, i) => i)),
    }));
  }

  function clearAllForParticipant(pIdx) {
    setAssignments((prev) => ({ ...prev, [pIdx]: new Set() }));
  }

  // ── Excel import (Step 2) ─────────────────────────────────────────────────
  function handleExcelImport({ participants: imported, merged }) {
    // 1. Collect all unique event names from the file
    const allImportedEvents = [];
    imported.forEach((imp) => {
      imp.activities.forEach((a) => {
        if (!allImportedEvents.some((e) => e.toLowerCase() === a.toLowerCase())) {
          allImportedEvents.push(a);
        }
      });
    });

    // 2. Build merged event list: keep existing names, append new ones from file
    const baseEvents = merged ? [...eventNames] : [];
    allImportedEvents.forEach((a) => {
      if (!baseEvents.some((e) => e.toLowerCase() === a.toLowerCase())) {
        baseEvents.push(a);
      }
    });

    // Update event names + count
    setEventNames(baseEvents);
    setNumEvents(baseEvents.length);

    // 3. Build participant list and assignments against the merged event list
    const baseParticipants = merged ? [...participantNames] : [];
    const baseAssign = merged ? {} : {};
    if (merged) {
      Object.keys(assignments).forEach((k) => {
        // Remap old assignment indices to new event list (events may have shifted)
        const remapped = new Set();
        (assignments[k] || new Set()).forEach((oldIdx) => {
          const eventName = eventNames[oldIdx];
          if (eventName) {
            const newIdx = baseEvents.findIndex((e) => e.toLowerCase() === eventName.toLowerCase());
            if (newIdx >= 0) remapped.add(newIdx);
          }
        });
        baseAssign[k] = remapped;
      });
    }

    imported.forEach((imp) => {
      const existIdx = baseParticipants.findIndex(
        (n) => n.toLowerCase() === imp.name.toLowerCase()
      );
      const eventIdxs = imp.activities
        .map((a) => baseEvents.findIndex((e) => e.toLowerCase() === a.toLowerCase()))
        .filter((i) => i >= 0);

      if (existIdx >= 0) {
        const existing = new Set(baseAssign[existIdx] || []);
        eventIdxs.forEach((ei) => existing.add(ei));
        baseAssign[existIdx] = existing;
      } else {
        const pIdx = baseParticipants.length;
        baseParticipants.push(imp.name);
        baseAssign[pIdx] = new Set(eventIdxs);
      }
    });

    setParticipantNames(baseParticipants);
    setNumParticipants(baseParticipants.length);
    setAssignments(baseAssign);
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  function handleFinish() {
    const activities = eventNames.map((n) => n.trim()).filter(Boolean);
    const participants = participantNames
      .map((n) => n.trim())
      .filter(Boolean)
      .map((name, pIdx) => ({
        id: pIdx + 1,
        name,
        activities: Array.from(assignments[pIdx] || [])
          .map((eIdx) => activities[eIdx])
          .filter(Boolean),
      }));
    onComplete({ useCaseId: 'event', activities, participants, slots });
  }

  // ── Validation ────────────────────────────────────────────────────────────
  const canGoNext = (() => {
    if (step === 0) return numEvents >= 1 && numParticipants >= 1;
    if (step === 1) return eventNames.length > 0 && eventNames.every((n) => n.trim().length > 0);
    if (step === 2) return participantNames.length > 0 && participantNames.every((n) => n.trim().length > 0);
    if (step === 3) return slots.length > 0;
    return true;
  })();

  const conflictCount = useMemo(() => {
    let count = 0;
    for (let p = 0; p < numParticipants; p++) {
      const s = assignments[p] ? assignments[p].size : 0;
      if (s >= 2) count += (s * (s - 1)) / 2;
    }
    return count;
  }, [assignments, numParticipants]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="wizard">
      {/* Step progress bar */}
      <div className="wizard-progress">
        {STEP_LABELS.map((label, i) => (
          <React.Fragment key={i}>
            <div className={`wiz-step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="wiz-step-circle">
                {i < step ? <span className="wiz-check">✓</span> : <span>{i + 1}</span>}
              </div>
              <span className="wiz-step-label">{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div className={`wiz-connector ${i < step ? 'done' : ''}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step body */}
      <div className="wizard-body card">

        {/* ── Step 0: Basic setup ─────────────────────────────────────── */}
        {step === 0 && (
          <div className="wiz-content">
            <h2 className="card-title">Timetable Setup</h2>
            <p className="card-hint">
              Set how many events need to be scheduled and how many participants are involved.
            </p>
            <div className="wiz-form-row">
              <label className="wiz-field">
                <span className="wiz-field-label">Number of Events</span>
                <input
                  type="number"
                  className="text-input"
                  min={1} max={20}
                  value={numEvents}
                  onChange={(e) =>
                    setNumEvents(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))
                  }
                />
                <span className="wiz-field-hint">Max 20 events</span>
              </label>
              <label className="wiz-field">
                <span className="wiz-field-label">Number of Participants</span>
                <input
                  type="number"
                  className="text-input"
                  min={1} max={50}
                  value={numParticipants}
                  onChange={(e) =>
                    setNumParticipants(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))
                  }
                />
                <span className="wiz-field-hint">Max 50 participants</span>
              </label>
            </div>
          </div>
        )}

        {/* ── Step 1: Event names ─────────────────────────────────────── */}
        {step === 1 && (
          <div className="wiz-content">
            <h2 className="card-title">Name Your Events</h2>
            <p className="card-hint">
              Enter a unique name for each of the {eventNames.length} events to be scheduled.
            </p>
            <div className="wiz-name-grid">
              {eventNames.map((name, i) => (
                <div key={i} className="wiz-name-row">
                  <span className="wiz-name-badge">Event {i + 1}</span>
                  <input
                    className="text-input"
                    value={name}
                    onChange={(e) => setEventName(i, e.target.value)}
                    placeholder={`Event ${i + 1} name`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 2: Participants + assignments ──────────────────────── */}
        {step === 2 && (
          <div className="wiz-content">
            <h2 className="card-title">Participants &amp; Assignments</h2>
            <p className="card-hint">
              Name each participant and check which events they attend. Participants sharing
              an event create a scheduling conflict — those events must be in different slots.
            </p>

            <div className="wiz-name-grid">
              {participantNames.map((name, i) => (
                <div key={i} className="wiz-name-row">
                  <span className="wiz-name-badge" style={{ background: 'rgba(16,185,129,0.2)', borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7' }}>
                    P {i + 1}
                  </span>
                  <input
                    className="text-input"
                    value={name}
                    onChange={(e) => setParticipantName(i, e.target.value)}
                    placeholder={`Participant ${i + 1} name`}
                  />
                </div>
              ))}
            </div>

            <ExcelImport
              events={[]}
              onImport={handleExcelImport}
              label="Import Participants from Excel"
            />

            <div className="assign-section">
              <h3 className="wiz-sub-title">
                Event Assignments
                <span className="wiz-badge-pill">{conflictCount} potential conflict{conflictCount !== 1 ? 's' : ''}</span>
              </h3>
              <div className="assign-matrix-wrap">
                <table className="assign-matrix">
                  <thead>
                    <tr>
                      <th className="assign-th-name">Participant</th>
                      {eventNames.map((e, ei) => (
                        <th key={ei} className="assign-th-event" title={e}>
                          <span className="assign-event-label">{e}</span>
                        </th>
                      ))}
                      <th className="assign-th-actions">Quick</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participantNames.map((pName, pIdx) => (
                      <tr key={pIdx}>
                        <td className="assign-td-name">{pName || `P ${pIdx + 1}`}</td>
                        {eventNames.map((_, eIdx) => (
                          <td key={eIdx} className="assign-td-check">
                            <input
                              type="checkbox"
                              className="assign-checkbox"
                              checked={(assignments[pIdx] || new Set()).has(eIdx)}
                              onChange={() => toggleAssignment(pIdx, eIdx)}
                            />
                          </td>
                        ))}
                        <td className="assign-td-actions">
                          <button
                            className="btn-mini"
                            title="Select all"
                            onClick={() => selectAllForParticipant(pIdx)}
                          >All</button>
                          <button
                            className="btn-mini btn-mini-clear"
                            title="Clear all"
                            onClick={() => clearAllForParticipant(pIdx)}
                          >None</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Step 3: Time range ──────────────────────────────────────── */}
        {step === 3 && (
          <div className="wiz-content">
            <h2 className="card-title">Time Range</h2>
            <p className="card-hint">
              Define the date range and daily hours. Slots will be auto-generated for
              every day between start and end (inclusive).
            </p>

            <div className="wiz-time-grid">
              <label className="wiz-field">
                <span className="wiz-field-label">Start Date</span>
                <input
                  type="date"
                  className="text-input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </label>
              <label className="wiz-field">
                <span className="wiz-field-label">End Date</span>
                <input
                  type="date"
                  className="text-input"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </label>
              <label className="wiz-field">
                <span className="wiz-field-label">Daily Start Time</span>
                <input
                  type="time"
                  className="text-input"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                />
              </label>
              <label className="wiz-field">
                <span className="wiz-field-label">Daily End Time</span>
                <input
                  type="time"
                  className="text-input"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                />
              </label>
              <label className="wiz-field">
                <span className="wiz-field-label">Slot Duration</span>
                <select
                  className="text-input"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                  <option value={90}>1.5 hours</option>
                  <option value={120}>2 hours</option>
                </select>
              </label>
            </div>

            {slots.length > 0 ? (
              <div className="slots-preview">
                <div className="slots-preview-header">
                  <h3 className="wiz-sub-title">Generated Slots</h3>
                  <span className="wiz-badge-pill">{slots.length} slots total</span>
                </div>
                <div className="tag-list">
                  {slots.slice(0, 24).map((s, i) => (
                    <span key={i} className="tag tag-slot">{s}</span>
                  ))}
                  {slots.length > 24 && (
                    <span className="tag tag-slot">+{slots.length - 24} more</span>
                  )}
                </div>
              </div>
            ) : (startDate && endDate) ? (
              <p className="warning-text">
                No slots generated — ensure start time is before end time and the
                slot duration fits within the daily range.
              </p>
            ) : null}
          </div>
        )}

        {/* ── Step 4: Review ──────────────────────────────────────────── */}
        {step === 4 && (
          <div className="wiz-content">
            <h2 className="card-title">Review &amp; Generate</h2>
            <p className="card-hint">
              Everything looks good? Click "Generate Timetable" to run the scheduling algorithm.
            </p>

            <div className="review-cards">
              <div className="review-card">
                <div className="review-card-header">
                  <span className="review-icon">📅</span>
                  <span className="review-title">Events ({eventNames.length})</span>
                </div>
                <div className="tag-list">
                  {eventNames.map((e, i) => (
                    <span key={i} className="tag tag-activity">{e}</span>
                  ))}
                </div>
              </div>

              <div className="review-card">
                <div className="review-card-header">
                  <span className="review-icon">👥</span>
                  <span className="review-title">Participants ({participantNames.length})</span>
                </div>
                <div className="review-participant-list">
                  {participantNames.map((p, pIdx) => {
                    const assigned = Array.from(assignments[pIdx] || [])
                      .map((ei) => eventNames[ei])
                      .filter(Boolean);
                    return (
                      <div key={pIdx} className="review-participant-row">
                        <span className="review-p-name">{p}</span>
                        <div className="tag-list inline">
                          {assigned.length > 0
                            ? assigned.map((a, i) => <span key={i} className="tag tag-mini">{a}</span>)
                            : <span className="empty-hint">no assignments</span>
                          }
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="review-card">
                <div className="review-card-header">
                  <span className="review-icon">🕐</span>
                  <span className="review-title">Time Slots ({slots.length} available)</span>
                </div>
                <div className="tag-list">
                  {slots.slice(0, 6).map((s, i) => (
                    <span key={i} className="tag tag-slot">{s}</span>
                  ))}
                  {slots.length > 6 && (
                    <span className="tag tag-slot">+{slots.length - 6} more</span>
                  )}
                </div>
              </div>

              <div className="review-card review-stats-card">
                <div className="review-stats-row">
                  <div className="review-stat">
                    <span className="review-stat-val">{eventNames.length}</span>
                    <span className="review-stat-lbl">Events</span>
                  </div>
                  <div className="review-stat">
                    <span className="review-stat-val">{participantNames.length}</span>
                    <span className="review-stat-lbl">Participants</span>
                  </div>
                  <div className="review-stat">
                    <span className="review-stat-val">{conflictCount}</span>
                    <span className="review-stat-lbl">Conflicts</span>
                  </div>
                  <div className="review-stat">
                    <span className="review-stat-val">{slots.length}</span>
                    <span className="review-stat-lbl">Slots</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation footer */}
      <div className="wizard-nav">
        {step > 0 && (
          <button className="btn-back" onClick={goBack}>← Back</button>
        )}
        <div className="wiz-step-info">{step + 1} / {STEP_LABELS.length}</div>
        {step < 4 ? (
          <button className="btn-proceed" disabled={!canGoNext} onClick={goNext}>
            Next →
          </button>
        ) : (
          <button
            className="btn-proceed"
            disabled={slots.length === 0 || eventNames.length === 0}
            onClick={handleFinish}
          >
            Generate Timetable →
          </button>
        )}
      </div>
    </div>
  );
}
