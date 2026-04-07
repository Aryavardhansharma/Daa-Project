/**
 * Graph Builder — constructs a conflict graph from exam/enrollment data.
 *
 * Each exam becomes a node. An edge (i, j) means at least one student
 * is enrolled in BOTH exam i and exam j, so they cannot share a slot.
 */

/**
 * Build adjacency matrix from student enrollments.
 * @param {string[]} exams  - list of exam names
 * @param {Array<{name:string, exams:string[]}>} students
 * @returns {boolean[][]} n×n adjacency matrix
 */
export function buildConflictGraph(exams, students) {
  const n = exams.length;
  const adj = Array.from({ length: n }, () => Array(n).fill(false));

  for (const student of students) {
    // Get indices of all exams this student is enrolled in
    const enrolled = student.activities || student.exams || [];
    const indices = enrolled
      .map((e) => exams.indexOf(e))
      .filter((i) => i !== -1);

    // Every pair of exams this student takes → add conflict edge
    for (let a = 0; a < indices.length; a++) {
      for (let b = a + 1; b < indices.length; b++) {
        adj[indices[a]][indices[b]] = true;
        adj[indices[b]][indices[a]] = true;
      }
    }
  }

  return adj;
}

/**
 * Convert adjacency matrix to adjacency list (more convenient for some algorithms).
 */
export function toAdjList(adj) {
  return adj.map((row, i) =>
    row.reduce((acc, connected, j) => {
      if (connected) acc.push(j);
      return acc;
    }, [])
  );
}

/**
 * Count edges in the conflict graph.
 */
export function countEdges(adj) {
  let count = 0;
  for (let i = 0; i < adj.length; i++)
    for (let j = i + 1; j < adj[i].length; j++)
      if (adj[i][j]) count++;
  return count;
}

/**
 * Find maximum clique size (lower bound on chromatic number).
 * Uses a simple greedy approach — not exact but fast.
 */
export function greedyCliqueLowerBound(adj) {
  const n = adj.length;
  let maxClique = 1;
  for (let start = 0; start < n; start++) {
    const clique = [start];
    for (let v = 0; v < n; v++) {
      if (v === start) continue;
      if (clique.every((u) => adj[u][v])) clique.push(v);
    }
    maxClique = Math.max(maxClique, clique.length);
  }
  return maxClique;
}
