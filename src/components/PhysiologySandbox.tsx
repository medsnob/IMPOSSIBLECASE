import { useId, useMemo, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import {
  computeAcidBaseState,
  generateIsoPhCurve,
  type AcidBaseParams,
  type PhysiologyModelId,
} from '@/lib/physiologyModels';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import type { Language } from '@/lib/types';

export interface PhysiologySandboxProps {
  title: string;
  physiologicalQuestion: string;
  modelId: PhysiologyModelId;
  initialParams: AcidBaseParams;
  language?: Language;
}

function PhysiologySandboxInner({
  title,
  physiologicalQuestion,
  initialParams,
  language = 'en',
}: PhysiologySandboxProps) {
  const [params, setParams] = useState<AcidBaseParams>(initialParams);
  const reducedMotion = usePrefersReducedMotion();
  const headingId = useId();
  const hco3Id = useId();
  const paco2Id = useId();
  const naId = useId();
  const clId = useId();

  const isFr = language === 'fr';
  const computed = useMemo(
    () => computeAcidBaseState(params, language),
    [params, language]
  );

  // SVG Coordinate Mapping: x = PaCO2 [12..72], y = HCO3 [4..36]
  const svgW = 540;
  const svgH = 290;
  const pad = { top: 20, right: 24, bottom: 38, left: 46 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const xMin = 12;
  const xMax = 72;
  const yMin = 4;
  const yMax = 36;

  const toX = (paco2: number) =>
    pad.left + ((Math.min(xMax, Math.max(xMin, paco2)) - xMin) / (xMax - xMin)) * plotW;
  const toY = (hco3: number) =>
    pad.top + plotH - ((Math.min(yMax, Math.max(yMin, hco3)) - yMin) / (yMax - yMin)) * plotH;

  const isoCurves = useMemo(() => {
    return [7.1, 7.2, 7.3, 7.4, 7.5].map((phVal) => {
      const pts = generateIsoPhCurve(phVal, xMin, xMax, 30)
        .filter((pt) => pt.hco3 >= yMin && pt.hco3 <= yMax)
        .map((pt) => `${toX(pt.paco2).toFixed(1)},${toY(pt.hco3).toFixed(1)}`)
        .join(' ');
      return { phVal, pts };
    });
  }, []);

  // Winter's compensation polygon for HCO3 in [4..22]
  const wintersPolygon = useMemo(() => {
    const lowerPts: string[] = [];
    const upperPts: string[] = [];
    for (let h = 4; h <= 22; h += 2) {
      const minP = Math.max(xMin, 1.5 * h + 8 - 2);
      const maxP = Math.min(xMax, 1.5 * h + 8 + 2);
      lowerPts.push(`${toX(minP).toFixed(1)},${toY(h).toFixed(1)}`);
      upperPts.unshift(`${toX(maxP).toFixed(1)},${toY(h).toFixed(1)}`);
    }
    return [...lowerPts, ...upperPts].join(' ');
  }, []);

  const currentX = toX(params.paco2);
  const currentY = toY(params.hco3);

  const badgeStyles = {
    normal: 'border-emerald-700/35 bg-emerald-50 text-emerald-900',
    abnormal: 'border-amber-700/40 bg-amber-50 text-amber-950',
    critical: 'border-crimson/45 bg-crimson-soft text-crimson',
  };

  return (
    <section
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule bg-paper p-5 font-sans shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-3">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
            {isFr ? 'Simulateur Physiopathologique' : 'Physiology Sandbox'}
          </span>
          <h3 id={headingId} className="mt-1 font-serif text-xl font-semibold text-ink">
            {title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setParams(initialParams)}
          className="no-print cursor-pointer rounded border border-rule bg-paper-warm px-2.5 py-1 font-mono text-[11px] text-slate-muted hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-crimson"
        >
          {isFr ? 'Réinitialiser aux valeurs initiales' : 'Reset to Admission Baseline'}
        </button>
      </div>

      <p className="mt-3 rounded bg-paper-warm px-3.5 py-2.5 text-sm text-ink">
        <strong className="font-semibold text-crimson">
          {isFr ? 'Question physiologique : ' : 'Physiological Question: '}
        </strong>
        {physiologicalQuestion}
      </p>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="no-print space-y-4 lg:col-span-5">
          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={hco3Id} className="text-ink">
                {isFr ? 'Bicarbonate sérique (HCO₃⁻)' : 'Serum Bicarbonate (HCO₃⁻)'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.hco3} mEq/L
              </span>
            </div>
            <input
              id={hco3Id}
              type="range"
              min={4}
              max={34}
              step={1}
              value={params.hco3}
              onChange={(e) => setParams((p) => ({ ...p, hco3: Number(e.target.value) }))}
              className="tic-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={paco2Id} className="text-ink">
                {isFr ? 'PaCO₂ artérielle' : 'Arterial PaCO₂'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.paco2} mmHg
              </span>
            </div>
            <input
              id={paco2Id}
              type="range"
              min={12}
              max={70}
              step={1}
              value={params.paco2}
              onChange={(e) => setParams((p) => ({ ...p, paco2: Number(e.target.value) }))}
              className="tic-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={naId} className="text-ink">
                {isFr ? 'Sodium sérique (Na⁺)' : 'Serum Sodium (Na⁺)'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.na} mEq/L
              </span>
            </div>
            <input
              id={naId}
              type="range"
              min={122}
              max={154}
              step={1}
              value={params.na}
              onChange={(e) => setParams((p) => ({ ...p, na: Number(e.target.value) }))}
              className="tic-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={clId} className="text-ink">
                {isFr ? 'Chlorure sérique (Cl⁻)' : 'Serum Chloride (Cl⁻)'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.cl} mEq/L
              </span>
            </div>
            <input
              id={clId}
              type="range"
              min={86}
              max={118}
              step={1}
              value={params.cl}
              onChange={(e) => setParams((p) => ({ ...p, cl: Number(e.target.value) }))}
              className="tic-slider"
            />
          </div>
        </div>

        {/* SVG Chart & Live Readouts */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded border border-rule bg-paper-warm/50 p-3">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label={
                isFr
                  ? `Diagramme acido-basique PaCO2 versus HCO3 : ${computed.summaryText}`
                  : `Acid-Base Nomogram of PaCO2 versus HCO3: ${computed.summaryText}`
              }
              className="h-auto w-full"
            >
              {/* Normal arterial zone box */}
              <rect
                x={toX(35)}
                y={toY(26)}
                width={toX(45) - toX(35)}
                height={toY(22) - toY(26)}
                fill="#15803d"
                fillOpacity="0.09"
                stroke="#15803d"
                strokeOpacity="0.45"
                strokeDasharray="3 2"
              />

              {/* Winter's compensation band */}
              <polygon
                points={wintersPolygon}
                fill="#991B1B"
                fillOpacity="0.1"
                stroke="#991B1B"
                strokeOpacity="0.35"
                strokeWidth="1"
              />

              {/* Iso-pH curves */}
              {isoCurves.map((curve) => (
                <g key={curve.phVal}>
                  <polyline
                    points={curve.pts}
                    fill="none"
                    stroke={curve.phVal === 7.4 ? '#141413' : '#A8A29E'}
                    strokeWidth={curve.phVal === 7.4 ? 1.3 : 0.9}
                    strokeDasharray={curve.phVal === 7.4 ? undefined : '4 3'}
                  />
                </g>
              ))}

              {/* Axes */}
              <line
                x1={pad.left}
                y1={pad.top + plotH}
                x2={pad.left + plotW}
                y2={pad.top + plotH}
                stroke="#57534E"
                strokeWidth="1.2"
              />
              <line
                x1={pad.left}
                y1={pad.top}
                x2={pad.left}
                y2={pad.top + plotH}
                stroke="#57534E"
                strokeWidth="1.2"
              />

              {/* X ticks */}
              {[15, 25, 35, 45, 55, 65].map((tick) => (
                <g key={tick}>
                  <line
                    x1={toX(tick)}
                    y1={pad.top + plotH}
                    x2={toX(tick)}
                    y2={pad.top + plotH + 4}
                    stroke="#57534E"
                  />
                  <text
                    x={toX(tick)}
                    y={pad.top + plotH + 16}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#57534E"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tick}
                  </text>
                </g>
              ))}

              {/* Y ticks */}
              {[8, 14, 20, 26, 32].map((tick) => (
                <g key={tick}>
                  <line
                    x1={pad.left - 4}
                    y1={toY(tick)}
                    x2={pad.left}
                    y2={toY(tick)}
                    stroke="#57534E"
                  />
                  <text
                    x={pad.left - 8}
                    y={toY(tick) + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="#57534E"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tick}
                  </text>
                </g>
              ))}

              {/* Axis labels */}
              <text
                x={pad.left + plotW / 2}
                y={svgH - 5}
                textAnchor="middle"
                fontSize="10.5"
                fill="#141413"
                fontFamily="Inter, sans-serif"
              >
                PaCO₂ (mmHg)
              </text>
              <text
                x={14}
                y={pad.top + plotH / 2}
                textAnchor="middle"
                fontSize="10.5"
                fill="#141413"
                fontFamily="Inter, sans-serif"
                transform={`rotate(-90 14 ${pad.top + plotH / 2})`}
              >
                HCO₃⁻ (mEq/L)
              </text>

              {/* Winter's legend tag */}
              <text
                x={toX(20)}
                y={toY(7)}
                fontSize="9.5"
                fill="#991B1B"
                fontFamily="Inter, sans-serif"
              >
                {isFr ? 'Zone de Winter' : "Winter's Band"}
              </text>

              {/* Live Patient Point */}
              <circle
                cx={currentX}
                cy={currentY}
                r={7}
                fill="#991B1B"
                stroke="#FAF9F6"
                strokeWidth="2"
                style={
                  reducedMotion
                    ? undefined
                    : { transition: 'cx 120ms ease-out, cy 120ms ease-out' }
                }
              />
            </svg>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {computed.readouts.map((r) => (
              <div
                key={r.label}
                className={`rounded border px-3 py-2 ${badgeStyles[r.status]}`}
              >
                <div className="text-[11px] font-medium opacity-85">{r.label}</div>
                <div className="mt-0.5 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-base font-bold">
                    {r.value} {r.unit}
                  </span>
                  <span className="font-mono text-[10px] opacity-75">
                    {r.referenceRange}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <p
            aria-live="polite"
            className="rounded border border-rule bg-paper-warm px-3.5 py-2.5 text-xs leading-relaxed text-ink"
          >
            {computed.summaryText}
          </p>
        </div>
      </div>

      {/* Static print summary */}
      <div className="print-only mt-4 border-t border-rule pt-3 text-xs">
        <p className="font-mono font-semibold uppercase">
          {isFr ? 'Paramètres de référence (Impression)' : 'Baseline Model State (Print Summary)'}
        </p>
        <p className="mt-1">
          HCO₃⁻: {params.hco3} mEq/L · PaCO₂: {params.paco2} mmHg · Na⁺: {params.na} mEq/L · Cl⁻:{' '}
          {params.cl} mEq/L — {computed.summaryText}
        </p>
      </div>
    </section>
  );
}

export function PhysiologySandbox(props: PhysiologySandboxProps) {
  return (
    <IslandErrorBoundary componentName="PhysiologySandbox" fallbackText={props.title}>
      <PhysiologySandboxInner {...props} />
    </IslandErrorBoundary>
  );
}

export default PhysiologySandbox;
