import { useId, useMemo, useState } from 'react';
import { IslandErrorBoundary } from './IslandErrorBoundary';
import {
  computeAcidBaseState,
  computeHypothermiaCmro2State,
  generateCmro2Curve,
  generateIsoPhCurve,
  type AcidBaseParams,
  type HypothermiaCmro2Params,
  type HypothermiaReferenceMarker,
} from '@/lib/physiologyModels';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import type { Language } from '@/lib/types';

export interface AcidBaseSandboxProps {
  title: string;
  physiologicalQuestion: string;
  modelId: 'acid-base-hagma';
  initialParams: AcidBaseParams;
  language?: Language;
}

export interface HypothermiaSandboxProps {
  title: string;
  physiologicalQuestion: string;
  modelId: 'hypothermia-cmro2';
  initialParams: HypothermiaCmro2Params;
  referenceMarkers?: HypothermiaReferenceMarker[];
  language?: Language;
}

export type PhysiologySandboxProps = AcidBaseSandboxProps | HypothermiaSandboxProps;

const BADGE_STYLES = {
  normal: 'border-emerald-700/35 bg-emerald-50 text-emerald-900',
  abnormal: 'border-amber-700/40 bg-amber-50 text-amber-950',
  critical: 'border-crimson/45 bg-crimson-soft text-crimson',
};

function AcidBaseSandboxView({
  title,
  physiologicalQuestion,
  initialParams,
  language = 'en',
}: AcidBaseSandboxProps) {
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
                className={`rounded border px-3 py-2 ${BADGE_STYLES[r.status]}`}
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

function HypothermiaSandboxView({
  title,
  physiologicalQuestion,
  initialParams,
  referenceMarkers = [],
  language = 'en',
}: HypothermiaSandboxProps) {
  const [params, setParams] = useState<HypothermiaCmro2Params>(initialParams);
  const reducedMotion = usePrefersReducedMotion();
  const headingId = useId();
  const tempId = useId();
  const q10Id = useId();
  const normId = useId();
  const arrestId = useId();

  const isFr = language === 'fr';
  const computed = useMemo(
    () => computeHypothermiaCmro2State(params, language),
    [params, language]
  );

  // SVG Coordinate Mapping: x = Core Temp [10..37 °C], y = Relative CMR_O2 [0..100 %]
  const svgW = 540;
  const svgH = 290;
  const pad = { top: 20, right: 24, bottom: 38, left: 48 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const xMin = 10;
  const xMax = 37;
  const yMin = 0;
  const yMax = 100;

  const toX = (tempC: number) =>
    pad.left + ((Math.min(xMax, Math.max(xMin, tempC)) - xMin) / (xMax - xMin)) * plotW;
  const toY = (pct: number) =>
    pad.top + plotH - ((Math.min(yMax, Math.max(yMin, pct)) - yMin) / (yMax - yMin)) * plotH;

  // Shaded physiological Q10 sensitivity band (Q10 = 2.0 to Q10 = 3.0)
  const sensitivityBandPolygon = useMemo(() => {
    const lowQ = generateCmro2Curve(2.0, xMin, xMax, 36);
    const highQ = generateCmro2Curve(3.0, xMin, xMax, 36);
    const upperPts = lowQ.map(
      (pt) => `${toX(pt.tempC).toFixed(1)},${toY(pt.cmro2Pct).toFixed(1)}`
    );
    const lowerPts = [...highQ]
      .reverse()
      .map((pt) => `${toX(pt.tempC).toFixed(1)},${toY(pt.cmro2Pct).toFixed(1)}`);
    return [...upperPts, ...lowerPts].join(' ');
  }, []);

  const activeCurvePts = useMemo(() => {
    return generateCmro2Curve(params.q10, xMin, xMax, 40)
      .map((pt) => `${toX(pt.tempC).toFixed(1)},${toY(pt.cmro2Pct).toFixed(1)}`)
      .join(' ');
  }, [params.q10]);

  const currentX = toX(params.coreTempC);
  const currentY = toY(computed.cmro2Pct);

  return (
    <section
      aria-labelledby={headingId}
      className="tic-card my-8 rounded border border-rule bg-paper p-5 font-sans shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-rule pb-3">
        <div>
          <span className="font-mono text-[11px] font-semibold tracking-widest text-crimson uppercase">
            {isFr ? 'Simulateur Physiopathologique · Hypothermie' : 'Physiology Sandbox · Hypothermia'}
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
              <label htmlFor={tempId} className="text-ink">
                {isFr ? 'Température centrale' : 'Core Temperature'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.coreTempC.toFixed(1)} °C
              </span>
            </div>
            <input
              id={tempId}
              type="range"
              min={10}
              max={37}
              step={0.1}
              value={params.coreTempC}
              onChange={(e) =>
                setParams((p) => ({ ...p, coreTempC: Number(e.target.value) }))
              }
              className="tic-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={q10Id} className="text-ink">
                {isFr ? 'Coefficient Q₁₀ cérébral' : 'Cerebral Q₁₀ Coefficient'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.q10.toFixed(1)}
              </span>
            </div>
            <input
              id={q10Id}
              type="range"
              min={2.0}
              max={3.0}
              step={0.1}
              value={params.q10}
              onChange={(e) =>
                setParams((p) => ({ ...p, q10: Number(e.target.value) }))
              }
              className="tic-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={normId} className="text-ink">
                {isFr
                  ? 'Tolérance normothermique (37 °C)'
                  : 'Normothermic Tolerance (37 °C)'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.normothermicToleranceMin.toFixed(1)} min
              </span>
            </div>
            <input
              id={normId}
              type="range"
              min={3.0}
              max={6.0}
              step={0.5}
              value={params.normothermicToleranceMin}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  normothermicToleranceMin: Number(e.target.value),
                }))
              }
              className="tic-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium">
              <label htmlFor={arrestId} className="text-ink">
                {isFr ? 'Durée d’arrêt modélisée' : 'Modeled Circulatory Arrest'}
              </label>
              <span className="font-mono font-semibold text-ink">
                {params.arrestDurationMin} min
              </span>
            </div>
            <input
              id={arrestId}
              type="range"
              min={0}
              max={180}
              step={5}
              value={params.arrestDurationMin}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  arrestDurationMin: Number(e.target.value),
                }))
              }
              className="tic-slider"
            />
          </div>
        </div>

        {/* SVG Curve & Live Readouts */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded border border-rule bg-paper-warm/50 p-3">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              role="img"
              aria-label={
                isFr
                  ? `Courbe CMR_O2 versus température centrale : ${computed.summaryText}`
                  : `CMR_O2 versus Core Temperature curve: ${computed.summaryText}`
              }
              className="h-auto w-full"
            >
              {/* HT IV (<24 C) & HT III (24-28 C) threshold bands */}
              <rect
                x={toX(10)}
                y={pad.top}
                width={toX(24) - toX(10)}
                height={plotH}
                fill="#991B1B"
                fillOpacity="0.06"
              />
              <rect
                x={toX(24)}
                y={pad.top}
                width={toX(28) - toX(24)}
                height={plotH}
                fill="#B45309"
                fillOpacity="0.06"
              />

              {/* Q10 = 2.0..3.0 sensitivity envelope */}
              <polygon
                points={sensitivityBandPolygon}
                fill="#141413"
                fillOpacity="0.08"
              />

              {/* Swiss HT IV / HT III vertical boundaries */}
              {[24, 28].map((tBoundary) => (
                <g key={tBoundary}>
                  <line
                    x1={toX(tBoundary)}
                    y1={pad.top}
                    x2={toX(tBoundary)}
                    y2={pad.top + plotH}
                    stroke="#57534E"
                    strokeOpacity="0.45"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={toX(tBoundary) - 3}
                    y={pad.top + 12}
                    textAnchor="end"
                    fontSize="9"
                    fill="#57534E"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {tBoundary === 24 ? 'HT IV (<24°C)' : 'HT III (<28°C)'}
                  </text>
                </g>
              ))}

              {/* Optional author-supplied reference temperature markers */}
              {referenceMarkers.map((marker) => (
                <g key={`${marker.tempC}-${marker.label}`}>
                  <line
                    x1={toX(marker.tempC)}
                    y1={pad.top + 18}
                    x2={toX(marker.tempC)}
                    y2={pad.top + plotH}
                    stroke="#991B1B"
                    strokeOpacity="0.5"
                    strokeDasharray="2 2"
                  />
                  <text
                    x={toX(marker.tempC) + 3}
                    y={pad.top + 28}
                    textAnchor="start"
                    fontSize="9"
                    fill="#991B1B"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {marker.label}
                  </text>
                </g>
              ))}

              {/* Active Q10 exponential curve */}
              <polyline
                points={activeCurvePts}
                fill="none"
                stroke="#141413"
                strokeWidth="2"
              />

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
              {[10, 14, 18, 22, 26, 30, 34, 37].map((tick) => (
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
                    {tick}°
                  </text>
                </g>
              ))}

              {/* Y ticks */}
              {[0, 25, 50, 75, 100].map((tick) => (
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
                    {tick}%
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
                {isFr ? 'Température centrale (°C)' : 'Core Temperature (°C)'}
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
                CMR_O₂ (% of 37°C)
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
                className={`rounded border px-3 py-2 ${BADGE_STYLES[r.status]}`}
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
          T_core: {params.coreTempC.toFixed(1)} °C · Q₁₀: {params.q10.toFixed(1)} ·
          Normothermic tolerance: {params.normothermicToleranceMin.toFixed(1)} min ·
          Modeled arrest: {params.arrestDurationMin} min — {computed.summaryText}
        </p>
      </div>
    </section>
  );
}

function PhysiologySandboxInner(props: PhysiologySandboxProps) {
  if (props.modelId === 'hypothermia-cmro2') {
    return <HypothermiaSandboxView {...props} />;
  }
  return <AcidBaseSandboxView {...props} />;
}

export function PhysiologySandbox(props: PhysiologySandboxProps) {
  return (
    <IslandErrorBoundary componentName="PhysiologySandbox" fallbackText={props.title}>
      <PhysiologySandboxInner {...props} />
    </IslandErrorBoundary>
  );
}

export default PhysiologySandbox;
