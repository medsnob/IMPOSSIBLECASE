import { useId, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import type { LabMetricMeta, LabTimepoint, Language } from '@/lib/types';

export interface LabTrajectoryExplorerProps {
  title: string;
  subtitle?: string;
  metrics: LabMetricMeta[];
  timepoints: LabTimepoint[];
  language?: Language;
}

function LabTrajectoryExplorerInner({
  title,
  subtitle,
  metrics,
  timepoints,
  language = 'en',
}: LabTrajectoryExplorerProps) {
  const [selectedMetricKey, setSelectedMetricKey] = useState(
    metrics[0]?.key ?? ''
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const headingId = useId();
  const scrubberId = useId();
  const isFr = language === 'fr';

  const activeMetric =
    metrics.find((m) => m.key === selectedMetricKey) ?? metrics[0];
  const activePoint = timepoints[activeIndex] ?? timepoints[0];

  if (!activeMetric || !activePoint) {
    return null;
  }

  const svgW = 580;
  const svgH = 220;
  const pad = { top: 22, right: 24, bottom: 34, left: 46 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const toX = (idx: number) =>
    timepoints.length <= 1
      ? pad.left + plotW / 2
      : pad.left + (idx / (timepoints.length - 1)) * plotW;

  const toY = (val: number) => {
    const span = Math.max(1e-6, activeMetric.maxDomain - activeMetric.minDomain);
    const clamped = Math.min(
      activeMetric.maxDomain,
      Math.max(activeMetric.minDomain, val)
    );
    return (
      pad.top + plotH - ((clamped - activeMetric.minDomain) / span) * plotH
    );
  };

  const refTop = toY(activeMetric.normalMax);
  const refBottom = toY(activeMetric.normalMin);

  const linePoints = timepoints
    .map((tp, idx) => {
      const val = tp.values[activeMetric.key];
      if (typeof val !== 'number') return null;
      return `${toX(idx).toFixed(1)},${toY(val).toFixed(1)}`;
    })
    .filter((pt): pt is string => pt !== null)
    .join(' ');

  const formatValue = (metric: LabMetricMeta, value: number | undefined) => {
    if (typeof value !== 'number') return '—';
    return value.toFixed(metric.decimals ?? 0);
  };

  const activeVal = activePoint.values[activeMetric.key];

  return (
    <section
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule bg-paper p-5 font-sans shadow-xs sm:p-6"
    >
      <div className="border-b border-rule pb-3">
        <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
          {isFr ? 'Explorateur de Trajectoire Clinique' : 'Clinical Trajectory Explorer'}
        </span>
        <h3 id={headingId} className="mt-1 font-serif text-xl font-semibold text-ink">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-1 text-xs leading-relaxed text-slate-muted">
            {subtitle}
          </p>
        )}
      </div>

      {/* Metric Selector Pills */}
      <div
        role="tablist"
        aria-label={isFr ? 'Sélectionner un biomarqueur' : 'Select clinical parameter'}
        className="no-print mt-4 flex flex-wrap gap-2"
      >
        {metrics.map((m) => {
          const selected = m.key === activeMetric.key;
          return (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSelectedMetricKey(m.key)}
              className={`cursor-pointer rounded border px-3 py-1.5 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson ${
                selected
                  ? 'border-crimson bg-crimson text-paper font-semibold'
                  : 'border-rule bg-paper-warm text-ink hover:border-ink'
              }`}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Chart */}
      <div className="no-print mt-4 rounded border border-rule bg-paper-warm/45 p-3">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          role="img"
          aria-label={`${activeMetric.label} trajectory across ${timepoints.length} clinical timepoints`}
          className="h-auto w-full"
        >
          {/* Normal Reference Band */}
          <rect
            x={pad.left}
            y={Math.min(refTop, refBottom)}
            width={plotW}
            height={Math.abs(refBottom - refTop)}
            fill="#15803d"
            fillOpacity="0.1"
          />
          <text
            x={pad.left + plotW - 4}
            y={Math.min(refTop, refBottom) + 12}
            textAnchor="end"
            fontSize="9"
            fill="#166534"
            fontFamily="JetBrains Mono, monospace"
          >
            {isFr ? 'Normale' : 'Ref'}: {activeMetric.normalMin}–{activeMetric.normalMax}
          </text>

          {/* Axes */}
          <line
            x1={pad.left}
            y1={pad.top + plotH}
            x2={pad.left + plotW}
            y2={pad.top + plotH}
            stroke="#57534E"
            strokeWidth="1"
          />
          <line
            x1={pad.left}
            y1={pad.top}
            x2={pad.left}
            y2={pad.top + plotH}
            stroke="#57534E"
            strokeWidth="1"
          />

          {/* Intervention vertical markers */}
          {timepoints.map((tp, idx) =>
            tp.intervention ? (
              <line
                key={`int-${tp.id}`}
                x1={toX(idx)}
                y1={pad.top}
                x2={toX(idx)}
                y2={pad.top + plotH}
                stroke="#991B1B"
                strokeOpacity="0.35"
                strokeDasharray="3 3"
              />
            ) : null
          )}

          {/* Trend polyline */}
          <polyline
            points={linePoints}
            fill="none"
            stroke="#141413"
            strokeWidth="2"
          />

          {/* Data points */}
          {timepoints.map((tp, idx) => {
            const val = tp.values[activeMetric.key];
            if (typeof val !== 'number') return null;
            const isSelected = idx === activeIndex;
            const isOutOfRange =
              val < activeMetric.normalMin || val > activeMetric.normalMax;
            return (
              <g key={tp.id}>
                <circle
                  cx={toX(idx)}
                  cy={toY(val)}
                  r={isSelected ? 7 : 4.5}
                  fill={isSelected ? '#991B1B' : isOutOfRange ? '#B45309' : '#141413'}
                  stroke="#FAF9F6"
                  strokeWidth="2"
                  className="cursor-pointer"
                  onClick={() => setActiveIndex(idx)}
                  style={
                    reducedMotion
                      ? undefined
                      : { transition: 'r 120ms ease-out' }
                  }
                />
                <text
                  x={toX(idx)}
                  y={pad.top + plotH + 17}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight={isSelected ? '700' : '400'}
                  fill={isSelected ? '#991B1B' : '#57534E'}
                  fontFamily="JetBrains Mono, monospace"
                >
                  {tp.timeLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Timepoint Scrubber */}
      <div className="no-print mt-4 rounded border border-rule bg-paper-warm p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={scrubberId}
            className="font-mono text-xs font-semibold text-ink"
          >
            {isFr ? 'Chronologie' : 'Timeline Scrubber'}:{' '}
            <span className="text-crimson">{activePoint.timeLabel}</span>
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
              className="cursor-pointer rounded border border-rule bg-paper px-2.5 py-1 font-mono text-xs text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← {isFr ? 'Préc.' : 'Prev'}
            </button>
            <button
              type="button"
              disabled={activeIndex === timepoints.length - 1}
              onClick={() =>
                setActiveIndex((i) => Math.min(timepoints.length - 1, i + 1))
              }
              className="cursor-pointer rounded border border-rule bg-paper px-2.5 py-1 font-mono text-xs text-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isFr ? 'Suiv.' : 'Next'} →
            </button>
          </div>
        </div>
        <input
          id={scrubberId}
          type="range"
          min={0}
          max={Math.max(0, timepoints.length - 1)}
          step={1}
          value={activeIndex}
          onChange={(e) => setActiveIndex(Number(e.target.value))}
          aria-valuetext={`${activePoint.timeLabel}: ${activeMetric.label} ${formatValue(activeMetric, activeVal)} ${activeMetric.unit}`}
          className="tic-slider mt-1"
        />
      </div>

      {/* Selected Timepoint Vitals & Labs */}
      <div
        aria-live="polite"
        className="no-print mt-4 grid gap-4 rounded border border-rule bg-paper p-4 md:grid-cols-12"
      >
        <div className="space-y-2 md:col-span-5">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-muted uppercase">
            {isFr ? 'Constantes vitales' : 'Vitals'} · {activePoint.timeLabel}
          </p>
          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            {activePoint.vitals.bp && (
              <div className="rounded bg-paper-warm px-2.5 py-1.5">
                <span className="text-slate-muted">BP </span>
                <strong className="text-ink">{activePoint.vitals.bp}</strong>
              </div>
            )}
            {typeof activePoint.vitals.hr === 'number' && (
              <div className="rounded bg-paper-warm px-2.5 py-1.5">
                <span className="text-slate-muted">HR </span>
                <strong className="text-ink">{activePoint.vitals.hr} bpm</strong>
              </div>
            )}
            {typeof activePoint.vitals.rr === 'number' && (
              <div className="rounded bg-paper-warm px-2.5 py-1.5">
                <span className="text-slate-muted">RR </span>
                <strong className="text-ink">{activePoint.vitals.rr} /min</strong>
              </div>
            )}
            {typeof activePoint.vitals.spo2 === 'number' && (
              <div className="rounded bg-paper-warm px-2.5 py-1.5">
                <span className="text-slate-muted">SpO₂ </span>
                <strong className="text-ink">{activePoint.vitals.spo2}%</strong>
              </div>
            )}
          </div>

          {activePoint.intervention && (
            <div className="rounded border-l-3 border-crimson bg-crimson-soft px-3 py-2 text-xs text-ink">
              <strong className="font-mono text-[10px] tracking-wider text-crimson uppercase">
                {isFr ? 'Intervention' : 'Intervention'}
              </strong>
              <p className="mt-0.5">{activePoint.intervention}</p>
            </div>
          )}
        </div>

        <div className="space-y-2 md:col-span-7">
          <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-muted uppercase">
            {isFr ? 'Bilan biologique' : 'Laboratory Panel'} · {activePoint.timeLabel}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {metrics.map((m) => {
              const v = activePoint.values[m.key];
              const isHigh = typeof v === 'number' && v > m.normalMax;
              const isLow = typeof v === 'number' && v < m.normalMin;
              return (
                <div
                  key={m.key}
                  className={`rounded border px-2.5 py-1.5 font-mono text-xs ${
                    m.key === activeMetric.key
                      ? 'border-crimson bg-paper-warm'
                      : 'border-rule bg-paper'
                  }`}
                >
                  <div className="text-[10px] text-slate-muted">{m.label}</div>
                  <div className="mt-0.5 flex items-baseline justify-between gap-1">
                    <span className="font-bold text-ink">
                      {formatValue(m, v)} {m.unit}
                    </span>
                    {isHigh && (
                      <span className="text-[10px] font-bold text-crimson">HIGH</span>
                    )}
                    {isLow && (
                      <span className="text-[10px] font-bold text-amber-800">LOW</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="pt-1 text-xs leading-relaxed text-slate-muted">
            {activePoint.clinicalNote}
          </p>
        </div>
      </div>

      {/* Static Complete Flowsheet for Academic Print / PDF */}
      <div className="print-only mt-4 overflow-x-auto">
        <p className="mb-2 font-mono text-xs font-semibold uppercase">
          {isFr ? 'Tableau chronologique complet' : 'Complete Clinical Trajectory Flowsheet'}
        </p>
        <table className="w-full border-collapse text-left font-mono text-[10px]">
          <thead>
            <tr className="border-b border-ink">
              <th className="py-1 pr-2">Time</th>
              <th className="py-1 pr-2">Vitals</th>
              {metrics.map((m) => (
                <th key={m.key} className="py-1 pr-2">
                  {m.label} ({m.unit})
                </th>
              ))}
              <th className="py-1">Intervention / Note</th>
            </tr>
          </thead>
          <tbody>
            {timepoints.map((tp) => (
              <tr key={tp.id} className="border-b border-rule align-top">
                <td className="py-1 pr-2 font-semibold">{tp.timeLabel}</td>
                <td className="py-1 pr-2">
                  HR {tp.vitals.hr ?? '—'}, BP {tp.vitals.bp ?? '—'}, RR{' '}
                  {tp.vitals.rr ?? '—'}
                </td>
                {metrics.map((m) => (
                  <td key={m.key} className="py-1 pr-2">
                    {formatValue(m, tp.values[m.key])}
                  </td>
                ))}
                <td className="py-1">
                  {tp.intervention ? `[${tp.intervention}] ` : ''}
                  {tp.clinicalNote}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function LabTrajectoryExplorer(props: LabTrajectoryExplorerProps) {
  return (
    <IslandErrorBoundary
      componentName="LabTrajectoryExplorer"
      fallbackText={props.title}
    >
      <LabTrajectoryExplorerInner {...props} />
    </IslandErrorBoundary>
  );
}

export default LabTrajectoryExplorer;
