const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  PageBreak, spacing
} = require('docx');
const fs = require('fs');

const doc = new Document({
  sections: [{
    properties: {},
    children: [

      // Title
      new Paragraph({
        children: [new TextRun({ text: 'DAA Project Report', bold: true, size: 56, color: '1a3a6b' })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      }),
      new Paragraph({
        children: [new TextRun({ text: 'Examination Timetable Scheduler using Graph Coloring', size: 32, color: '444444', italics: true })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: 'Author: Aaryavardhansharma  |  Date: April 7, 2026', size: 22, color: '888888' })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 600 }
      }),

      // 1. Project Overview
      new Paragraph({ text: '1. Project Overview', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({
        children: [new TextRun({
          text: 'The DAA (Design and Analysis of Algorithms) Project is a React-based web application that solves the Examination Timetable Scheduling Problem by modeling it as a Graph Coloring Problem. The application allows users to define exams (activities), students (participants), and available time slots, then automatically assigns each exam to a slot such that no two exams taken by the same student are scheduled at the same time.',
          size: 22
        })],
        spacing: { after: 200 }
      }),
      new Paragraph({
        children: [new TextRun({
          text: 'The application is deployed to GitHub Pages at: https://Aaryavardhansharma.github.io/daa-project',
          size: 22, italics: true
        })],
        spacing: { after: 400 }
      }),

      // 2. Technology Stack
      new Paragraph({ text: '2. Technology Stack', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({ children: [new TextRun({ text: 'Frontend Framework: ', bold: true, size: 22 }), new TextRun({ text: 'React 19 (Create React App)', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Language: ', bold: true, size: 22 }), new TextRun({ text: 'JavaScript (ES6+)', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Styling: ', bold: true, size: 22 }), new TextRun({ text: 'CSS Modules with Glassmorphism design (backdrop-filter, custom scrollbar, gradient buttons)', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Data Import: ', bold: true, size: 22 }), new TextRun({ text: 'xlsx library for Excel file import', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Deployment: ', bold: true, size: 22 }), new TextRun({ text: 'GitHub Pages via gh-pages npm package', size: 22 })], spacing: { after: 400 } }),

      // 3. Problem Statement
      new Paragraph({ text: '3. Problem Statement', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({
        children: [new TextRun({
          text: 'Given a set of exams and a set of students each enrolled in multiple exams, schedule all exams into time slots such that:',
          size: 22
        })],
        spacing: { after: 150 }
      }),
      new Paragraph({ children: [new TextRun({ text: '• No student has two exams at the same time (hard constraint)', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: '• The total number of time slots used is minimized (optimization goal)', size: 22 })], spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({
          text: 'This maps directly to graph coloring: each exam is a node, each shared-student pair creates an edge, and colors represent time slots. The minimum number of colors required equals the chromatic number of the conflict graph.',
          size: 22
        })],
        spacing: { after: 400 }
      }),

      // 4. Algorithms
      new Paragraph({ text: '4. Algorithms Implemented', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),

      new Paragraph({ text: '4.1 Graph Builder', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({ text: 'File: ', bold: true, size: 22 }), new TextRun({ text: 'src/algorithms/graphBuilder.js', size: 22, font: 'Courier New' })],
        spacing: { after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: 'Constructs an n×n adjacency matrix from student enrollment data. An edge (i, j) is added when at least one student is enrolled in both exam i and exam j. Also provides:', size: 22 })],
        spacing: { after: 100 }
      }),
      new Paragraph({ children: [new TextRun({ text: '• countEdges(adj) — counts conflict edges in O(n²)', size: 22 })], spacing: { after: 80 } }),
      new Paragraph({ children: [new TextRun({ text: '• greedyCliqueLowerBound(adj) — finds a lower bound on the chromatic number via greedy clique detection', size: 22 })], spacing: { after: 300 } }),

      new Paragraph({ text: '4.2 Greedy Graph Coloring', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({ text: 'File: ', bold: true, size: 22 }), new TextRun({ text: 'src/algorithms/graphColoring.js', size: 22, font: 'Courier New' })],
        spacing: { after: 100 }
      }),
      new Paragraph({ children: [new TextRun({ text: 'Time Complexity: ', bold: true, size: 22 }), new TextRun({ text: 'O(n²)', size: 22, font: 'Courier New' })], spacing: { after: 100 } }),
      new Paragraph({
        children: [new TextRun({ text: 'The simplest coloring heuristic. Iterates vertices in fixed order (0 to n-1), assigning each the smallest color not used by any already-colored neighbor. Fast but not always optimal — the result quality depends heavily on vertex ordering.', size: 22 })],
        spacing: { after: 300 }
      }),

      new Paragraph({ text: '4.3 DSatur (Primary Algorithm)', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({ text: 'File: ', bold: true, size: 22 }), new TextRun({ text: 'src/algorithms/graphColoring.js', size: 22, font: 'Courier New' })],
        spacing: { after: 100 }
      }),
      new Paragraph({ children: [new TextRun({ text: 'Time Complexity: ', bold: true, size: 22 }), new TextRun({ text: 'O(n²)', size: 22, font: 'Courier New' })], spacing: { after: 100 } }),
      new Paragraph({
        children: [new TextRun({ text: 'DSatur (Degree of SATURation) by Brélaz (1979) is the primary algorithm used. At each step, it selects the uncolored vertex with the highest saturation (number of distinct colors already used in its neighborhood), breaking ties by largest degree. This heuristic typically produces results close to the chromatic number and significantly outperforms simple greedy. The app auto-runs DSatur immediately when the wizard completes.', size: 22 })],
        spacing: { after: 300 }
      }),

      new Paragraph({ text: '4.4 Backtracking with Forward Checking', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({ text: 'File: ', bold: true, size: 22 }), new TextRun({ text: 'src/algorithms/backtracking.js', size: 22, font: 'Courier New' })],
        spacing: { after: 100 }
      }),
      new Paragraph({ children: [new TextRun({ text: 'Time Complexity: ', bold: true, size: 22 }), new TextRun({ text: 'O(k^n) worst case, pruned in practice. Time limit: 3 seconds.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({
        children: [new TextRun({ text: 'A complete search algorithm that guarantees finding a valid coloring if one exists within k colors. After assigning a color to a vertex, Forward Checking prunes domains of uncolored neighbors by removing the just-assigned color. If any neighbor\'s domain becomes empty, it backtracks immediately. Includes findMinColoring() which iterates from k=1 upward to find the chromatic number.', size: 22 })],
        spacing: { after: 300 }
      }),

      new Paragraph({ text: '4.5 Branch and Bound', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({ text: 'File: ', bold: true, size: 22 }), new TextRun({ text: 'src/algorithms/branchAndBound.js', size: 22, font: 'Courier New' })],
        spacing: { after: 100 }
      }),
      new Paragraph({ children: [new TextRun({ text: 'Time Complexity: ', bold: true, size: 22 }), new TextRun({ text: 'Exponential worst case, effectively fast for ≤~20 nodes. Time limit: 4 seconds.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({
        children: [new TextRun({ text: 'Finds the OPTIMAL (minimum) coloring. Initializes with DSatur result as upper bound, then recursively assigns colors while pruning any branch where the number of colors used already equals or exceeds the best known solution. This guarantees optimality while being far more efficient than naive exhaustive search.', size: 22 })],
        spacing: { after: 300 }
      }),

      new Paragraph({ text: '4.6 AC-3 Constraint Propagation', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({
        children: [new TextRun({ text: 'File: ', bold: true, size: 22 }), new TextRun({ text: 'src/algorithms/branchAndBound.js — ac3Propagation()', size: 22, font: 'Courier New' })],
        spacing: { after: 100 }
      }),
      new Paragraph({
        children: [new TextRun({ text: 'Implements Arc Consistency-3 (AC-3) from Constraint Satisfaction theory. Pre-processes the constraint graph by reducing variable domains before search. When a variable\'s domain shrinks to a singleton {c}, value c is propagated and removed from all conflicting neighbors. This runs automatically alongside DSatur and the results are displayed in the algorithm panel.', size: 22 })],
        spacing: { after: 400 }
      }),

      // 5. Application Architecture
      new Paragraph({ text: '5. Application Architecture', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({ text: '5.1 Component Structure', heading: HeadingLevel.HEADING_2, spacing: { after: 150 } }),
      new Paragraph({ children: [new TextRun({ text: 'App.js', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Root component. Manages global state (data, result, activeTab), draft persistence via localStorage, and orchestrates tab navigation.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'LoadingScreen', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Animated splash screen shown on first load.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Header', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Navigation bar with tabs: Home, Wizard, Input, Run, Results, About.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'HomePage', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Landing page with "Start Wizard" and "Manual Input" entry points.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'TimetableWizard', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — 5-step guided wizard: Setup → Events → Participants → Time Range → Review. Auto-generates time slots from date/time range + duration.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'InputPanel', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Manual entry of activities, participants, and time slots. Supports Excel import via xlsx library.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'AlgorithmPanel', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Algorithm selection and execution UI. Shows AC-3 propagation info.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'ResultsPanel', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Displays results including the timetable calendar view, conflict graph visualization, algorithm comparison, and step-by-step execution trace.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'TimetableCalendar', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Calendar grid view. Rows = time slots, Columns = days, with sticky headers. Event chips show name and participants.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'ConflictGraph', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — SVG-based visualization of the conflict graph with colored nodes.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'ExcelImport', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Handles .xlsx file drag/drop and parsing.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'AboutPanel', bold: true, size: 22, font: 'Courier New' }), new TextRun({ text: ' — Project information and algorithm explanations.', size: 22 })], spacing: { after: 400 } }),

      // 6. User Flow
      new Paragraph({ text: '6. User Flow', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({ children: [new TextRun({ text: 'Wizard Path: ', bold: true, size: 22 }), new TextRun({ text: 'Home → Wizard (5 steps) → Auto-run DSatur → Results', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Manual Path: ', bold: true, size: 22 }), new TextRun({ text: 'Home → Input Panel (manual/Excel import) → Algorithm Panel (select & run) → Results', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'Draft Persistence: ', bold: true, size: 22 }), new TextRun({ text: 'Input data is automatically saved to localStorage and restored on page reload.', size: 22 })], spacing: { after: 400 } }),

      // 7. Key Design Decisions
      new Paragraph({ text: '7. Key Design Decisions', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({ children: [new TextRun({ text: 'DSatur as primary algorithm: ', bold: true, size: 22 }), new TextRun({ text: 'Runs automatically on wizard completion because it is fast (O(n²)) and produces near-optimal results for typical exam scheduling inputs.', size: 22 })], spacing: { after: 150 } }),
      new Paragraph({ children: [new TextRun({ text: 'Diagonal slot ordering: ', bold: true, size: 22 }), new TextRun({ text: 'Time slots are generated in diagonal order (Mon 9AM → Tue 10AM → Wed 11AM...) so consecutive DSatur color assignments spread across both days and times, avoiding clustering.', size: 22 })], spacing: { after: 150 } }),
      new Paragraph({ children: [new TextRun({ text: 'Time limits on exhaustive algorithms: ', bold: true, size: 22 }), new TextRun({ text: 'Backtracking has a 3-second limit and Branch & Bound has a 4-second limit to keep the UI responsive for large inputs.', size: 22 })], spacing: { after: 150 } }),
      new Paragraph({ children: [new TextRun({ text: 'Adjacency matrix representation: ', bold: true, size: 22 }), new TextRun({ text: 'Used throughout for O(1) edge lookup, suitable for the exam-scale graphs this app targets (typically < 50 nodes).', size: 22 })], spacing: { after: 400 }
      }),

      // 8. Changelog Summary
      new Paragraph({ text: '8. Development History', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 5, 2026: ', bold: true, size: 22 }), new TextRun({ text: 'Initial React app scaffolded with manual input panel, four algorithm implementations, and results view.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 6 ~04:30: ', bold: true, size: 22 }), new TextRun({ text: 'Added 5-step TimetableWizard with auto-generated time slots and auto-run on completion.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 6 ~05:00: ', bold: true, size: 22 }), new TextRun({ text: 'Fixed buildConflictGraph crash (activities vs exams field name).', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 6 ~05:30: ', bold: true, size: 22 }), new TextRun({ text: 'Added TimetableCalendar grid view with sticky headers and event chips.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 6 ~06:00: ', bold: true, size: 22 }), new TextRun({ text: 'Full visual overhaul: glassmorphism design, Inter + JetBrains Mono fonts, print CSS.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 6 08:22: ', bold: true, size: 22 }), new TextRun({ text: 'Fixed events stacking on first day by switching slot ordering strategy.', size: 22 })], spacing: { after: 100 } }),
      new Paragraph({ children: [new TextRun({ text: 'April 6 08:28: ', bold: true, size: 22 }), new TextRun({ text: 'Replaced day-first/time-first with diagonal ordering to spread events across both days and time slots.', size: 22 })], spacing: { after: 400 } }),

      // 9. Algorithm Comparison
      new Paragraph({ text: '9. Algorithm Comparison', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),

      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [
          new TableRow({
            tableHeader: true,
            children: [
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Algorithm', bold: true, size: 20 })] })], shading: { fill: '1a3a6b', type: ShadingType.CLEAR } }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Complexity', bold: true, size: 20 })] })], shading: { fill: '1a3a6b', type: ShadingType.CLEAR } }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Optimality', bold: true, size: 20 })] })], shading: { fill: '1a3a6b', type: ShadingType.CLEAR } }),
              new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Use Case', bold: true, size: 20 })] })], shading: { fill: '1a3a6b', type: ShadingType.CLEAR } }),
            ]
          }),
          new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Greedy', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'O(n²)', size: 20, font: 'Courier New' })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'No guarantee', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Baseline comparison', size: 20 })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'DSatur', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'O(n²)', size: 20, font: 'Courier New' })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Near-optimal', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Default / primary', size: 20 })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Backtracking + FC', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'O(k^n)', size: 20, font: 'Courier New' })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Feasibility check', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Verify solution exists', size: 20 })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Branch & Bound', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Exponential, pruned', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Optimal', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Small graphs (≤20)', size: 20 })] })] }),
          ]}),
          new TableRow({ children: [
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'AC-3', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'O(ed³)', size: 20, font: 'Courier New' })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Domain reduction', size: 20 })] })] }),
            new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Preprocessing / CSP', size: 20 })] })] }),
          ]}),
        ]
      }),

      new Paragraph({ text: '', spacing: { after: 400 } }),

      // 10. Conclusion
      new Paragraph({ text: '10. Conclusion', heading: HeadingLevel.HEADING_1, spacing: { after: 200 } }),
      new Paragraph({
        children: [new TextRun({
          text: 'This project demonstrates a practical application of several DAA concepts — graph modeling, greedy heuristics, backtracking, branch and bound, and constraint propagation — within a polished, usable React web application. The problem formulation as graph coloring is theoretically sound and the algorithm selection covers the full spectrum from fast heuristics (Greedy, DSatur) to exact methods (Backtracking, Branch & Bound) with a CSP pre-processing layer (AC-3).',
          size: 22
        })],
        spacing: { after: 200 }
      }),
      new Paragraph({
        children: [new TextRun({
          text: 'The wizard-based UI makes the tool accessible to non-technical users, while the algorithm panel and step-by-step trace serve as educational tools for understanding graph coloring algorithms in action.',
          size: 22
        })],
        spacing: { after: 200 }
      }),
    ]
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/home/av/daa-project/DAA_Project_Report.docx', buffer);
  console.log('Report generated: DAA_Project_Report.docx');
});
