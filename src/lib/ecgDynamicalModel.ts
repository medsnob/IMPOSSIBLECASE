/**
 * Clean-room TypeScript implementation of the 3-state dynamical ECG model:
 *   McSharry PE, Clifford GD, Tarassenko L, Smith LA.
 *   "A dynamical model for generating synthetic electrocardiogram signals."
 *   IEEE Trans Biomed Eng. 2003;50(3):289-294.
 *
 * Provenance & License Note:
 * Written clean-room from the published differential equations for MIT / repo-compatible
 * use (NOT derived from PhysioNet's GPL-3.0 `ecgsyn` reference C/MATLAB code).
 * Intended for deterministic conceptual/synthetic waveform generation.
 */

export interface EcgWaveComponent {
  /** Angular position along the unit limit cycle in radians (-pi, pi] */
  theta: number;
  /** Amplitude coefficient (signed) */
  a: number;
  /** Gaussian angular width (radians) */
  b: number;
}

export interface McSharryParams {
  samplingRateHz: number;
  durationSec: number;
  warmupSec: number;
  meanHrBpm: number;
  hrStdBpm: number;
  lfFreqHz: number;
  hfFreqHz: number;
  lfSigmaHz: number;
  hfSigmaHz: number;
  lfHfRatio: number;
  respFreqHz: number;
  respWanderMv: number;
  baselineRestoreRate: number;
  targetRPeakMv: number;
  seed: number;
  waves: readonly EcgWaveComponent[];
}

export interface GeneratedWaveform {
  samplingRateHz: number;
  durationSec: number;
  samplesMv: number[];
  provenance: 'synthetic-dynamical-model';
  modelCitation: string;
}

export interface SvgPathOptions {
  xStart: number;
  xEnd: number;
  yMin: number;
  yMax: number;
  baselineY: number;
  pxPerMv?: number;
  buckets?: number;
  /** Optional Ramer-Douglas-Peucker perpendicular tolerance in SVG px to remove redundant collinear vertices. */
  simplifyTolerancePx?: number;
}

export interface SvgPathResult {
  d: string;
  pointCount: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minMv: number;
  maxMv: number;
}

export const DEFAULT_MCSHARRY_PARAMS: McSharryParams = {
  samplingRateHz: 500,
  durationSec: 4.0,
  warmupSec: 1.0,
  meanHrBpm: 72,
  hrStdBpm: 3.2,
  lfFreqHz: 0.1,
  hfFreqHz: 0.25,
  lfSigmaHz: 0.015,
  hfSigmaHz: 0.015,
  lfHfRatio: 0.5,
  respFreqHz: 0.24,
  respWanderMv: 0.028,
  baselineRestoreRate: 5.5,
  targetRPeakMv: 1.24,
  seed: 2026001,
  // Lead V5-like morphology: upright P (~0.14 mV), flat PR, small Q (~-0.10 mV),
  // sharp narrow R (~1.24 mV), crisp S (~-0.24 mV), clean J-point/isoelectric ST,
  // and asymmetric upright T (~0.30 mV; slower rise, faster descent).
  waves: [
    { theta: -1.18, a: 0.96, b: 0.145 },  // P wave (~156 ms pre-R, ~75 ms duration)
    { theta: -0.155, a: -9.0, b: 0.044 }, // Small septal Q deflection
    { theta: 0.0, a: 54.0, b: 0.056 },    // Sharp narrow R peak (~50 ms)
    { theta: 0.16, a: -10.5, b: 0.048 },  // Crisp S nadir (~-0.24 mV)
    { theta: 1.26, a: 0.34, b: 0.25 },    // T wave gradual ascending shoulder
    { theta: 1.60, a: 1.15, b: 0.165 },   // T wave peak (~0.28 mV) & cleaner descent
  ],
};

/** Deterministic Mulberry32 PRNG in [0, 1). */
export function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapToPi(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  return a;
}

/**
 * Generates a realistic RR-interval time series via inverse-DFT synthesis from
 * a bimodal LF (Mayer wave) + HF (respiratory sinus arrhythmia) power spectrum.
 */
export function generateRrSeries(params: McSharryParams, totalTimeSec: number): number[] {
  const rand = createPrng(params.seed);
  const dtSpectrum = 0.25; // 4 Hz spectral grid
  const nFreq = Math.max(64, Math.ceil((totalTimeSec + 4) / dtSpectrum));
  const rrMean = 60 / params.meanHrBpm;
  const rrStd = (60 / (params.meanHrBpm - params.hrStdBpm) - 60 / (params.meanHrBpm + params.hrStdBpm)) * 0.5;

  const df = 1 / (nFreq * dtSpectrum);
  const sigma1Sq = 2 * params.lfSigmaHz * params.lfSigmaHz;
  const sigma2Sq = 2 * params.hfSigmaHz * params.hfSigmaHz;
  const ampScale1 = params.lfHfRatio;
  const ampScale2 = 1.0;

  const coeffs: Array<{ freq: number; amp: number; phase: number }> = [];
  let powerSum = 0;

  for (let k = 1; k < Math.floor(nFreq / 2); k++) {
    const f = k * df;
    if (f > 0.55) break;
    const g1 = ampScale1 * Math.exp(-((f - params.lfFreqHz) ** 2) / sigma1Sq);
    const g2 = ampScale2 * Math.exp(-((f - params.hfFreqHz) ** 2) / sigma2Sq);
    const power = g1 + g2;
    if (power > 1e-6) {
      powerSum += power;
      coeffs.push({
        freq: f,
        amp: Math.sqrt(power),
        phase: rand() * 2 * Math.PI,
      });
    }
  }

  const norm = powerSum > 0 ? rrStd / Math.sqrt(powerSum * 0.5) : 0;
  const rrList: number[] = [];
  let elapsed = 0;

  while (elapsed < totalTimeSec + 2.0) {
    let mod = 0;
    for (const c of coeffs) {
      mod += c.amp * Math.cos(2 * Math.PI * c.freq * elapsed + c.phase);
    }
    const rr = Math.min(1.35, Math.max(0.55, rrMean + norm * mod));
    rrList.push(rr);
    elapsed += rr;
  }

  return rrList;
}

/** Bounded memoization cache so ODE/signal synthesis is precomputed once per parameter signature. */
const MAX_WAVEFORM_CACHE = 24;
const waveformCache = new Map<string, GeneratedWaveform>();

function cachedWaveform(key: string, compute: () => GeneratedWaveform): GeneratedWaveform {
  const hit = waveformCache.get(key);
  if (hit) return hit;
  const computed = compute();
  if (waveformCache.size >= MAX_WAVEFORM_CACHE) {
    const oldest = waveformCache.keys().next().value;
    if (oldest !== undefined) waveformCache.delete(oldest);
  }
  waveformCache.set(key, computed);
  return computed;
}

/**
 * Integrates the 3-state McSharry–Clifford ODE system using classical 4th-order Runge-Kutta (RK4).
 * Results are memoized by parameter signature so repeated callers read precomputed sample arrays.
 */
export function generateSinusEcgMcSharry(
  overrides: Partial<McSharryParams> = {},
): GeneratedWaveform {
  const params: McSharryParams = {
    ...DEFAULT_MCSHARRY_PARAMS,
    ...overrides,
    waves: overrides.waves ?? DEFAULT_MCSHARRY_PARAMS.waves,
  };
  return cachedWaveform(`mcsharry:${JSON.stringify(params)}`, () => {

  const fs = params.samplingRateHz;
  const dt = 1 / fs;
  const totalTimeSec = params.warmupSec + params.durationSec;
  const totalSamples = Math.round(totalTimeSec * fs);
  const warmupSamples = Math.round(params.warmupSec * fs);
  const outSamples = Math.round(params.durationSec * fs);

  const rrSeries = generateRrSeries(params, totalTimeSec);
  const rrCumulative: number[] = new Array(rrSeries.length);
  let acc = 0;
  for (let i = 0; i < rrSeries.length; i++) {
    acc += rrSeries[i];
    rrCumulative[i] = acc;
  }

  let beatIdx = 0;
  const angularFreqAt = (t: number): number => {
    while (beatIdx < rrCumulative.length - 1 && t > rrCumulative[beatIdx]) {
      beatIdx++;
    }
    const rr = rrSeries[beatIdx] ?? 60 / params.meanHrBpm;
    return (2 * Math.PI) / rr;
  };

  // Internal ODE baseline scale: integrate z with mild damping, then calibrate peak to targetRPeakMv
  const z0At = (t: number): number => 0.002 * Math.sin(2 * Math.PI * params.respFreqHz * t);

  const derivatives = (
    t: number,
    x: number,
    y: number,
    z: number,
  ): [number, number, number] => {
    const r = Math.hypot(x, y);
    const alpha = 1 - r;
    const omega = angularFreqAt(t);
    const theta = Math.atan2(y, x);

    const dx = alpha * x - omega * y;
    const dy = alpha * y + omega * x;

    let dz = -params.baselineRestoreRate * (z - z0At(t));
    for (let i = 0; i < params.waves.length; i++) {
      const w = params.waves[i];
      const dTheta = wrapToPi(theta - w.theta);
      const bSq = w.b * w.b;
      dz -= w.a * dTheta * Math.exp(-(dTheta * dTheta) / (2 * bSq));
    }

    return [dx, dy, dz];
  };

  // Start near -pi/2 (before P wave) on the unit circle
  let x = 0;
  let y = -1;
  let z = 0;

  const rawZ: number[] = [];

  for (let step = 0; step < totalSamples; step++) {
    const t = step * dt;
    if (step >= warmupSamples) {
      rawZ.push(z);
    }

    const [k1x, k1y, k1z] = derivatives(t, x, y, z);
    const [k2x, k2y, k2z] = derivatives(
      t + 0.5 * dt,
      x + 0.5 * dt * k1x,
      y + 0.5 * dt * k1y,
      z + 0.5 * dt * k1z,
    );
    const [k3x, k3y, k3z] = derivatives(
      t + 0.5 * dt,
      x + 0.5 * dt * k2x,
      y + 0.5 * dt * k2y,
      z + 0.5 * dt * k2z,
    );
    const [k4x, k4y, k4z] = derivatives(
      t + dt,
      x + dt * k3x,
      y + dt * k3y,
      z + dt * k3z,
    );

    x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    z += (dt / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);
  }

  // Estimate isoelectric TP/PR baseline (around the 42nd percentile of the quiet cycle)
  const sorted = [...rawZ].sort((a, b) => a - b);
  const isoApprox = sorted[Math.floor(sorted.length * 0.42)] ?? 0;
  let maxAboveIso = 1e-6;
  for (const val of rawZ) {
    if (val - isoApprox > maxAboveIso) {
      maxAboveIso = val - isoApprox;
    }
  }

  const mvScale = params.targetRPeakMv / maxAboveIso;
  const samplesMv: number[] = new Array(Math.min(outSamples, rawZ.length));
  for (let i = 0; i < samplesMv.length; i++) {
    const tOut = i * dt;
    const wander = params.respWanderMv * Math.sin(2 * Math.PI * params.respFreqHz * tOut + 0.4);
    const mv = (rawZ[i] - isoApprox) * mvScale + wander;
    samplesMv[i] = Number.isFinite(mv) ? mv : 0;
  }

  return {
    samplingRateHz: fs,
    durationSec: params.durationSec,
    samplesMv,
    provenance: 'synthetic-dynamical-model',
    modelCitation: 'McSharry PE et al., IEEE Trans Biomed Eng 2003;50(3):289-294',
  };
  });
}

/** Simple deterministic zero-phase-like 2nd-order Butterworth biquad filter (forward + backward pass). */
function biquadFilter(
  input: readonly number[],
  b0: number,
  b1: number,
  b2: number,
  a1: number,
  a2: number,
): number[] {
  const forward = (arr: readonly number[]): number[] => {
    const out = new Array<number>(arr.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    for (let i = 0; i < arr.length; i++) {
      const x0 = arr[i];
      const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      out[i] = y0;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = y0;
    }
    return out;
  };

  const f = forward(input);
  const rev = [...f].reverse();
  const b = forward(rev);
  return b.reverse();
}

function lowpass2(input: readonly number[], fs: number, cutoffHz: number): number[] {
  const w0 = (2 * Math.PI * cutoffHz) / fs;
  const cosW = Math.cos(w0);
  const alpha = Math.sin(w0) / Math.SQRT2;
  const a0 = 1 + alpha;
  return biquadFilter(
    input,
    (1 - cosW) / (2 * a0),
    (1 - cosW) / a0,
    (1 - cosW) / (2 * a0),
    (-2 * cosW) / a0,
    (1 - alpha) / a0,
  );
}

function highpass2(input: readonly number[], fs: number, cutoffHz: number): number[] {
  const w0 = (2 * Math.PI * cutoffHz) / fs;
  const cosW = Math.cos(w0);
  const alpha = Math.sin(w0) / Math.SQRT2;
  const a0 = 1 + alpha;
  return biquadFilter(
    input,
    (1 + cosW) / (2 * a0),
    -(1 + cosW) / a0,
    (1 + cosW) / (2 * a0),
    (-2 * cosW) / a0,
    (1 - alpha) / a0,
  );
}

/**
 * Panel A: Synthesizes non-stationary single-lead shivering/EMG artifact:
 * - Band-limited EMG bursts (20–150 Hz) with non-stationary envelope modulation
 * - Low-frequency baseline wander (0.15–0.5 Hz)
 * - Irregular electrode/motion spikes
 * Never uniform sawtooth teeth.
 */
export function generateSingleLeadArtifactTrace(
  samplingRateHz = 500,
  durationSec = 4.0,
  seed = 2026101,
): GeneratedWaveform {
  return cachedWaveform(`artifact:${samplingRateHz}:${durationSec}:${seed}`, () => {
  const rand = createPrng(seed);
  const n = Math.round(samplingRateHz * durationSec);
  const dt = 1 / samplingRateHz;

  // White noise source -> bandpass 20–150 Hz
  const white = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    white[i] = rand() * 2 - 1;
  }
  const emgBand = highpass2(lowpass2(white, samplingRateHz, 150), samplingRateHz, 20);

  // Non-stationary tremor burst centers & widths (moments of heavy shivering + brief partial lulls)
  const bursts = [
    { center: 0.42, sigma: 0.24, gain: 1.05 },
    { center: 1.18, sigma: 0.28, gain: 0.72 },
    { center: 1.96, sigma: 0.22, gain: 1.18 },
    { center: 2.74, sigma: 0.31, gain: 0.64 },
    { center: 3.48, sigma: 0.25, gain: 1.12 },
  ];

  // Irregular transient electrode/shiver spikes
  const spikes = [
    { t: 0.36, amp: 0.72, tau: 0.011 },
    { t: 0.94, amp: -0.68, tau: 0.009 },
    { t: 1.88, amp: 0.85, tau: 0.012 },
    { t: 2.09, amp: -0.78, tau: 0.01 },
    { t: 3.31, amp: 0.74, tau: 0.01 },
    { t: 3.63, amp: -0.62, tau: 0.013 },
  ];

  // Subtle buried underlying sinus R-spike hint (attenuated/masked beneath noise)
  const baseSinus = generateSinusEcgMcSharry({
    samplingRateHz,
    durationSec,
    meanHrBpm: 88,
    targetRPeakMv: 0.26,
    seed: seed + 17,
  }).samplesMv;

  const samplesMv = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const t = i * dt;

    // 0.15–0.5 Hz baseline wander
    const wander =
      0.16 * Math.sin(2 * Math.PI * 0.22 * t + 0.5) +
      0.11 * Math.sin(2 * Math.PI * 0.41 * t - 0.8);

    // Non-stationary EMG burst envelope
    let env = 0.22;
    for (const b of bursts) {
      const d = (t - b.center) / b.sigma;
      env += b.gain * Math.exp(-0.5 * d * d);
    }
    // Add synthetic low-frequency shivering tremor amplitude ripple for visual non-stationarity
    const tremorCarrier = 0.24 * Math.sin(2 * Math.PI * 8.4 * t + 0.6 * Math.sin(2 * Math.PI * 1.3 * t));

    let spikeVal = 0;
    for (const sp of spikes) {
      const d = (t - sp.t) / sp.tau;
      if (Math.abs(d) < 4) {
        spikeVal += sp.amp * Math.exp(-0.5 * d * d);
      }
    }

    const mv = wander + env * (2.6 * emgBand[i] + 0.45 * tremorCarrier) + spikeVal + 0.35 * baseSinus[i];
    samplesMv[i] = Number.isFinite(mv) ? mv : 0;
  }

  return {
    samplingRateHz,
    durationSec,
    samplesMv,
    provenance: 'synthetic-dynamical-model',
    modelCitation: 'Non-stationary band-limited EMG tremor (20-150 Hz) + 0.15-0.5 Hz wander',
  };
  });
}

/**
 * Panel B Lead V1: Fast irregular polymorphic ventricular-tachycardia-like waveform (~195-255 /min)
 * synthesized from discrete irregular ventricular complexes with beat-to-beat QRS-axis rotation
 * (drifting positive, biphasic, and negative deflections), variable cycle intervals and widths,
 * and slow spindle/torsion amplitude modulation.
 */
export function generateFastPolymorphicTrace(
  samplingRateHz = 500,
  durationSec = 4.0,
  seed = 2026202,
): GeneratedWaveform {
  return cachedWaveform(`poly:${samplingRateHz}:${durationSec}:${seed}`, () => {
  const rand = createPrng(seed);
  const n = Math.round(samplingRateHz * durationSec);
  const dt = 1 / samplingRateHz;

  // Build discrete polymorphic complexes with variable cycle lengths (235-315 ms -> ~190-255 /min)
  interface PolyBeat {
    tPeak: number;
    width: number;
    axisAngle: number;
    amp: number;
    skew: number;
  }

  const beats: PolyBeat[] = [];
  let cursor = 0.08;
  let axisAngle = 0.25;
  while (cursor < durationSec + 0.35) {
    const cycleSec = 0.235 + rand() * 0.075; // ~194 to 255 /min irregular intervals
    const width = 0.052 + rand() * 0.022;    // beat-to-beat complex width variation
    // Torsades / polymorphic axis twist across beats
    axisAngle += 0.42 + (rand() - 0.35) * 0.38;
    const spindle =
      0.74 +
      0.24 * Math.sin(2 * Math.PI * 0.43 * cursor + 0.3) +
      0.12 * Math.cos(2 * Math.PI * 0.89 * cursor - 0.6);
    const amp = spindle * (0.85 + rand() * 0.32);
    const skew = 0.26 + rand() * 0.28;
    beats.push({ tPeak: cursor, width, axisAngle, amp, skew });
    cursor += cycleSec;
  }

  const samplesMv = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    const t = i * dt;
    let val = 0.055 * Math.sin(2 * Math.PI * 0.26 * t + 1.1); // subtle respiratory wander

    for (let b = 0; b < beats.length; b++) {
      const beat = beats[b];
      const u = (t - beat.tPeak) / beat.width;
      if (Math.abs(u) > 3.6) continue;

      const env = Math.exp(-0.5 * u * u);
      // Mix monophasic (cos) and biphasic (sin/derivative) lobes to rotate QRS axis smoothly beat-to-beat
      const mono = Math.cos(beat.axisAngle) * env;
      const biphasic = Math.sin(beat.axisAngle) * (-1.35 * u) * env;
      // Add subtle notching/asymmetry on the terminal limb
      const notch =
        beat.skew *
        Math.sin(beat.axisAngle + 0.9) *
        Math.exp(-0.5 * ((u - 0.72) / 0.55) ** 2);

      val += beat.amp * (mono + biphasic + 0.38 * notch);
    }

    samplesMv[i] = Number.isFinite(val) ? val : 0;
  }

  return {
    samplingRateHz,
    durationSec,
    samplesMv,
    provenance: 'synthetic-dynamical-model',
    modelCitation:
      'Discrete-cycle polymorphic ventricular complex generator with beat-to-beat QRS-axis rotation (coupled with McSharry-Clifford sinus V5)',
  };
  });
}

/**
 * Panel B Lead V5: Clean McSharry-Clifford sinus P-QRS-T morphology with a subtle (~8.5%)
 * attenuated fast-signal cross-talk component directly integrated into the trace (zero stray ghost path).
 */
export function generateLeadV5CompositeTrace(
  sinus: GeneratedWaveform,
  fastV1: GeneratedWaveform,
  crosstalkWeight = 0.085,
): GeneratedWaveform {
  const len = Math.min(sinus.samplesMv.length, fastV1.samplesMv.length);
  const samplesMv = new Array<number>(len);
  for (let i = 0; i < len; i++) {
    const val = sinus.samplesMv[i] + crosstalkWeight * fastV1.samplesMv[i];
    samplesMv[i] = Number.isFinite(val) ? val : 0;
  }
  return {
    samplingRateHz: sinus.samplingRateHz,
    durationSec: sinus.durationSec,
    samplesMv,
    provenance: 'synthetic-dynamical-model',
    modelCitation: sinus.modelCitation,
  };
}

/**
 * Peak-preserving min-max bucket decimation into a bounded SVG path string (`M ... L ...`).
 * Guards against NaN/Infinity and clamps every point inside `[xStart, xEnd]` x `[yMin, yMax]`.
 */
export function samplesToSvgPath(
  samplesMv: readonly number[],
  opts: SvgPathOptions,
): SvgPathResult {
  if (samplesMv.length === 0) {
    throw new Error('samplesToSvgPath: cannot render an empty sample array');
  }

  let dataMin = Infinity;
  let dataMax = -Infinity;
  for (let i = 0; i < samplesMv.length; i++) {
    const v = samplesMv[i];
    if (!Number.isFinite(v)) {
      throw new Error(`samplesToSvgPath: non-finite sample at index ${i}`);
    }
    if (v < dataMin) dataMin = v;
    if (v > dataMax) dataMax = v;
  }

  const headRoomAbove = Math.max(4, opts.baselineY - opts.yMin);
  const headRoomBelow = Math.max(4, opts.yMax - opts.baselineY);
  const autoScaleAbove = dataMax > 0 ? headRoomAbove / dataMax : Infinity;
  const autoScaleBelow = dataMin < 0 ? headRoomBelow / Math.abs(dataMin) : Infinity;
  const maxSafeScale = Math.min(autoScaleAbove, autoScaleBelow);

  const pxPerMv =
    opts.pxPerMv !== undefined
      ? Math.min(opts.pxPerMv, maxSafeScale)
      : Math.min(32, maxSafeScale);

  const buckets = Math.min(samplesMv.length, Math.max(40, opts.buckets ?? 210));
  const xSpan = opts.xEnd - opts.xStart;
  const points: Array<{ x: number; y: number }> = [];

  const clampY = (y: number): number => Math.min(opts.yMax, Math.max(opts.yMin, y));
  const toY = (mv: number): number => clampY(opts.baselineY - mv * pxPerMv);

  for (let b = 0; b < buckets; b++) {
    const i0 = Math.floor((b * samplesMv.length) / buckets);
    const i1 = Math.min(samplesMv.length, Math.floor(((b + 1) * samplesMv.length) / buckets));
    if (i1 <= i0) continue;

    let minIdx = i0;
    let maxIdx = i0;
    let minVal = samplesMv[i0];
    let maxVal = samplesMv[i0];

    for (let j = i0 + 1; j < i1; j++) {
      const v = samplesMv[j];
      if (v < minVal) {
        minVal = v;
        minIdx = j;
      }
      if (v > maxVal) {
        maxVal = v;
        maxIdx = j;
      }
    }

    const toX = (idx: number): number => {
      if (samplesMv.length <= 1) return opts.xStart;
      return opts.xStart + (idx / (samplesMv.length - 1)) * xSpan;
    };

    if (minIdx === maxIdx) {
      points.push({ x: toX(minIdx), y: toY(minVal) });
    } else if (minIdx < maxIdx) {
      points.push({ x: toX(minIdx), y: toY(minVal) });
      points.push({ x: toX(maxIdx), y: toY(maxVal) });
    } else {
      points.push({ x: toX(maxIdx), y: toY(maxVal) });
      points.push({ x: toX(minIdx), y: toY(minVal) });
    }
  }

  // Ensure exact start & end anchors
  const lastIdx = samplesMv.length - 1;
  const firstPoint = { x: opts.xStart, y: toY(samplesMv[0]) };
  const lastPoint = { x: opts.xEnd, y: toY(samplesMv[lastIdx]) };
  if (points.length === 0 || points[0].x > opts.xStart + 0.2) {
    points.unshift(firstPoint);
  }
  if (points[points.length - 1].x < opts.xEnd - 0.2) {
    points.push(lastPoint);
  }

  // Optional peak-preserving Ramer-Douglas-Peucker simplification
  const simplifyPts = (
    pts: Array<{ x: number; y: number }>,
    eps: number,
  ): Array<{ x: number; y: number }> => {
    if (pts.length <= 2 || eps <= 0) return pts;
    const epsSq = eps * eps;
    const keep = new Uint8Array(pts.length);
    keep[0] = 1;
    keep[pts.length - 1] = 1;
    const stack: Array<[number, number]> = [[0, pts.length - 1]];
    while (stack.length > 0) {
      const [start, end] = stack.pop()!;
      const ax = pts[start].x;
      const ay = pts[start].y;
      const dx = pts[end].x - ax;
      const dy = pts[end].y - ay;
      const lenSq = dx * dx + dy * dy;
      let maxDistSq = -1;
      let maxIdx = -1;
      for (let i = start + 1; i < end; i++) {
        const px = pts[i].x - ax;
        const py = pts[i].y - ay;
        let distSq: number;
        if (lenSq === 0) {
          distSq = px * px + py * py;
        } else {
          const t = Math.max(0, Math.min(1, (px * dx + py * dy) / lenSq));
          const cx = px - t * dx;
          const cy = py - t * dy;
          distSq = cx * cx + cy * cy;
        }
        if (distSq > maxDistSq) {
          maxDistSq = distSq;
          maxIdx = i;
        }
      }
      if (maxDistSq > epsSq && maxIdx !== -1) {
        keep[maxIdx] = 1;
        stack.push([start, maxIdx], [maxIdx, end]);
      }
    }
    return pts.filter((_, i) => keep[i] === 1);
  };

  const finalPoints =
    opts.simplifyTolerancePx && opts.simplifyTolerancePx > 0
      ? simplifyPts(points, opts.simplifyTolerancePx)
      : points;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const commands = finalPoints.map((pt, idx) => {
    const xr = Math.round(pt.x * 10) / 10;
    const yr = Math.round(pt.y * 10) / 10;
    if (!Number.isFinite(xr) || !Number.isFinite(yr)) {
      throw new Error(`samplesToSvgPath: non-finite SVG coordinate (${xr}, ${yr})`);
    }
    if (xr < minX) minX = xr;
    if (xr > maxX) maxX = xr;
    if (yr < minY) minY = yr;
    if (yr > maxY) maxY = yr;
    return `${idx === 0 ? 'M' : 'L'}${xr} ${yr}`;
  });

  return {
    d: commands.join(' '),
    pointCount: finalPoints.length,
    minX,
    maxX,
    minY,
    maxY,
    minMv: dataMin,
    maxMv: dataMax,
  };
}
