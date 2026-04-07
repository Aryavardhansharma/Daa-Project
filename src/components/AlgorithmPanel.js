import React, { useState } from 'react';
import './AlgorithmPanel.css';
import { buildConflictGraph, countEdges, greedyCliqueLowerBound } from '../algorithms/graphBuilder';
import { dsaturColoring, greedyColoring } from '../algorithms/graphColoring';
import { backtrackingColoring } from '../algorithms/backtracking';
import { branchAndBound, ac3Propagation } from '../algorithms/branchAndBound';

const ALGORITHMS = [
  {
    id: 'dsatur',
    name: 'DSatur (Graph Coloring)',
    shortName: 'DSatur',
    icon: '🎨',
    tag: 'Recommended',
    tagColor: '#10b981',
    description:
      'Degree of Saturation — greedily selects the most constrained activity first. Fast and near-optimal for most real-world graphs.',
    complexity: 'O(n²)',
    bestFor: 'Any size — fastest option',
  },
  {
    id: 'greedy',
    name: 'Greedy Coloring',
    shortName: 'Greedy',
    icon: '⚡',
    tag: 'Simple',
    tagColor: '#3b82f6',
    description:
      'Assigns the lowest available slot to each activity in order. Very fast but may use more slots than necessary.',
    complexity: 'O(n²)',
    bestFor: 'Quick estimates',
  },
  {
    id: 'backtracking',
    name: 'Backtracking + Forward Checking',
    shortName: 'Backtracking',
    icon: '🔄',
    tag: 'Complete',
    tagColor: '#8b5cf6',
    description:
      'Exhaustively searches for a valid assignment, pruning dead-ends early. Guarantees a valid schedule within the slot count found by DSatur.',
    complexity: 'O(k^n) — pruned',
    bestFor: 'Verifying minimal solutions (≤15 activities)',
  },
  {
    id: 'bnb',
    name: 'Branch & Bound (Optimal)',
    shortName: 'B&B',
    icon: '🌲',
    tag: 'Optimal',
    tagColor: '#f59e0b',
    description:
      'Finds the true minimum number of slots needed (chromatic number) by exploring the solution tree with aggressive pruning.',
    complexity: 'Exponential — pruned',
    bestFor: 'Small graphs (≤12 activities)',
  },
  {
    id: 'all',
    name: 'Run All & Compare',
    shortName: 'All',
    icon: '📊',
    tag: 'Compare',
    tagColor: '#06b6d4',
    description:
      'Runs all algorithms and displays a side-by-side comparison of slot usage and execution time.',
    complexity: 'Combined',
    bestFor: 'Analysis & learning',
  },
];

export default function AlgorithmPanel({ data, onResult, onBack }) {
  const [selectedAlgo, setSelectedAlgo] = useState('dsatur');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState('');

  const USE_CASE_ACTIVITY_LABELS = {
    exam: 'Exam', meeting: 'Meeting', task: 'Task', class: 'Subject', event: 'Session',
  };
  const useCase = {
    activityLabel: USE_CASE_ACTIVITY_LABELS[data.useCaseId] || 'Activity',
  };

  function runAlgorithm() {
    setRunning(true);
    setProgress('Building conflict graph...');

    // Use setTimeout to allow React to re-render before heavy computation
    setTimeout(() => {
      try {
        const { activities, participants, slots } = data;
        const n = activities.length;
        const adj = buildConflictGraph(activities, participants);
        const edges = countEdges(adj);
        const cliqueLB = greedyCliqueLowerBound(adj);
        const maxColors = slots.length;

        const results = {};

        function runDSatur() {
          const t0 = performance.now();
          const res = dsaturColoring(adj);
          return { ...res, time: performance.now() - t0, algorithm: 'DSatur' };
        }

        function runGreedy() {
          const t0 = performance.now();
          const res = greedyColoring(adj);
          return { ...res, time: performance.now() - t0, algorithm: 'Greedy' };
        }

        function runBacktracking(upper) {
          const t0 = performance.now();
          const res = backtrackingColoring(adj, n, upper);
          return { ...res, time: performance.now() - t0, algorithm: 'Backtracking' };
        }

        function runBnB(upper) {
          const t0 = performance.now();
          const res = branchAndBound(adj, n, upper);
          return { ...res, time: performance.now() - t0, algorithm: 'Branch & Bound' };
        }

        if (selectedAlgo === 'dsatur' || selectedAlgo === 'all') {
          setProgress('Running DSatur coloring...');
          results.dsatur = runDSatur();
        }

        if (selectedAlgo === 'greedy' || selectedAlgo === 'all') {
          setProgress('Running Greedy coloring...');
          results.greedy = runGreedy();
        }

        if (selectedAlgo === 'backtracking' || selectedAlgo === 'all') {
          setProgress('Running Backtracking...');
          const upper = results.dsatur ? results.dsatur.numColors : n;
          results.backtracking = runBacktracking(upper);
        }

        if (selectedAlgo === 'bnb' || selectedAlgo === 'all') {
          setProgress('Running Branch & Bound (may take a moment)...');
          const upper = results.dsatur ? results.dsatur.numColors : n;
          results.bnb = runBnB(upper);
        }

        // Run AC-3 propagation info
        const ac3 = ac3Propagation(adj, n, maxColors);

        // Determine primary result for display
        let primary;
        if (selectedAlgo === 'all') {
          // Best result by slot count
          primary = Object.values(results).reduce((best, r) => {
            if (!r.colors) return best;
            if (!best || r.numColors < best.numColors) return r;
            return best;
          }, null);
        } else {
          primary = Object.values(results)[0];
        }

        // Check slot feasibility
        const feasible = primary && primary.numColors <= maxColors;

        onResult({
          adj,
          n,
          activities,
          slots,
          participants,
          edges,
          cliqueLB,
          results,
          primary,
          feasible,
          ac3,
          selectedAlgo,
          useCaseId: data.useCaseId,
        });
      } catch (err) {
        console.error(err);
        setProgress('Error: ' + err.message);
        setRunning(false);
      }
    }, 60);
  }

  const algo = ALGORITHMS.find((a) => a.id === selectedAlgo);

  return (
    <div className="algo-panel">
      <section className="card">
        <h2 className="card-title">Choose Algorithm</h2>
        <div className="algo-grid">
          {ALGORITHMS.map((a) => (
            <button
              key={a.id}
              className={`algo-card ${selectedAlgo === a.id ? 'active' : ''}`}
              onClick={() => setSelectedAlgo(a.id)}
            >
              <div className="algo-card-top">
                <span className="algo-icon">{a.icon}</span>
                <span className="algo-tag" style={{ background: a.tagColor + '30', color: a.tagColor, border: `1px solid ${a.tagColor}60` }}>
                  {a.tag}
                </span>
              </div>
              <div className="algo-name">{a.shortName}</div>
              <div className="algo-complexity">{a.complexity}</div>
            </button>
          ))}
        </div>
      </section>

      {algo && (
        <section className="card algo-detail">
          <div className="algo-detail-header">
            <span className="algo-icon-lg">{algo.icon}</span>
            <div>
              <h3>{algo.name}</h3>
              <p>{algo.description}</p>
            </div>
          </div>
          <div className="algo-meta-row">
            <div className="meta-item">
              <span className="meta-label">Complexity</span>
              <code className="meta-value">{algo.complexity}</code>
            </div>
            <div className="meta-item">
              <span className="meta-label">Best for</span>
              <span className="meta-value">{algo.bestFor}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Activities</span>
              <span className="meta-value">{data.activities.length}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Slots available</span>
              <span className="meta-value">{data.slots.length}</span>
            </div>
          </div>
          {(selectedAlgo === 'bnb' || selectedAlgo === 'backtracking') && data.activities.length > 14 && (
            <div className="warning-box">
              ⚠️ You have {data.activities.length} activities. This algorithm may be slow for &gt;14 items.
              Consider using DSatur instead, or reduce the activity count.
            </div>
          )}
        </section>
      )}

      <div className="action-row">
        <button className="btn-back" onClick={onBack}>← Back</button>
        {!running ? (
          <button className="btn-run" onClick={runAlgorithm}>
            {algo?.icon} Run {algo?.shortName}
          </button>
        ) : (
          <div className="running-indicator">
            <div className="spinner" />
            <span>{progress}</span>
          </div>
        )}
      </div>
    </div>
  );
}
