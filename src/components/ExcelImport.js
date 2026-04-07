import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import './ExcelImport.css';

/**
 * Parses an Excel/CSV file and returns { participants, errors }.
 *
 * Expected format (any sheet):
 *   Column A: Participant name
 *   Column B: Event name
 * Row 1 is treated as a header and skipped.
 *
 * Returns an array of { name: string, activities: string[] }
 * merged so each participant appears once with all their events listed.
 */
function parseWorkbook(wb, knownEvents) {
  const sheetName = wb.SheetNames[0];
  const ws = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  if (rows.length < 2) return { participants: [], errors: ['Sheet appears to be empty or has only a header row.'] };

  const errors = [];
  const map = new Map(); // participant name → Set<event name>

  rows.slice(1).forEach((row, i) => {
    const lineNum = i + 2; // 1-based, skipping header
    const rawName = String(row[0] || '').trim();
    const rawEvent = String(row[1] || '').trim();

    if (!rawName && !rawEvent) return; // blank row
    if (!rawName) { errors.push(`Row ${lineNum}: missing participant name`); return; }
    if (!rawEvent) { errors.push(`Row ${lineNum}: missing event name for "${rawName}"`); return; }

    // Warn (but still import) if event doesn't match a known event
    if (knownEvents.length > 0) {
      const match = knownEvents.find(e => e.toLowerCase() === rawEvent.toLowerCase());
      if (!match) {
        errors.push(`Row ${lineNum}: event "${rawEvent}" not found in the event list — skipped`);
        return;
      }
      // Use canonical casing
      if (!map.has(rawName)) map.set(rawName, new Set());
      map.get(rawName).add(match);
    } else {
      if (!map.has(rawName)) map.set(rawName, new Set());
      map.get(rawName).add(rawEvent);
    }
  });

  const participants = [...map.entries()].map(([name, evts]) => ({
    name,
    activities: [...evts],
  }));

  return { participants, errors };
}

/**
 * Generates a template .xlsx with a header row + sample rows for each event.
 */
function downloadTemplate(events) {
  const rows = [['Participant', 'Event']];
  if (events.length > 0) {
    rows.push(['Alice', events[0]]);
    if (events.length > 1) rows.push(['Alice', events[1]]);
    rows.push(['Bob', events[0]]);
  } else {
    rows.push(['Alice', 'Event A']);
    rows.push(['Alice', 'Event B']);
    rows.push(['Bob', 'Event A']);
  }
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Participants');
  XLSX.writeFile(wb, 'participants-template.xlsx');
}

/**
 * Props:
 *   events       – string[] of known event names (used for validation)
 *   onImport     – called with { participants: [{name, activities}], merged: boolean }
 *                  merged = true means caller should merge rather than replace
 *   label        – optional button label override
 */
export default function ExcelImport({ events = [], onImport, label = 'Import from Excel' }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState(null); // null | { errors, count, mode }
  const [mergeMode, setMergeMode] = useState(true);

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = ''; // reset so same file can be re-selected

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const { participants, errors } = parseWorkbook(wb, events);
        setStatus({ errors, count: participants.length, file: file.name });
        if (participants.length > 0) {
          onImport({ participants, merged: mergeMode });
        }
      } catch (err) {
        setStatus({ errors: [`Failed to read file: ${err.message}`], count: 0, file: file.name });
      }
    };
    reader.readAsArrayBuffer(file);
  }

  return (
    <div className="excel-import">
      <div className="excel-import-row">
        <div className="excel-import-options">
          <label className="excel-merge-label">
            <input
              type="radio"
              checked={mergeMode}
              onChange={() => setMergeMode(true)}
            />
            Merge with existing participants
          </label>
          <label className="excel-merge-label">
            <input
              type="radio"
              checked={!mergeMode}
              onChange={() => setMergeMode(false)}
            />
            Replace all participants
          </label>
        </div>
        <div className="excel-import-btns">
          <button
            className="btn-excel-template"
            onClick={() => downloadTemplate(events)}
            title="Download a sample .xlsx template"
          >
            ↓ Template
          </button>
          <button
            className="btn-excel-import"
            onClick={() => inputRef.current?.click()}
          >
            📂 {label}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            style={{ display: 'none' }}
            onChange={handleFile}
          />
        </div>
      </div>

      {status && (
        <div className={`excel-status ${status.errors.length > 0 && status.count === 0 ? 'excel-status-error' : status.errors.length > 0 ? 'excel-status-warn' : 'excel-status-ok'}`}>
          <div className="excel-status-file">"{status.file}"</div>
          {status.count > 0 && (
            <div className="excel-status-msg">
              {status.count} participant{status.count !== 1 ? 's' : ''} imported successfully
              {mergeMode ? ' (merged)' : ' (replaced)'}
            </div>
          )}
          {status.errors.length > 0 && (
            <ul className="excel-status-errors">
              {status.errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )}
          <button className="excel-status-dismiss" onClick={() => setStatus(null)}>✕</button>
        </div>
      )}

      <p className="excel-format-hint">
        Excel format: two columns — <strong>Participant</strong> (col A) · <strong>Event</strong> (col B) · header in row 1
      </p>
    </div>
  );
}
