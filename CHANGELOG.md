# DAA Project — Changelog

> Format: `YYYY-MM-DD HH:MM` (24-hour, local time). Every entry is timestamped at the moment the change was made.

---

## 2026-04-06 08:28 — Bug Fix: Events bunching at 9:00 AM only

- **Problem:** After previous fix, events spread across days but all landed at 9:00 AM
- **Root cause:** Time-first ordering still places colors 0,1,2,3 in the same time row (Mon 9AM, Tue 9AM, Wed 9AM, Thu 9AM)
- **Fix:** Replaced with **diagonal ordering** — slot i maps to `(day[i % D], time[i % T])` walking main diagonal first, then adjacent diagonals
- **Result:** Colors 0,1,2,3 now map to Mon 9AM → Tue 10AM → Wed 11AM → Thu 12PM (different day AND time for each)
- File: `src/components/TimetableWizard.js` — `generateTimeSlots()`

---

## 2026-04-06 08:22 — Bug Fix: Events stacking on first day only

- **Problem:** All events were being placed on Monday regardless of date range
- **Root cause:** `generateTimeSlots` in `TimetableWizard.js` iterated day-first (Mon 9AM, Mon 10AM... Tue 9AM...), so DSatur colors 0,1,2,3 mapped to the first 4 slots — all Monday
- **Fix:** Flipped to time-first iteration (Mon 9AM, Tue 9AM, Wed 9AM... Mon 10AM, Tue 10AM...) so colors spread evenly across days
- File: `src/components/TimetableWizard.js` — `generateTimeSlots()`

---

## 2026-04-06 07:19 — Changelog setup & improvement brainstorm

- Created `CHANGELOG.md` in project root
- Documented all previous changes retroactively (see entries below)
- Discussed 12 potential functional improvements (CSV import, participant availability, break enforcement, per-person view, iCal export, etc.)

---

## 2026-04-06 ~06:00 — Visual Overhaul

- Imported Inter + JetBrains Mono fonts from Google Fonts
- Deep navy background (`#060B18`) with ambient purple blur blobs in corners
- Glassmorphism cards (`backdrop-filter: blur`, semi-transparent borders, inner highlight)
- Gradient + glow buttons with lift animation on hover
- Custom scrollbar styled to match indigo accent
- Print CSS: timetable renders cleanly on paper
- Updated `index.css`, `App.css`, `Header.css`, `InputPanel.css`, `ResultsPanel.css`, `AlgorithmPanel.css`, `TimetableWizard.css`, `TimetableCalendar.css`

---

## 2026-04-06 ~05:30 — Calendar Grid View

- Added `TimetableCalendar.js` — replaces old slot-card timetable view in ResultsPanel
- Rows = time slots, Columns = days (both headers sticky while scrolling)
- Wizard-format slots ("Mon Apr 7, 9:00 AM–10:00 AM") parsed into proper grid
- Event chips show name + participants, animate on hover
- Falls back to slot-column layout for manually entered slot names

---

## 2026-04-06 ~05:00 — Bug Fix: buildConflictGraph crash

- `buildConflictGraph` crashed reading `student.exams` when participants store data under `.activities`
- Fixed: `student.activities || student.exams || []`
- File: `src/algorithms/graphBuilder.js`

---

## 2026-04-06 ~04:30 — Timetable Wizard + Auto-Run

- Added 5-step wizard (`TimetableWizard.js`): Setup → Events → Participants → Time Range → Review
- Auto-generates time slots from date range + daily start/end time + slot duration
- Participant-event assignment matrix with All/None quick-select per row
- On wizard finish, DSatur runs automatically and jumps directly to results (no algorithm selection screen)
- Files: `TimetableWizard.js`, `TimetableWizard.css`, `App.js`

---

## 2026-04-05 — Initial Setup

- React app scaffolded with graph-coloring scheduler
- Input panel: manual entry for activities, participants, time slots
- Algorithm panel: DSatur, Greedy, Backtracking, Branch & Bound
- Results panel: timetable view, conflict graph, algorithm comparison, step-by-step trace
