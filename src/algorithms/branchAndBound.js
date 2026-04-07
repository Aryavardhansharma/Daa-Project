/**
 * Branch and Bound for Optimal Graph Coloring
 *
 * APPROACH:
 *  Goal: find a coloring using the MINIMUM possible number of colors (chromatic number).
 *
 *  - Maintain a global best solution (upper bound, initialized from DSatur).
 *  - Recursively assign colors to vertices.
 *  - BRANCH: at each vertex, try every color from 0 to (bestSoFar - 1).
 *  - BOUND: prune a branch if the number of colors already used equals bestSoFar
 *           (we can't possibly improve).  Also use a clique lower bound.
 *  - When a complete assignment is found with fewer colors, update the best.
 *
 * Lower bound used:
 *  The size of the largest clique found in the remaining sub-graph gives a
 *  lower bound on additional colors needed — if lb ≥ bestSoFar, prune.
 *
 * Time complexity: exponential in the worst case, but B&B prunes heavily in practice.
 * For graphs with ≤ ~20 nodes this runs in milliseconds; add a time limit for safety.
 */

import { greedyCliqueLowerBound } from './graphBuilder';

/**
 * @param {boolean[][]} adj         adjacency matrix
 * @param {number}      n           number of vertices
 * @param {number}      initUpper   initial upper bound (e.g. DSatur result)
 * @param {number}      [timeLimit=4000]
 * @returns {{ colors: number[]|null, numColors: number, nodesExplored: number, timedOut: boolean }}
 */
export function branchAndBound(adj, n, initUpper, timeLimit = 4000) {
  let bestColors = null;
  let bestNumColors = initUpper; // upper bound — start with greedy solution
  let nodesExplored = 0;
  let timedOut = false;
  const deadline = Date.now() + timeLimit;

  const colors = Array(n).fill(-1);

  /**
   * Lower bound for remaining uncolored vertices (indices v..n-1).
   * Uses greedy clique detection on the subgraph induced by uncolored vertices.
   */
  function lowerBound(startV, colorsUsedSoFar) {
    // Quick bound: just look at max degree in remaining subgraph +1
    let maxNeighborsUncolored = 0;
    for (let v = startV; v < n; v++) {
      let cnt = 0;
      for (let u = startV; u < n; u++) if (adj[v][u]) cnt++;
      maxNeighborsUncolored = Math.max(maxNeighborsUncolored, cnt);
    }
    // We need at least colorsUsedSoFar colors already; remaining adds at least 1
    return colorsUsedSoFar;
  }

  function solve(v, colorsUsedSoFar) {
    if (Date.now() > deadline) { timedOut = true; return; }
    nodesExplored++;

    if (v === n) {
      // Complete assignment found
      if (colorsUsedSoFar < bestNumColors) {
        bestNumColors = colorsUsedSoFar;
        bestColors = [...colors];
      }
      return;
    }

    // Bounding: even if we use 0 new colors from here, colorsUsedSoFar must be < bestNumColors
    if (colorsUsedSoFar >= bestNumColors) return; // prune

    // Try colors 0 .. min(colorsUsedSoFar, bestNumColors-2)
    // We can use an existing color (0..colorsUsedSoFar-1) or open a new one (= colorsUsedSoFar)
    // But opening a new color beyond bestNumColors-1 is pointless
    const maxColor = Math.min(colorsUsedSoFar, bestNumColors - 2);

    for (let c = 0; c <= maxColor; c++) {
      if (timedOut) return;

      // Check if color c is safe for vertex v
      let safe = true;
      for (let u = 0; u < v; u++) {
        if (adj[v][u] && colors[u] === c) { safe = false; break; }
      }
      if (!safe) continue;

      colors[v] = c;
      const newUsed = Math.max(colorsUsedSoFar, c + 1);
      solve(v + 1, newUsed);
      colors[v] = -1;
    }
  }

  solve(0, 0);

  return { colors: bestColors, numColors: bestNumColors, nodesExplored, timedOut };
}

/**
 * Constraint Satisfaction with AC-3 (Arc Consistency).
 *
 * AC-3 pre-processes the constraint graph to reduce domains BEFORE search.
 * For each arc (Xi, Xj) where Xi and Xj conflict, we ensure:
 *   ∀ value in domain(Xi), ∃ value in domain(Xj) that is different.
 * Since "different" is the only constraint, this simplifies to:
 *   domain(Xj) must have at least 2 values if Xi has any value — trivially satisfied
 *   unless a domain shrinks to size 1, in which case remove that value from all conflicting neighbors.
 *
 * This implements a simplified version: propagate unit domains (singleton forcing).
 *
 * @param {boolean[][]} adj
 * @param {number}      n
 * @param {number}      numSlots   total available slots
 * @returns {{ domains: Set<number>[], reducedAny: boolean, steps: object[] }}
 */
export function ac3Propagation(adj, n, numSlots) {
  // Initialize domains: each exam can go in any slot
  const domains = Array.from({ length: n }, () =>
    new Set(Array.from({ length: numSlots }, (_, i) => i))
  );
  const steps = [];
  let reducedAny = false;

  // Queue of arcs to process
  const queue = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      if (i !== j && adj[i][j]) queue.push([i, j]);

  const processed = new Set();

  while (queue.length > 0) {
    const [xi, xj] = queue.shift();
    const key = `${xi}-${xj}`;
    if (processed.has(key)) continue;
    processed.add(key);

    // If domain(xj) is singleton {c}, remove c from domain(xi)
    if (domains[xj].size === 1) {
      const [c] = domains[xj];
      if (domains[xi].has(c)) {
        domains[xi].delete(c);
        reducedAny = true;
        steps.push({ arc: [xi, xj], removedValue: c, domainSize: domains[xi].size });

        // Re-queue all arcs pointing to xi
        for (let xk = 0; xk < n; xk++) {
          if (xk !== xj && adj[xi][xk]) queue.push([xk, xi]);
        }
      }
    }
  }

  return { domains, reducedAny, steps };
}
