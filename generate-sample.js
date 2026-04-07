/**
 * Run with:  node generate-sample.js
 * Output:    sample-participants.xlsx  (in the current directory)
 *
 * The file has 3 sheets:
 *  1. Exam Scheduling  — 15 students × up to 4 exams each
 *  2. Conference       — 10 speakers × up to 3 sessions each
 *  3. Edge Cases       — intentional bad rows to test error handling
 */

const XLSX = require('xlsx');

// ── Sheet 1: Exam Scheduling ─────────────────────────────────────────────────
// Events to add in the app first:
//   Mathematics, Physics, Chemistry, Biology, Computer Science,
//   English, History, Geography, Economics, Art
const examRows = [['Participant', 'Event']];
const students = [
  ['Alice',   ['Mathematics', 'Physics', 'Computer Science', 'English']],
  ['Bob',     ['Physics', 'Chemistry', 'Biology', 'History']],
  ['Carol',   ['Mathematics', 'Chemistry', 'English', 'Economics']],
  ['Dave',    ['Biology', 'Computer Science', 'History', 'Geography']],
  ['Eve',     ['Mathematics', 'Biology', 'Economics', 'Art']],
  ['Frank',   ['Physics', 'Geography', 'Art', 'English']],
  ['Grace',   ['Chemistry', 'Computer Science', 'Economics', 'History']],
  ['Hank',    ['Mathematics', 'Physics', 'Chemistry', 'Biology']],
  ['Ivy',     ['English', 'History', 'Geography', 'Art']],
  ['Jake',    ['Computer Science', 'Economics', 'Art', 'Mathematics']],
  ['Karen',   ['Biology', 'Chemistry', 'English']],
  ['Leo',     ['Physics', 'History', 'Economics']],
  ['Mia',     ['Mathematics', 'Geography', 'Art']],
  ['Nina',    ['Computer Science', 'Chemistry', 'Biology', 'History']],
  ['Oscar',   ['Economics', 'English', 'Geography', 'Physics']],
];
students.forEach(([name, evts]) => evts.forEach(e => examRows.push([name, e])));

// ── Sheet 2: Conference ───────────────────────────────────────────────────────
// Events to add in the app first:
//   Keynote A, Workshop ML, Workshop Web, Panel: AI Ethics,
//   Demo Session, Networking Talk, Research Showcase,
//   Tutorial: Python, Tutorial: Docker, Closing Remarks
const confRows = [['Participant', 'Event']];
const speakers = [
  ['Dr. Smith',   ['Keynote A', 'Panel: AI Ethics', 'Research Showcase']],
  ['Prof. Lee',   ['Workshop ML', 'Tutorial: Python', 'Research Showcase']],
  ['Ms. Patel',   ['Workshop Web', 'Tutorial: Docker', 'Demo Session']],
  ['Mr. Johnson', ['Panel: AI Ethics', 'Networking Talk', 'Closing Remarks']],
  ['Dr. Kim',     ['Workshop ML', 'Panel: AI Ethics', 'Tutorial: Python']],
  ['Ms. Chen',    ['Keynote A', 'Workshop Web', 'Demo Session']],
  ['Prof. Davis', ['Research Showcase', 'Tutorial: Docker', 'Closing Remarks']],
  ['Mr. Wilson',  ['Networking Talk', 'Demo Session', 'Workshop ML']],
  ['Dr. Brown',   ['Tutorial: Python', 'Tutorial: Docker', 'Panel: AI Ethics']],
  ['Ms. Taylor',  ['Keynote A', 'Research Showcase', 'Closing Remarks']],
];
speakers.forEach(([name, evts]) => evts.forEach(e => confRows.push([name, e])));

// ── Sheet 3: Edge Cases ───────────────────────────────────────────────────────
// Use with the Exam Scheduling events loaded.
// Expected behaviour is shown in the comments.
const edgeRows = [['Participant', 'Event']];
edgeRows.push(['Alice',    'Mathematics']);      // valid — normal row
edgeRows.push(['Alice',    'Mathematics']);      // duplicate row — should import once only
edgeRows.push(['Alice',    'Physics']);          // same participant, second event — should merge
edgeRows.push(['Bob',      'Chemistry']);        // valid
edgeRows.push(['Bob',      'Biology']);          // valid
edgeRows.push(['Charlie',  'MATHEMATICS']);      // wrong casing — skipped with warning
edgeRows.push(['Diana',    '']);                 // missing event — skipped with warning
edgeRows.push(['',         'Computer Science']); // missing name  — skipped with warning
edgeRows.push(['Eve',      'Unknown Event XYZ']);// event not in list — skipped with warning
edgeRows.push(['Frank',    'Art']);              // valid
edgeRows.push(['Frank',    'Art']);              // duplicate again — should not double-add
edgeRows.push(['Grace',    'Economics']);        // valid
edgeRows.push(['Grace',    'History']);          // valid

// ── Write workbook ────────────────────────────────────────────────────────────
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(examRows), 'Exam Scheduling');
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(confRows), 'Conference');
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(edgeRows), 'Edge Cases');

XLSX.writeFile(wb, 'sample-participants.xlsx');

console.log('Created: sample-participants.xlsx');
console.log('  Sheet 1 — Exam Scheduling : ' + (examRows.length - 1) + ' rows, ' + students.length + ' students');
console.log('  Sheet 2 — Conference      : ' + (confRows.length - 1) + ' rows, ' + speakers.length + ' speakers');
console.log('  Sheet 3 — Edge Cases      : ' + (edgeRows.length - 1) + ' rows (includes intentional bad rows)');
