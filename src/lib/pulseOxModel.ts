/**
 * Three species, two normalized optical channels, one ratio.
 * Dimensionless teaching weights. No device data, treatment or patient estimates.
 * h660 = (0.85 * (1 - 0.43) + 0.15 * 0.65) / 0.15 = 3.88.
 */
export const weights = Object.freeze({
  red: Object.freeze({ o: 0.43, h: 3.88, m: 5.20 }),
  ir: Object.freeze({ o: 1.00, h: 0.65, m: 5.20 }),
});

export const cases = [
  [1, 98],
  [38, 100],
  [50, 60],
] as const;

export const bpm = 74;
export const domain = [0.4, 2.7] as const;

const { red, ir } = weights;

function checked(value: number, lo: number, hi: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < lo || value > hi) {
    throw new RangeError('Out of model range');
  }
  return value;
}

export function invertRatio(R: number): number {
  if (typeof R !== 'number' || !Number.isFinite(R) || R <= 0) {
    throw new RangeError('Invalid optical ratio');
  }
  return (100 * (red.h - R * ir.h)) / (red.h - red.o + R * (ir.o - ir.h));
}

export interface PulseOxOutput {
  readonly fO2Hb: number;
  readonly fHHb: number;
  readonly fMetHb: number;
  readonly a660: number;
  readonly a940: number;
  readonly R: number;
  readonly spo2: number;
  readonly vsFunctional: number;
  readonly vsFractional: number;
}

const modelCache = new Map<number, PulseOxOutput>();

export function model(metHbPct: number, functionalSaO2Pct: number): PulseOxOutput {
  const mPct = checked(metHbPct, 0, 70);
  const sPct = checked(functionalSaO2Pct, 50, 100);
  const cacheable = Number.isInteger(mPct) && Number.isInteger(sPct);
  const cacheKey = cacheable ? mPct * 128 + sPct : -1;
  if (cacheable) {
    const cached = modelCache.get(cacheKey);
    if (cached) return cached;
  }

  const m = mPct / 100;
  const s = sPct / 100;
  const fO2Hb = (1 - m) * s;
  const fHHb = (1 - m) * (1 - s);
  const mix = (w: typeof red | typeof ir) => w.o * fO2Hb + w.h * fHHb + w.m * m;
  const a660 = mix(red);
  const a940 = mix(ir);
  const R = a660 / a940;
  const spo2 = Math.min(100, Math.max(0, invertRatio(R)));
  const result: PulseOxOutput = Object.freeze({
    fO2Hb,
    fHHb,
    fMetHb: m,
    a660,
    a940,
    R,
    spo2,
    vsFunctional: spo2 - sPct,
    vsFractional: spo2 - 100 * fO2Hb,
  });
  if (cacheable) modelCache.set(cacheKey, result);
  return result;
}

// Smooth periodic schematic. Knots [beat fraction, height, slope per beat].
// Interpolate the same pulse at both wavelengths, then apply ONE common gain.
const knots = [
  [0, 0, 0],
  [0.05, 0.07, 3.3],
  [0.14, 0.91, 4.2],
  [0.185, 1, 0],
  [0.255, 0.869, -2.52],
  [0.4, 0.526, -2.1],
  [0.46, 0.399, 0],
  [0.533, 0.462, 0],
  [0.68, 0.247, -1.32],
  [0.85, 0.073, -0.72],
  [1, 0, 0],
];

export function ppg(beat: number): number {
  const phase = beat - Math.floor(beat);
  let i = 1;
  while (i < knots.length - 1 && phase > knots[i][0]) i++;
  const [x0, y0, d0] = knots[i - 1];
  const [x1, y1, d1] = knots[i];
  const dx = x1 - x0;
  const u = (phase - x0) / dx;
  return y0 + (y1 - y0) * u * u * (3 - 2 * u) + dx * u * (1 - u) * ((1 - u) * d0 - u * d1);
}

/** Shared precomputed unit-beat lookup table (O(1) sampling for 60 fps canvas traces). */
export const PPG_LUT_SIZE = 2048;
export const ppgLut: Float32Array = Float32Array.from({ length: PPG_LUT_SIZE + 1 }, (_, i) =>
  ppg(i / PPG_LUT_SIZE)
);

export function ppgFast(beat: number): number {
  const phase = beat - Math.floor(beat);
  return ppgLut[(phase * PPG_LUT_SIZE + 0.5) | 0];
}

export function gains(x: ReturnType<typeof model>): readonly [number, number] {
  const common = Math.max(x.a660, x.a940);
  return [x.a660 / common, x.a940 / common] as const;
}

export const plotX = (r: number): number => 38 + (248 * (r - domain[0])) / (domain[1] - domain[0]);
export const plotY = (p: number): number => 12 + (100 - p) * 2.42;
