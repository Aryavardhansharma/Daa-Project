import React, { useState } from 'react';
import './AboutPanel.css';

const ALGORITHMS = [
  {
    id: 'graph-coloring',
    icon: '🎨',
    name: 'Graph Coloring (DSatur)',
    tag: 'Primary Approach',
    tagColor: '#10b981',
    summary: 'Maps scheduling to graph coloring: each activity is a node, each conflict is an edge. Color nodes so no two adjacent nodes share a color.',
    howItWorks: [
      'Build a conflict graph where activities are nodes',
      'Connect two nodes with an edge if any participant is in BOTH activities',
      'Assign "colors" (time slots) to nodes such that no two connected nodes share a color',
      'DSatur picks the most-constrained uncolored node at each step (highest saturation = most distinct colors among neighbors)',
      'Tie-breaks by degree — nodes with more neighbors are scheduled first',
    ],
    contribution: 'Provides a fast, near-optimal initial schedule. Acts as the upper bound for Branch & Bound.',
    complexity: 'O(n²) time, O(n²) space',
    example: 'Math & Physics share a student → edge. DSatur ensures they land in different slots.',
    color: '#10b981',
  },
  {
    id: 'backtracking',
    icon: '🔄',
    name: 'Backtracking + Forward Checking',
    tag: 'Complete Search',
    tagColor: '#8b5cf6',
    summary: 'Systematically explores all possible slot assignments, abandoning branches the moment a conflict is detected.',
    howItWorks: [
      'Assign slots to activities one by one (activity 0, 1, 2, ...)',
      'For each activity, try slot 0, 1, 2, ... in order',
      'Before assigning, check that no already-scheduled neighbor uses the same slot (constraint check)',
      'Forward Checking: after each assignment, remove that slot from the domains of unscheduled conflicting activities',
      'If any domain becomes empty, backtrack immediately (don\'t explore deeper)',
      'Continue until all activities are assigned or backtrack to the start',
    ],
    contribution: 'Guarantees a valid schedule within the slot budget from DSatur. Forward checking dramatically reduces the search space.',
    complexity: 'O(k^n) worst case, much better with pruning',
    example: 'If Math is in Slot 1 and Math conflicts with Physics, Slot 1 is immediately removed from Physics\'s domain.',
    color: '#8b5cf6',
  },
  {
    id: 'branch-bound',
    icon: '🌲',
    name: 'Branch & Bound',
    tag: 'Optimal',
    tagColor: '#f59e0b',
    summary: 'Finds the absolute minimum number of slots needed (the chromatic number) by exploring and pruning a full solution tree.',
    howItWorks: [
      'Initialize upper bound = DSatur\'s result (we know a solution exists with that many slots)',
      'Branch: at each node in the search tree, try all valid slot assignments for the current activity',
      'Bound: if the number of slots used so far already equals the best found, prune that branch',
      'When a complete assignment is found with fewer slots, update the best solution',
      'Continue until the entire tree is explored or pruned',
      'Result is provably optimal',
    ],
    contribution: 'Finds the true minimum slot count. Confirms whether DSatur\'s result is already optimal.',
    complexity: 'Exponential, but pruning makes it practical for ≤12–15 nodes',
    example: 'DSatur finds 3 slots. B&B explores whether 2 slots is possible, finds it\'s not, and confirms 3 is optimal.',
    color: '#f59e0b',
  },
  {
    id: 'csp',
    icon: '🔗',
    name: 'Constraint Satisfaction (AC-3)',
    tag: 'Pre-processing',
    tagColor: '#06b6d4',
    summary: 'Arc Consistency 3 reduces the domain of each activity before search begins, making backtracking much faster.',
    howItWorks: [
      'Each activity starts with domain = {all available slots}',
      'For each conflict arc (A, B), ensure B\'s domain contains a value different from every value in A\'s domain',
      'If a domain shrinks to {c}, remove c from all conflicting neighbors\' domains',
      'Repeat until no more reductions are possible (fixed point)',
      'Pass the reduced domains to backtracking — smaller domains = fewer branches to explore',
    ],
    contribution: 'Shrinks search space before backtracking starts. Can detect infeasibility early (if any domain becomes empty, the problem is unsolvable with the given slot count).',
    complexity: 'O(ed³) where e = edges, d = domain size',
    example: 'If only 2 slots and activity A is in slot 1, all activities conflicting with A are forced into slot 2.',
    color: '#06b6d4',
  },
];

export default function AboutPanel() {
  const [expanded, setExpanded] = useState('graph-coloring');

  return (
    <div className="about-panel">
      <section className="card">
        <h2 className="card-title">How The Scheduler Works</h2>
        <p className="about-intro">
          The scheduling problem is equivalent to <strong>Graph Coloring</strong> — one of the classic
          NP-hard problems in computer science. This tool uses four complementary algorithmic
          techniques to find clash-free, optimal schedules for any type of activity: exams, meetings,
          daily tasks, classes, events, and more.
        </p>
        <div className="pipeline">
          <div className="pipeline-step" style={{ borderColor: '#10b981' }}>
            <span>1</span> Build Conflict Graph
          </div>
          <div className="pipeline-arrow">→</div>
          <div className="pipeline-step" style={{ borderColor: '#06b6d4' }}>
            <span>2</span> AC-3 Propagation
          </div>
          <div className="pipeline-arrow">→</div>
          <div className="pipeline-step" style={{ borderColor: '#10b981' }}>
            <span>3</span> DSatur Coloring
          </div>
          <div className="pipeline-arrow">→</div>
          <div className="pipeline-step" style={{ borderColor: '#8b5cf6' }}>
            <span>4</span> Backtracking Verify
          </div>
          <div className="pipeline-arrow">→</div>
          <div className="pipeline-step" style={{ borderColor: '#f59e0b' }}>
            <span>5</span> B&amp;B Optimize
          </div>
        </div>
      </section>

      <div className="algo-accordion">
        {ALGORITHMS.map((algo) => (
          <div
            key={algo.id}
            className={`accordion-item ${expanded === algo.id ? 'expanded' : ''}`}
            style={{ borderColor: expanded === algo.id ? algo.color + '80' : 'rgba(99,102,241,0.2)' }}
          >
            <button
              className="accordion-header"
              onClick={() => setExpanded(expanded === algo.id ? null : algo.id)}
            >
              <div className="accordion-left">
                <span className="algo-icon-md">{algo.icon}</span>
                <span className="accordion-name">{algo.name}</span>
                <span
                  className="algo-tag-sm"
                  style={{ background: algo.tagColor + '25', color: algo.tagColor, border: `1px solid ${algo.tagColor}50` }}
                >
                  {algo.tag}
                </span>
              </div>
              <span className="accordion-chevron">{expanded === algo.id ? '▲' : '▼'}</span>
            </button>

            {expanded === algo.id && (
              <div className="accordion-body">
                <p className="algo-summary">{algo.summary}</p>

                <div className="algo-sections">
                  <div className="algo-section">
                    <h4>How It Works</h4>
                    <ol className="algo-steps">
                      {algo.howItWorks.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="algo-section">
                    <h4>Contribution to Scheduling</h4>
                    <p>{algo.contribution}</p>

                    <h4>Example</h4>
                    <div className="example-box" style={{ borderColor: algo.color + '40', background: algo.color + '08' }}>
                      💡 {algo.example}
                    </div>

                    <h4>Complexity</h4>
                    <code className="complexity-code">{algo.complexity}</code>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <section className="card use-cases-card">
        <h2 className="card-title">Supported Use Cases</h2>
        <div className="use-cases-grid">
          {[
            { icon: '🎓', title: 'Exam Scheduling', desc: 'Prevent students from having two exams simultaneously' },
            { icon: '📅', title: 'Meeting Scheduling', desc: 'Avoid double-booking attendees across meetings' },
            { icon: '✅', title: 'Daily Task Planning', desc: 'Allocate time blocks for tasks sharing resources' },
            { icon: '🏫', title: 'Class Timetables', desc: 'Schedule subjects without teacher conflicts' },
            { icon: '🎤', title: 'Event / Conference', desc: 'Slot sessions so speakers aren\'t double-booked' },
          ].map((uc) => (
            <div key={uc.icon} className="use-case-item">
              <span className="uc-icon">{uc.icon}</span>
              <strong>{uc.title}</strong>
              <span>{uc.desc}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
