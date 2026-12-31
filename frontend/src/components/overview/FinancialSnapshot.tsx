import { useRef, useState } from 'react';
import type { FinancialSeriesPoint, FinancialSnapshotData } from '../../types/financial';
import { formatLakhsCompact } from '../../utils/formatters';

interface FinancialSnapshotProps {
  snapshot: FinancialSnapshotData;
}

const CHART_WIDTH = 720;
const CHART_HEIGHT = 260;
const PAD_L = 56;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 38;
const PLOT_W = CHART_WIDTH - PAD_L - PAD_R;
const PLOT_H = CHART_HEIGHT - PAD_T - PAD_B;
const BAR_W = 16;

function getMetricValueClass(tone: 'primary' | 'gold' | 'teal' | 'warning'): string {
  switch (tone) {
    case 'gold':
      return 'font-title text-title-sm text-gold-accent tabular-nums';
    case 'teal':
      return 'font-title text-title-sm text-teal-accent tabular-nums';
    case 'warning':
      return 'font-title text-title-sm text-status-warning tabular-nums';
    default:
      return 'font-title text-title-sm text-text-primary tabular-nums';
  }
}

export function FinancialSnapshot({ snapshot }: FinancialSnapshotProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState<{
    point: FinancialSeriesPoint;
    left: number;
  } | null>(null);

  const maxSeriesVal = Math.max(
    ...snapshot.series.map((d) => Math.max(d.revenue ?? 0, d.profit ?? 0)),
    100,
  );
  const niceMax = Math.max(1200, Math.ceil(maxSeriesVal / 300) * 300);
  const minSeriesVal = Math.min(...snapshot.series.map((d) => d.profit ?? 0), 0);
  const niceMin = minSeriesVal < 0 ? Math.min(-100, Math.floor(minSeriesVal / 50) * 50) : -100;
  const dynamicRange = niceMax - niceMin;
  const yScale = (val: number) => PAD_T + ((niceMax - val) / dynamicRange) * PLOT_H;
  const zeroYDynamic = yScale(0);
  const tickStep = niceMax / 4;
  const dynamicTicks = [niceMax, tickStep * 3, tickStep * 2, tickStep, 0];

  const firstFy = snapshot.series[0]?.fy ?? '';
  const lastFy = snapshot.series[snapshot.series.length - 1]?.fy ?? '';
  const groupW = PLOT_W / Math.max(snapshot.series.length, 1);

  const showTooltip = (point: FinancialSeriesPoint, cx: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const width = rect?.width ?? CHART_WIDTH;
    const xPct = (cx / CHART_WIDTH) * width;
    const left = Math.min(Math.max(8, xPct - 95), Math.max(8, width - 205));
    setHovered({ point, left });
  };

  return (
    <section
      aria-labelledby="financial-snapshot-heading"
      className="bg-surface-card border border-border-subtle rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-1 h-6 rounded-full bg-gold-accent shrink-0" aria-hidden="true" />
          <div>
            <h2
              id="financial-snapshot-heading"
              className="font-headline text-headline-md text-text-primary"
            >
              Financial Snapshot
            </h2>
            <p className="font-body text-body-sm text-text-muted">{snapshot.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-gutter-md font-label text-label-md">
          <span className="inline-flex items-center gap-1.5 text-text-secondary">
            <span className="w-2.5 h-2.5 rounded-sm bg-gold-accent" aria-hidden="true" />
            Revenue (₹L)
          </span>
          <span className="inline-flex items-center gap-1.5 text-text-secondary">
            <span className="w-2.5 h-2.5 rounded-sm bg-teal-accent" aria-hidden="true" />
            Profit (₹L)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Chart Panel */}
        <div className="lg:col-span-8 bg-surface-secondary border border-border-subtle rounded p-gutter-md relative flex flex-col justify-between">
          <div id="chart-container" ref={containerRef} className="relative w-full h-[280px]">
            <svg
              id="financial-chart"
              viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
              className="w-full h-full overflow-visible"
              role="img"
              aria-label={
                firstFy && lastFy
                  ? `Revenue and profit across financial years ${firstFy} to ${lastFy}`
                  : 'Revenue and profit across financial years'
              }
            >
              {/* Gridlines */}
              {dynamicTicks.map((tick) => {
                const y = yScale(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={PAD_L}
                      x2={CHART_WIDTH - PAD_R}
                      y1={y}
                      y2={y}
                      stroke={
                        tick === 0 ? 'rgba(220, 190, 110, 0.32)' : 'rgba(220, 190, 110, 0.10)'
                      }
                      strokeWidth={tick === 0 ? 1.25 : 1}
                      strokeDasharray={tick === 0 ? undefined : '3,3'}
                    />
                    <text
                      x={PAD_L - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#858477"
                      fontSize="11"
                      fontFamily="Spline Sans Mono, monospace"
                    >
                      {tick === 0 ? '₹0' : `₹${tick}L`}
                    </text>
                  </g>
                );
              })}

              {/* Bars & Gaps */}
              {snapshot.series.map((d, i) => {
                const cx = PAD_L + i * groupW + groupW / 2;
                const isActive = hovered?.point.fy === d.fy;

                const revY = d.revenue !== null ? yScale(d.revenue) : zeroYDynamic;
                const revH = d.revenue !== null ? Math.max(2, zeroYDynamic - revY) : 0;

                const profVal = d.profit ?? 0;
                const profY = profVal >= 0 ? yScale(profVal) : zeroYDynamic;
                const profH =
                  d.profit !== null ? Math.max(2, Math.abs(yScale(profVal) - zeroYDynamic)) : 0;

                return (
                  <g key={d.fy}>
                    <text
                      x={cx}
                      y={CHART_HEIGHT - 10}
                      textAnchor="middle"
                      fill={d.missing ? '#E7B83F' : '#B4B0A4'}
                      fontSize="11"
                      fontFamily="Inter, sans-serif"
                    >
                      {d.fy}
                    </text>

                    {d.missing ? (
                      <>
                        <rect
                          x={cx - 22}
                          y={PAD_T}
                          width={44}
                          height={zeroYDynamic - PAD_T}
                          fill="rgba(231, 184, 63, 0.05)"
                          stroke="rgba(231, 184, 63, 0.25)"
                          strokeDasharray="4,3"
                          rx={4}
                        />
                        <text
                          x={cx}
                          y={(PAD_T + zeroYDynamic) / 2}
                          textAnchor="middle"
                          fill="#E7B83F"
                          fontSize="10"
                          fontFamily="Inter, sans-serif"
                        >
                          Gap
                        </text>
                      </>
                    ) : (
                      <>
                        <rect
                          x={cx - BAR_W - 2}
                          y={revY}
                          width={BAR_W}
                          height={revH}
                          fill="#E7B83F"
                          rx={3}
                        />
                        <rect
                          x={cx + 2}
                          y={profY}
                          width={BAR_W}
                          height={profH}
                          fill={profVal >= 0 ? '#14B8A6' : '#F87171'}
                          rx={3}
                        />
                      </>
                    )}

                    <rect
                      x={PAD_L + i * groupW}
                      y={PAD_T}
                      width={groupW}
                      height={PLOT_H}
                      fill={isActive ? 'rgba(231, 184, 63, 0.06)' : 'transparent'}
                      className="cursor-pointer outline-none"
                      tabIndex={0}
                      aria-label={
                        d.missing
                          ? `FY ${d.fy}: No filing`
                          : `FY ${d.fy}: Revenue ${formatLakhsCompact(d.revenue ?? 0)}, Profit ${formatLakhsCompact(d.profit ?? 0)}`
                      }
                      onMouseEnter={() => showTooltip(d, cx)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => showTooltip(d, cx)}
                      onBlur={() => setHovered(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Interactive Tooltip */}
            {hovered ? (
              <div
                id="chart-tooltip"
                role="tooltip"
                style={{ left: `${hovered.left}px`, top: '8px' }}
                className="pointer-events-none absolute z-20 min-w-[190px] bg-surface-elevated border border-border-highlight rounded p-gutter-sm shadow-lg"
              >
                <p className="font-title text-title-sm text-text-primary tabular-nums">
                  FY {hovered.point.fy}
                </p>
                <div className="mt-1.5 flex flex-col gap-1 font-body text-body-sm tabular-nums">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-text-secondary">Revenue</span>
                    <span className="text-gold-accent font-medium">
                      {hovered.point.missing || hovered.point.revenue === null
                        ? 'No filing'
                        : formatLakhsCompact(hovered.point.revenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-text-secondary">Profit</span>
                    <span
                      className={
                        !hovered.point.missing &&
                        hovered.point.profit !== null &&
                        hovered.point.profit < 0
                          ? 'text-status-negative font-medium'
                          : 'text-teal-accent font-medium'
                      }
                    >
                      {hovered.point.missing || hovered.point.profit === null
                        ? 'No filing'
                        : formatLakhsCompact(hovered.point.profit)}
                    </span>
                  </div>
                  {hovered.point.note ? (
                    <p className="font-mono text-mono-sm text-text-muted pt-1 border-t border-border-subtle">
                      {hovered.point.note}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Key Financial Metrics Sidebar */}
        <div className="lg:col-span-4 bg-surface-elevated border border-border-subtle rounded p-gutter-md flex flex-col justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            {snapshot.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`flex items-center justify-between py-2 ${
                  idx < snapshot.metrics.length - 1 ? 'border-b border-border-subtle' : ''
                }`}
              >
                <span className="font-label text-label-md text-text-secondary">{metric.label}</span>
                <span className={getMetricValueClass(metric.tone)}>{metric.value}</span>
              </div>
            ))}
          </div>

          <p className="font-body text-body-sm text-text-muted bg-surface-secondary border border-border-subtle rounded-sm p-gutter-sm">
            {snapshot.footnote}
          </p>
        </div>
      </div>
    </section>
  );
}
