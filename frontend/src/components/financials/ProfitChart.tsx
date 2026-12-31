import type { FinancialSeriesPoint } from '../../types/financial';

interface ProfitChartProps {
  series: FinancialSeriesPoint[];
}

const CHART_WIDTH = 460;
const CHART_HEIGHT = 150;
const PAD_L = 42;
const PAD_R = 12;
const PAD_T = 14;
const PAD_B = 26;
const PLOT_W = CHART_WIDTH - PAD_L - PAD_R;
const PLOT_H = CHART_HEIGHT - PAD_T - PAD_B;
const MAX_MARGIN = 15;
const MIN_MARGIN = -20;
const MARGIN_RANGE = MAX_MARGIN - MIN_MARGIN;
const TICKS = [10, 0, -15];

function myFor(val: number): number {
  return PAD_T + ((MAX_MARGIN - val) / MARGIN_RANGE) * PLOT_H;
}

export function ProfitChart({ series }: ProfitChartProps) {
  const step = PLOT_W / series.length;

  // Split polyline segments around missing financial years so no line bridges FY 2020–21
  const segments: Array<{ points: string[]; stroke: string }> = [];
  let currentPoints: string[] = [];
  let segmentIndex = 0;

  series.forEach((d, i) => {
    const cx = PAD_L + i * step + step / 2;
    if (d.missing || typeof d.margin !== 'number') {
      if (currentPoints.length > 1) {
        segments.push({
          points: currentPoints,
          stroke: segmentIndex === 0 ? '#E7B83F' : '#14B8A6',
        });
      }
      if (currentPoints.length > 0) segmentIndex += 1;
      currentPoints = [];
      return;
    }

    currentPoints.push(`${cx},${myFor(d.margin)}`);
  });

  if (currentPoints.length > 1) {
    segments.push({
      points: currentPoints,
      stroke: segmentIndex === 0 ? '#E7B83F' : '#14B8A6',
    });
  }

  return (
    <div className="bg-surface-secondary border border-border-subtle rounded p-gutter-sm overflow-x-auto">
      <svg
        id="margin-chart"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full min-w-[380px] h-[150px] overflow-visible"
        role="img"
        aria-label="Profit margin percentage trend"
      >
        {/* Reference lines */}
        {TICKS.map((tick) => {
          const y = myFor(tick);
          return (
            <g key={tick}>
              <line
                x1={PAD_L}
                x2={CHART_WIDTH - PAD_R}
                y1={y}
                y2={y}
                stroke={
                  tick === 0 ? 'rgba(220, 190, 110, 0.35)' : 'rgba(220, 190, 110, 0.10)'
                }
                strokeDasharray={tick === 0 ? undefined : '3,3'}
              />
              <text
                x={PAD_L - 6}
                y={y + 3}
                textAnchor="end"
                fill="#858477"
                fontSize="10"
                fontFamily="Spline Sans Mono, monospace"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* X-axis labels */}
        {series.map((d, i) => {
          const cx = PAD_L + i * step + step / 2;
          return (
            <text
              key={`label-${d.fy}`}
              x={cx}
              y={CHART_HEIGHT - 6}
              textAnchor="middle"
              fill={d.missing ? '#E7B83F' : '#858477'}
              fontSize="9.5"
              fontFamily="Inter, sans-serif"
            >
              {d.fy.slice(2)}
            </text>
          );
        })}

        {/* Disconnected trend segments (rendered under dots) */}
        {segments.map((segment, idx) => (
          <polyline
            key={`seg-${idx}`}
            points={segment.points.join(' ')}
            fill="none"
            stroke={segment.stroke}
            strokeWidth={1.75}
          />
        ))}

        {/* Data point circles */}
        {series.map((d, i) => {
          if (d.missing || typeof d.margin !== 'number') return null;
          const cx = PAD_L + i * step + step / 2;
          const cy = myFor(d.margin);
          return (
            <circle
              key={`dot-${d.fy}`}
              cx={cx}
              cy={cy}
              r={3.5}
              fill={d.margin < 0 ? '#F87171' : '#14B8A6'}
              stroke="#10120F"
              strokeWidth={1.5}
            >
              <title>{`FY ${d.fy}: ${d.margin.toFixed(2)}%`}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}
