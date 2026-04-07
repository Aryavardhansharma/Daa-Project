/**
 * Graph Coloring Algorithms
 *
 * APPROACH: Assign a "color" (time slot) to each exam so that no two
 * conflicting exams share the same slot.
 *
 * Implemented algorithms:
 *  1. Greedy (simple vertex-ordering)
 *  2. DSatur (Degree of Saturation) — smarter greedy, usually optimal
 */

/**
 * Simple greedy graph coloring.
 * Colors vertices in order 0..n-1. For each vertex assign the smallest
 * color not used by any already-colored neighbor.
 *
 * Time complexity: O(n²)
 * Result: not always optimal, but very fast.
 *
 * @param {boolean[][]} adj  adjacency matrix
 * @returns {{ colors: number[], numColors: number, steps: object[] }}
 */
export function greedyColoring(adj) {
  const n = adj.length;
  const colors = Array(n).fill(-1);
  const steps = [];

  for (let v = 0; v < n; v++) {
    const neighborColors = new Set(
      adj[v].map((connected, u) => (connected ? colors[u] : -1)).filter((c) => c !== -1)
    );
    let color = 0;
    while (neighborColors.has(color)) color++;
    colors[v] = color;
    steps.push({ vertex: v, assignedColor: color, neighborColors: [...neighborColors] });
  }

  return { colors, numColors: Math.max(...colors) + 1, steps };
}

/**
 * DSatur (Degree of SATURation) algorithm — Brélaz, 1979.
 *
 * At each step, choose the UNCOLORED vertex with:
 *   - Highest saturation (# distinct colors in its neighborhood)
 *   - Ties broken by largest degree (total neighbors)
 *
 * This heuristic typically produces results close to the chromatic number
 * and outperforms simple greedy significantly.
 *
 * Time complexity: O(n²)
 *
 * @param {boolean[][]} adj  adjacency matrix
 * @returns {{ colors: number[], numColors: number, steps: object[] }}
 */
export function dsaturColoring(adj) {
  const n = adj.length;
  const colors = Array(n).fill(-1);
  // saturation[v] = number of distinct colors among colored neighbors of v
  const saturation = Array(n).fill(0);
  // degree[v] = total number of neighbors (used for tie-breaking)
  const degree = adj.map((row) => row.filter(Boolean).length);
  const steps = [];

  for (let step = 0; step < n; step++) {
    // --- Select vertex with max saturation (tie-break: max degree) ---
    let chosen = -1;
    for (let v = 0; v < n; v++) {
      if (colors[v] !== -1) continue; // already colored
      if (
        chosen === -1 ||
        saturation[v] > saturation[chosen] ||
        (saturation[v] === saturation[chosen] && degree[v] > degree[chosen])
      ) {
        chosen = v;
      }
    }

    // --- Assign smallest available color ---
    const neighborColors = new Set();
    for (let u = 0; u < n; u++) {
      if (adj[chosen][u] && colors[u] !== -1) neighborColors.add(colors[u]);
    }
    let color = 0;
    while (neighborColors.has(color)) color++;
    colors[chosen] = color;

    steps.push({
      step,
      vertex: chosen,
      assignedColor: color,
      saturation: saturation[chosen],
      neighborColors: [...neighborColors],
    });

    // --- Update saturation of uncolored neighbors ---
    for (let u = 0; u < n; u++) {
      if (adj[chosen][u] && colors[u] === -1) {
        // Recompute saturation for u
        const uColors = new Set();
        for (let w = 0; w < n; w++) {
          if (adj[u][w] && colors[w] !== -1) uColors.add(colors[w]);
        }
        saturation[u] = uColors.size;
      }
    }
  }

  return { colors, numColors: Math.max(...colors) + 1, steps };
}

/**
 * Verify that a coloring is valid (no two adjacent vertices share a color).
 * @returns {{ valid: boolean, conflicts: [number,number][] }}
 */
export function verifyColoring(adj, colors) {
  const conflicts = [];
  for (let i = 0; i < adj.length; i++) {
    for (let j = i + 1; j < adj[i].length; j++) {
      if (adj[i][j] && colors[i] === colors[j]) {
        conflicts.push([i, j]);
      }
    }
  }
  return { valid: conflicts.length === 0, conflicts };
}
