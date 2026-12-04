import React from 'react';

const LABELS = [
  { key: 'digitalNative', label: 'Digital Fluency' },
  { key: 'aiReadiness', label: 'AI Readiness' },
  { key: 'mediaVelocity', label: 'Media Speed' },
  { key: 'autonomyDrive', label: 'Autonomy' },
  { key: 'collectivism', label: 'Community' },
  { key: 'institutionalTrust', label: 'Inst. Trust' },
];

export default function RadarChart({ primaryScores, comparisonScores, primaryColor = 'var(--accent)', comparisonLabel }) {
  const width = 340;
  const height = 290;
  const cx = width / 2;
  const cy = height / 2;
  const radius = 84;
  const levels = [25, 50, 75, 100];

  const getPoint = (idx, value) => {
    const angle = (Math.PI * 2 * idx) / LABELS.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, value || 0)) / 100) * radius;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const makePath = (scores) =>
    LABELS.map((item, i) => {
      const [x, y] = getPoint(i, scores?.[item.key] ?? 0);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';

  return (
    <div className="flex w-full max-w-full flex-col items-center">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="6-axis generational mindset comparison radar chart"
        className="w-full max-w-[320px] h-auto overflow-hidden"
      >
        {/* Concentric grid rings */}
        {levels.map((lvl) => {
          const pts = LABELS.map((_, i) => getPoint(i, lvl).join(',')).join(' ');
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke="var(--border-color)"
              strokeWidth="1"
              strokeDasharray={lvl === 100 ? undefined : '3 3'}
            />
          );
        })}

        {/* Axis lines + Contained Labels */}
        {LABELS.map((item, i) => {
          const [ex, ey] = getPoint(i, 100);
          const [lx, ly] = getPoint(i, 128);
          return (
            <g key={item.key}>
              <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="var(--border-color)" strokeWidth="1" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="var(--text-primary)"
                fontSize="11.5"
                fontWeight="600"
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Optional reference generation polygon */}
        {comparisonScores && (
          <path
            d={makePath(comparisonScores)}
            fill="rgba(148, 163, 184, 0.14)"
            stroke="var(--text-muted)"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}

        {/* User behavioral DNA polygon */}
        <path
          d={makePath(primaryScores)}
          fill="var(--accent-soft)"
          stroke={primaryColor}
          strokeWidth="2.5"
        />

        {/* Vertex dots */}
        {LABELS.map((item, i) => {
          const [x, y] = getPoint(i, primaryScores?.[item.key] ?? 0);
          return <circle key={item.key} cx={x} cy={y} r="3.6" fill={primaryColor} />;
        })}
      </svg>

      {comparisonLabel && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-sm" style={{ color: 'var(--text-muted)' }}>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: primaryColor }} />
            Your Mindset
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-3 border-t-2 border-dashed" style={{ borderColor: 'var(--text-muted)' }} />
            {comparisonLabel} Baseline
          </span>
        </div>
      )}
    </div>
  );
}
