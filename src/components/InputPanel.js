import React, { useState } from 'react';
import './InputPanel.css';
import ExcelImport from './ExcelImport';

// Preset use-cases so the tool works for any scheduling need
const USE_CASES = [
  {
    id: 'exam',
    label: 'Exam Scheduling',
    icon: '🎓',
    activityLabel: 'Exam',
    participantLabel: 'Student',
    slotLabel: 'Time Slot',
    sampleActivities: ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'English'],
    sampleParticipants: [
      { name: 'Alice', activities: ['Mathematics', 'Physics', 'Computer Science'] },
      { name: 'Bob', activities: ['Physics', 'Chemistry', 'Biology'] },
      { name: 'Carol', activities: ['Mathematics', 'Chemistry', 'English'] },
      { name: 'Dave', activities: ['Biology', 'Computer Science', 'English'] },
      { name: 'Eve', activities: ['Mathematics', 'Biology'] },
    ],
    sampleSlots: ['Mon 9AM', 'Mon 11AM', 'Tue 9AM', 'Tue 11AM', 'Wed 9AM', 'Wed 11AM'],
  },
  {
    id: 'meeting',
    label: 'Meeting Scheduling',
    icon: '📅',
    activityLabel: 'Meeting',
    participantLabel: 'Attendee',
    slotLabel: 'Time Slot',
    sampleActivities: ['Standup', 'Sprint Planning', 'Design Review', 'Budget Review', 'HR Sync', 'Client Call'],
    sampleParticipants: [
      { name: 'Alice', activities: ['Standup', 'Sprint Planning', 'Design Review'] },
      { name: 'Bob', activities: ['Standup', 'Budget Review', 'Client Call'] },
      { name: 'Carol', activities: ['Design Review', 'HR Sync', 'Sprint Planning'] },
    ],
    sampleSlots: ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM'],
  },
  {
    id: 'task',
    label: 'Daily Task Planner',
    icon: '✅',
    activityLabel: 'Task',
    participantLabel: 'Resource',
    slotLabel: 'Time Block',
    sampleActivities: ['Emails', 'Deep Work', 'Exercise', 'Lunch', 'Team Sync', 'Learning'],
    sampleParticipants: [
      { name: 'You', activities: ['Emails', 'Deep Work', 'Team Sync', 'Learning'] },
      { name: 'Laptop', activities: ['Emails', 'Deep Work', 'Team Sync', 'Learning'] },
      { name: 'Meeting Room', activities: ['Team Sync'] },
    ],
    sampleSlots: ['6–7 AM', '7–8 AM', '8–9 AM', '9–10 AM', '10–11 AM', '11–12 PM'],
  },
  {
    id: 'class',
    label: 'Class Timetable',
    icon: '🏫',
    activityLabel: 'Subject',
    participantLabel: 'Teacher',
    slotLabel: 'Period',
    sampleActivities: ['Algebra', 'History', 'Art', 'PE', 'Science', 'Literature'],
    sampleParticipants: [
      { name: 'Mr. Smith', activities: ['Algebra', 'Science'] },
      { name: 'Ms. Jones', activities: ['History', 'Literature'] },
      { name: 'Mr. Brown', activities: ['Art', 'PE'] },
    ],
    sampleSlots: ['Period 1', 'Period 2', 'Period 3', 'Period 4', 'Period 5'],
  },
  {
    id: 'event',
    label: 'Event / Conference',
    icon: '🎤',
    activityLabel: 'Session',
    participantLabel: 'Speaker',
    slotLabel: 'Time Slot',
    sampleActivities: ['Keynote', 'Workshop A', 'Workshop B', 'Panel Discussion', 'Networking', 'Demo'],
    sampleParticipants: [
      { name: 'Dr. Lee', activities: ['Keynote', 'Panel Discussion'] },
      { name: 'Prof. Patel', activities: ['Workshop A', 'Panel Discussion'] },
      { name: 'Ms. Kim', activities: ['Workshop B', 'Demo'] },
    ],
    sampleSlots: ['9:00 AM', '10:30 AM', '12:00 PM', '2:00 PM', '3:30 PM'],
  },
];

export default function InputPanel({ data, setData, onNext }) {
  const [newActivity, setNewActivity] = useState('');
  const [newSlot, setNewSlot] = useState('');
  const [newParticipantName, setNewParticipantName] = useState('');
  const [participantActivities, setParticipantActivities] = useState([]);
  const [editingParticipant, setEditingParticipant] = useState(null);

  const useCase = USE_CASES.find((u) => u.id === data.useCaseId) || USE_CASES[0];

  function loadSample() {
    setData({
      ...data,
      activities: [...useCase.sampleActivities],
      participants: useCase.sampleParticipants.map((p, i) => ({ id: i + 1, ...p })),
      slots: [...useCase.sampleSlots],
    });
  }

  function switchUseCase(id) {
    setData({ useCaseId: id, activities: [], participants: [], slots: [] });
  }

  // ── Activity management ─────────────────────────────────────────────────
  function addActivity() {
    const name = newActivity.trim();
    if (!name || data.activities.includes(name)) return;
    setData({ ...data, activities: [...data.activities, name] });
    setNewActivity('');
  }

  function removeActivity(name) {
    setData({
      ...data,
      activities: data.activities.filter((a) => a !== name),
      participants: data.participants.map((p) => ({
        ...p,
        activities: p.activities.filter((a) => a !== name),
      })),
    });
  }

  // ── Slot management ─────────────────────────────────────────────────────
  function addSlot() {
    const s = newSlot.trim();
    if (!s || data.slots.includes(s)) return;
    setData({ ...data, slots: [...data.slots, s] });
    setNewSlot('');
  }

  function removeSlot(s) {
    setData({ ...data, slots: data.slots.filter((x) => x !== s) });
  }

  // ── Participant management ───────────────────────────────────────────────
  function toggleParticipantActivity(act) {
    setParticipantActivities((prev) =>
      prev.includes(act) ? prev.filter((a) => a !== act) : [...prev, act]
    );
  }

  function addParticipant() {
    const name = newParticipantName.trim();
    if (!name || participantActivities.length === 0) return;
    if (editingParticipant !== null) {
      setData({
        ...data,
        participants: data.participants.map((p) =>
          p.id === editingParticipant ? { ...p, name, activities: [...participantActivities] } : p
        ),
      });
      setEditingParticipant(null);
    } else {
      const id = Date.now();
      setData({
        ...data,
        participants: [...data.participants, { id, name, activities: [...participantActivities] }],
      });
    }
    setNewParticipantName('');
    setParticipantActivities([]);
  }

  function editParticipant(p) {
    setEditingParticipant(p.id);
    setNewParticipantName(p.name);
    setParticipantActivities([...p.activities]);
  }

  function removeParticipant(id) {
    setData({ ...data, participants: data.participants.filter((p) => p.id !== id) });
  }

  function handleExcelImport({ participants: imported, merged }) {
    if (merged) {
      // Merge: update existing participants or append new ones
      const existing = [...data.participants];
      imported.forEach((imp) => {
        const idx = existing.findIndex((p) => p.name.toLowerCase() === imp.name.toLowerCase());
        if (idx >= 0) {
          // Merge activities
          const combined = [...new Set([...existing[idx].activities, ...imp.activities])];
          existing[idx] = { ...existing[idx], activities: combined };
        } else {
          existing.push({ id: Date.now() + Math.random(), name: imp.name, activities: imp.activities });
        }
      });
      setData({ ...data, participants: existing });
    } else {
      // Replace
      setData({
        ...data,
        participants: imported.map((imp, i) => ({
          id: Date.now() + i,
          name: imp.name,
          activities: imp.activities,
        })),
      });
    }
  }

  const canProceed =
    data.activities.length >= 2 &&
    data.participants.length >= 1 &&
    data.slots.length >= 1;

  return (
    <div className="input-panel">
      {/* Use case selector */}
      <section className="card">
        <h2 className="card-title">Select Scheduling Type</h2>
        <div className="usecase-grid">
          {USE_CASES.map((uc) => (
            <button
              key={uc.id}
              className={`usecase-btn ${data.useCaseId === uc.id ? 'active' : ''}`}
              onClick={() => switchUseCase(uc.id)}
            >
              <span className="usecase-icon">{uc.icon}</span>
              <span>{uc.label}</span>
            </button>
          ))}
        </div>
        <button className="btn-secondary mt-1" onClick={loadSample}>
          ✨ Load Sample Data for "{useCase.label}"
        </button>
      </section>

      <div className="input-grid">
        {/* Activities */}
        <section className="card">
          <h2 className="card-title">{useCase.icon} {useCase.activityLabel}s</h2>
          <p className="card-hint">Add all {useCase.activityLabel.toLowerCase()}s to be scheduled.</p>
          <div className="input-row">
            <input
              className="text-input"
              placeholder={`New ${useCase.activityLabel} name`}
              value={newActivity}
              onChange={(e) => setNewActivity(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addActivity()}
            />
            <button className="btn-primary" onClick={addActivity}>Add</button>
          </div>
          <div className="tag-list">
            {data.activities.map((a) => (
              <span key={a} className="tag tag-activity">
                {a}
                <button className="tag-remove" onClick={() => removeActivity(a)}>×</button>
              </span>
            ))}
            {data.activities.length === 0 && (
              <span className="empty-hint">No {useCase.activityLabel.toLowerCase()}s added yet</span>
            )}
          </div>
        </section>

        {/* Slots */}
        <section className="card">
          <h2 className="card-title">🕐 {useCase.slotLabel}s</h2>
          <p className="card-hint">Define available time blocks.</p>
          <div className="input-row">
            <input
              className="text-input"
              placeholder={`New ${useCase.slotLabel}`}
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addSlot()}
            />
            <button className="btn-primary" onClick={addSlot}>Add</button>
          </div>
          <div className="tag-list">
            {data.slots.map((s) => (
              <span key={s} className="tag tag-slot">
                {s}
                <button className="tag-remove" onClick={() => removeSlot(s)}>×</button>
              </span>
            ))}
            {data.slots.length === 0 && (
              <span className="empty-hint">No slots added yet</span>
            )}
          </div>
        </section>
      </div>

      {/* Participants */}
      <section className="card">
        <h2 className="card-title">👥 {useCase.participantLabel}s &amp; Enrollments</h2>
        <p className="card-hint">
          Each {useCase.participantLabel.toLowerCase()} enrolled in multiple{' '}
          {useCase.activityLabel.toLowerCase()}s creates a conflict — those activities cannot share a slot.
        </p>

        <ExcelImport
          events={data.activities}
          onImport={handleExcelImport}
          label={`Import ${useCase.participantLabel}s from Excel`}
        />

        <div className="participant-form">
          <input
            className="text-input"
            placeholder={`${useCase.participantLabel} name`}
            value={newParticipantName}
            onChange={(e) => setNewParticipantName(e.target.value)}
          />
          <div className="activity-checkboxes">
            {data.activities.length === 0 ? (
              <span className="empty-hint">Add {useCase.activityLabel.toLowerCase()}s first</span>
            ) : (
              data.activities.map((a) => (
                <label key={a} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={participantActivities.includes(a)}
                    onChange={() => toggleParticipantActivity(a)}
                  />
                  {a}
                </label>
              ))
            )}
          </div>
          <button
            className="btn-primary"
            onClick={addParticipant}
            disabled={!newParticipantName.trim() || participantActivities.length === 0}
          >
            {editingParticipant !== null ? 'Update' : `Add ${useCase.participantLabel}`}
          </button>
          {editingParticipant !== null && (
            <button
              className="btn-secondary"
              onClick={() => { setEditingParticipant(null); setNewParticipantName(''); setParticipantActivities([]); }}
            >
              Cancel
            </button>
          )}
        </div>

        <div className="participant-table-wrap">
          {data.participants.length === 0 ? (
            <p className="empty-hint">No {useCase.participantLabel.toLowerCase()}s added yet</p>
          ) : (
            <table className="participant-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{useCase.participantLabel}</th>
                  <th>{useCase.activityLabel}s</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.participants.map((p, i) => (
                  <tr key={p.id}>
                    <td>{i + 1}</td>
                    <td>{p.name}</td>
                    <td>
                      <div className="tag-list inline">
                        {p.activities.map((a) => (
                          <span key={a} className="tag tag-mini">{a}</span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <button className="btn-icon" onClick={() => editParticipant(p)}>✏️</button>
                      <button className="btn-icon" onClick={() => removeParticipant(p.id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <div className="proceed-row">
        {!canProceed && (
          <p className="warning-text">
            ⚠️ Add at least 2 {useCase.activityLabel.toLowerCase()}s, 1 {useCase.participantLabel.toLowerCase()}, and 1 slot to continue.
          </p>
        )}
        <button className="btn-proceed" disabled={!canProceed} onClick={onNext}>
          Proceed to Algorithm Selection →
        </button>
      </div>
    </div>
  );
}
