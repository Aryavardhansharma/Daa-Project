import React, { useState, useEffect, useRef } from 'react';
import './TimetableCalendar.css';

const EVENT_COLORS = [
  { bg: '#6366f120', border: '#6366f1', text: '#a5b4fc' },
  { bg: '#10b98120', border: '#10b981', text: '#6ee7b7' },
  { bg: '#f59e0b20', border: '#f59e0b', text: '#fcd34d' },
  { bg: '#ef444420', border: '#ef4444', text: '#fca5a5' },
  { bg: '#8b5cf620', border: '#8b5cf6', text: '#c4b5fd' },
  { bg: '#06b6d420', border: '#06b6d4', text: '#67e8f9' },
  { bg: '#ec489920', border: '#ec4899', text: '#f9a8d4' },
  { bg: '#84cc1620', border: '#84cc16', text: '#bef264' },
  { bg: '#f9731620', border: '#f97316', text: '#fdba74' },
  { bg: '#14b8a620', border: '#14b8a6', text: '#5eead4' },
  { bg: '#a855f720', border: '#a855f7', text: '#d8b4fe' },
  { bg: '#e11d4820', border: '#e11d48', text: '#fda4af' },
];

// Parse wizard-format slot: "Mon Apr 7, 9:00 AM–10:00 AM"
function parseSlot(slotStr) {
  const ci = slotStr.indexOf(',');
  if (ci === -1) return null;
  return { day: slotStr.slice(0, ci).trim(), time: slotStr.slice(ci + 1).trim() };
}

// Convert "9:00 AM" to minutes for sorting
function timeToMins(timeStr) {
  const m = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return 0;
  let h = parseInt(m[1]);
  const min = parseInt(m[2]);
  const period = m[3].toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return h * 60 + min;
}

// Convert "Mon Apr 7" to a Date for sorting
function dayToDate(dayStr) {
  return new Date(dayStr + ' 2000');
}

function EventPopup({ event, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose(); }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Close when clicking the backdrop
  function handleBackdrop(e) {
    if (ref.current && !ref.current.contains(e.target)) onClose();
  }

  const c = EVENT_COLORS[event.colorIdx % EVENT_COLORS.length];

  return (
    <div className="event-popup-backdrop" onMouseDown={handleBackdrop}>
      <div className="event-popup" ref={ref} style={{ borderTopColor: c.border }}>
        <button className="event-popup-close" onClick={onClose}>✕</button>
        <div className="event-popup-title" style={{ color: c.text }}>
          {event.name}
        </div>
        {event.slot && (
          <div className="event-popup-slot">{event.slot}</div>
        )}
        <div className="event-popup-section">
          <span className="event-popup-label">
            {event.participants.length === 0
              ? 'No participants'
              : event.participants.length === 1
              ? '1 Participant'
              : `${event.participants.length} Participants`}
          </span>
          {event.participants.length > 0 && (
            <ul className="event-popup-list">
              {event.participants.map((name) => (
                <li key={name} className="event-popup-person">
                  <span className="event-popup-avatar" style={{ background: c.border + '30', color: c.text }}>
                    {name[0].toUpperCase()}
                  </span>
                  {name}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function EventChip({ actIdx, activities, colors, participants, slotLabel, onClick }) {
  const c = EVENT_COLORS[colors[actIdx] % EVENT_COLORS.length];
  const pnames = participants
    .filter(p => (p.activities || []).includes(activities[actIdx]))
    .map(p => p.name);

  return (
    <div
      className="cal-event"
      style={{ background: c.bg, borderLeftColor: c.border, cursor: 'pointer' }}
      onClick={() => onClick({ name: activities[actIdx], colorIdx: colors[actIdx], slot: slotLabel, participants: pnames })}
      title="Click to see participants"
    >
      <span className="cal-event-name" style={{ color: c.text }}>
        {activities[actIdx]}
      </span>
      {pnames.length > 0 && (
        <span className="cal-event-people">{pnames.join(', ')}</span>
      )}
    </div>
  );
}

export default function TimetableCalendar({ activities, slots, participants, colors }) {
  const [popup, setPopup] = useState(null);

  if (!colors || !activities.length) return null;

  // Build slot-index → activities map
  const slotToActs = {};
  colors.forEach((slotIdx, actIdx) => {
    if (!slotToActs[slotIdx]) slotToActs[slotIdx] = [];
    slotToActs[slotIdx].push(actIdx);
  });

  // Detect format
  const isDateFormat = slots.length > 0 && slots[0].includes(',') &&
    (slots[0].includes('AM') || slots[0].includes('PM'));

  // ── DATE-BASED GRID (wizard output) ─────────────────────────────────────
  if (isDateFormat) {
    const parsed = slots.map((s, idx) => ({ ...parseSlot(s), idx })).filter(p => p.day);

    const dayMap = new Map();
    parsed.forEach(p => { if (!dayMap.has(p.day)) dayMap.set(p.day, dayToDate(p.day)); });
    const days = [...dayMap.keys()].sort((a, b) => dayMap.get(a) - dayMap.get(b));

    const timeSet = new Set(parsed.map(p => p.time));
    const times = [...timeSet].sort((a, b) => {
      const startA = a.split('–')[0].trim();
      const startB = b.split('–')[0].trim();
      return timeToMins(startA) - timeToMins(startB);
    });

    const cellKey = (day, time) => `${day}|${time}`;
    const cellToSlot = {};
    parsed.forEach(p => { cellToSlot[cellKey(p.day, p.time)] = p.idx; });

    return (
      <>
        <div className="cal-outer">
          <div className="cal-scroll">
            <table className="cal-table">
              <thead>
                <tr>
                  <th className="cal-th-time">Time</th>
                  {days.map(day => (
                    <th key={day} className="cal-th-day">
                      <span className="cal-day-name">{day.split(' ')[0]}</span>
                      <span className="cal-day-date">{day.split(' ').slice(1).join(' ')}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {times.map((time, rowIdx) => (
                  <tr key={time} className={rowIdx % 2 === 0 ? 'cal-row-even' : ''}>
                    <td className="cal-td-time">
                      <span className="cal-time-label">{time.split('–')[0].trim()}</span>
                      <span className="cal-time-end">–{time.split('–')[1]?.trim()}</span>
                    </td>
                    {days.map(day => {
                      const slotIdx = cellToSlot[cellKey(day, time)];
                      const actIndices = slotIdx !== undefined ? (slotToActs[slotIdx] || []) : [];
                      return (
                        <td key={day} className={`cal-td-cell ${actIndices.length > 0 ? 'has-event' : ''}`}>
                          {actIndices.map(actIdx => (
                            <EventChip
                              key={actIdx}
                              actIdx={actIdx}
                              activities={activities}
                              colors={colors}
                              participants={participants}
                              slotLabel={`${day}, ${time}`}
                              onClick={setPopup}
                            />
                          ))}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {popup && <EventPopup event={popup} onClose={() => setPopup(null)} />}
      </>
    );
  }

  // ── GENERIC GRID (manual slot names) ────────────────────────────────────
  const usedSlotIndices = [...new Set(colors)].sort((a, b) => a - b);

  return (
    <>
      <div className="cal-outer">
        <div className="cal-scroll">
          <table className="cal-table">
            <thead>
              <tr>
                {usedSlotIndices.map(si => (
                  <th key={si} className="cal-th-day">
                    <span className="cal-day-name">{slots[si] || `Slot ${si + 1}`}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {usedSlotIndices.map(si => {
                  const actIndices = slotToActs[si] || [];
                  return (
                    <td key={si} className="cal-td-cell has-event" style={{ verticalAlign: 'top', padding: '0.5rem' }}>
                      {actIndices.map(actIdx => (
                        <EventChip
                          key={actIdx}
                          actIdx={actIdx}
                          activities={activities}
                          colors={colors}
                          participants={participants}
                          slotLabel={slots[si] || `Slot ${si + 1}`}
                          onClick={setPopup}
                        />
                      ))}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      {popup && <EventPopup event={popup} onClose={() => setPopup(null)} />}
    </>
  );
}
