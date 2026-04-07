/**
 * Backtracking Graph Coloring with Forward Checking
 *
 * APPROACH:
 *  - Assign colors to vertices 0, 1, ..., n-1 in sequence.
 *  - At each vertex, try colors 0, 1, ..., k-1 (k = max allowed slots).
 *  - Before assigning, check that no already-colored neighbor uses the same color.
 *  - If no valid color exists, BACKTRACK to the previous vertex and try next color.
 *
 * Enhancement — Forward Checking:
 *  After assigning a color to vertex v, prune the domain of each uncolored
 *  neighbor by removing the just-assigned color.  If any neighbor's domain
 *  becomes empty we backtrack immediately without exploring deeper.
 *
 * This ensures we find a VALID coloring with at most `maxColors` colors,
 * or report that none exists.
 *
 * Time complexity: O(k^n) worst case, but pruning makes practical cases much faster.
 */

/**
 * @param {boolean[][]} adj       adjacency matrix
 * @param {number}      n         number of vertices (exams)
 * @param {number}      maxColors maximum colors allowed (time slots)
 * @param {number}      [timeLimit=3000] ms before giving up
 * @returns {{ colors: number[]|null, numColors: number, steps: object[], timedOut: boolean }}
 */
export function backtrackingColoring(adj, n, maxColors, timeLimit = 3000) {
  const colors = Array(n).fill(-1);
  const steps = [];
  let timedOut = false;
  const deadline = Date.now() + timeLimit;

  // Domain of each vertex: set of still-valid colors
  const domains = Array.from({ length: n }, () =>
    new Set(Array.from({ length: maxColors }, (_, i) => i))
  );

  /**
   * Check arc-consistency between vertex v (just assigned color c)
   * and all uncolored neighbors.  Returns false if any domain becomes empty.
   */
  function forwardCheck(v, c, removed) {
    for (let u = 0; u < n; u++) {
      if (adj[v][u] && colors[u] === -1 && domains[u].has(c)) {
        domains[u].delete(c);
        removed.push([u, c]); // track for undo on backtrack
        if (domains[u].size === 0) return false; // domain wipe-out
      }
    }
    return true;
  }

  function solve(v) {
    if (Date.now() > deadline) { timedOut = true; return false; }
    if (v === n) return true; // all vertices colored

    for (const color of domains[v]) {
      // Check if any already-colored neighbor uses this color
      let safe = true;
      for (let u = 0; u < n; u++) {
        if (adj[v][u] && colors[u] === color) { safe = false; break; }
      }
      if (!safe) continue;

      colors[v] = color;
      const removed = [];

      steps.push({ action: 'assign', vertex: v, color, domains: domains.map((d) => [...d]) });

      if (forwardCheck(v, color, removed)) {
        if (solve(v + 1)) return true;
      }

      // Backtrack: restore domains
      for (const [u, c] of removed) domains[u].add(c);
      colors[v] = -1;
      steps.push({ action: 'backtrack', vertex: v, color });
    }

    return false;
  }

  const found = solve(0);
  return {
    colors: found ? colors : null,
    numColors: found ? Math.max(...colors) + 1 : null,
    steps,
    timedOut,
  };
}

/**
 * Find the MINIMUM number of colors needed via iterative backtracking.
 * Starts from k=1 and increases until a valid coloring is found.
 * Upper bound is provided (e.g. from DSatur) to avoid redundant work.
 *
 * @param {boolean[][]} adj
 * @param {number}      n
 * @param {number}      upperBound  - start searching at upperBound and go down
 * @returns {{ colors: number[]|null, numColors: number, timedOut: boolean }}
 */
export function findMinColoring(adj, n, upperBound) {
  let bestColors = null;
  let bestK = upperBound;

  for (let k = 1; k <= upperBound; k++) {
    const result = backtrackingColoring(adj, n, k, 1500);
    if (result.timedOut) break;
    if (result.colors) {
      bestColors = result.colors;
      bestK = k;
      break; // found the minimum
    }
  }

  return { colors: bestColors, numColors: bestK };
}
