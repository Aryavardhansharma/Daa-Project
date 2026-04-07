import React, { useMemo } from 'react';
import './ConflictGraph.css';

// 12 distinct slot colors for the graph nodes
const SLOT_COLORS = [
  '#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6',
  '#a855f7', '#e11d48',
];

export default function ConflictGraph({ activities, adj, colors, slots }) {
  const n = activities.length;

  // Lay out nodes in a circle
  const positions = useMemo(() => {
    const cx = 250, cy = 250, r = Math.min(200, 30 + n * 12);
    return activities.map((_, i) => ({
      x: cx + r * Math.cos((2 * Math.PI * i) / n - Math.PI / 2),
      y: cy + r * Math.sin((2 * Math.PI * i) / n - Math.PI / 2),
    }));
  }, [activities, n]);

  const edges = useMemo(() => {
    const result = [];
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (adj[i][j]) result.push([i, j]);
    return result;
  }, [adj, n]);

  const nodeRadius = Math.max(14, Math.min(24, 120 / n));

  return (
    <div className="conflict-graph">
      <svg viewBox="0 0 500 500" className="graph-svg">
        {/* Edges */}
        {edges.map(([i, j]) => (
          <line
            key={`${i}-${j}`}
            x1={positions[i].x} y1={positions[i].y}
            x2={positions[j].x} y2={positions[j].y}
            stroke="rgba(99,102,241,0.35)"
            strokeWidth="1.5"
          />
        ))}

        {/* Nodes */}
        {activities.map((name, i) => {
          const color = colors && colors[i] >= 0
            ? SLOT_COLORS[colors[i] % SLOT_COLORS.length]
            : '#374151';
          const { x, y } = positions[i];
          return (
            <g key={i}>
              {/* Glow */}
              <circle cx={x} cy={y} r={nodeRadius + 6} fill={color} opacity="0.15" />
              {/* Main circle */}
              <circle
                cx={x} cy={y} r={nodeRadius}
                fill={color}
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
              />
              {/* Label */}
              <text
                x={x} y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="white"
                fontSize={Math.max(7, Math.min(11, nodeRadius * 0.65))}
                fontWeight="700"
              >
                {name.length > 8 ? name.slice(0, 7) + '…' : name}
              </text>
              {/* Slot badge */}
              {colors && colors[i] >= 0 && (
                <text
                  x={x + nodeRadius}
                  y={y - nodeRadius}
                  textAnchor="middle"
                  fill={color}
                  fontSize="9"
                  fontWeight="700"
                >
                  S{colors[i] + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      {colors && slots && (
        <div className="graph-legend">
          {[...new Set(colors.filter((c) => c >= 0))].sort((a, b) => a - b).map((c) => (
            <div key={c} className="legend-item">
              <span
                className="legend-dot"
                style={{ background: SLOT_COLORS[c % SLOT_COLORS.length] }}
              />
              <span>Slot {c + 1}: {slots[c] || `Slot ${c + 1}`}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
