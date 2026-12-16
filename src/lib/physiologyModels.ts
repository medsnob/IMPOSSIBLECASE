import type { Language, PhysiologyModelReadout } from './types';

export type PhysiologyModelId = 'acid-base-hagma' | 'hypothermia-cmro2';

export interface AcidBaseParams {
  hco3: number; // mEq/L (4..36)
  paco2: number; // mmHg (12..75)
  na: number; // mEq/L (120..155)
  cl: number; // mEq/L (85..120)
}

export interface AcidBaseComputed {
  ph: number;
  expectedPaco2Min: number;
  expectedPaco2Max: number;
  expectedPaco2Mid: number;
  anionGap: number;
  deltaGap: number;
  deltaHco3: number;
  deltaRatio: number | null;
  compensationCode: 'appropriate' | 'concomitant-respiratory-alkalosis' | 'concomitant-respiratory-acidosis' | 'non-acidemic';
  readouts: PhysiologyModelReadout[];
  summaryText: string;
}

/**
 * Computes arterial pH via Henderson-Hasselbalch:
 * pH = 6.1 + log10([HCO3-] / (0.03 * PaCO2))
 * along with Winter's expected PaCO2, Anion Gap, and Delta-Delta ratio.
 */
export function computeAcidBaseState(
  params: AcidBaseParams,
  language: Language = 'en'
): AcidBaseComputed {
  const safePaco2 = Math.max(8, params.paco2);
  const safeHco3 = Math.max(1, params.hco3);

  const ph = 6.1 + Math.log10(safeHco3 / (0.03 * safePaco2));
  const expectedPaco2Mid = 1.5 * safeHco3 + 8;
  const expectedPaco2Min = expectedPaco2Mid - 2;
  const expectedPaco2Max = expectedPaco2Mid + 2;

  const anionGap = params.na - (params.cl + safeHco3);
  const deltaGap = anionGap - 12;
  const deltaHco3 = 24 - safeHco3;
  const deltaRatio = deltaHco3 > 1 ? deltaGap / deltaHco3 : null;

  let compensationCode: AcidBaseComputed['compensationCode'] = 'appropriate';
  if (safeHco3 >= 22) {
    compensationCode = 'non-acidemic';
  } else if (safePaco2 < expectedPaco2Min) {
    compensationCode = 'concomitant-respiratory-alkalosis';
  } else if (safePaco2 > expectedPaco2Max) {
    compensationCode = 'concomitant-respiratory-acidosis';
  }

  const isFr = language === 'fr';

  const phStatus: PhysiologyModelReadout['status'] =
    ph < 7.2 || ph > 7.55 ? 'critical' : ph < 7.35 || ph > 7.45 ? 'abnormal' : 'normal';

  const agStatus: PhysiologyModelReadout['status'] =
    anionGap >= 20 ? 'critical' : anionGap > 12 ? 'abnormal' : 'normal';

  const compStatus: PhysiologyModelReadout['status'] =
    compensationCode === 'appropriate' || compensationCode === 'non-acidemic'
      ? 'normal'
      : 'abnormal';

  const readouts: PhysiologyModelReadout[] = [
    {
      label: isFr ? 'pH artériel calculé' : 'Calculated Arterial pH',
      value: ph.toFixed(2),
      unit: '',
      referenceRange: '7.35 – 7.45',
      status: phStatus,
    },
    {
      label: isFr ? 'PaCO₂ attendue (Winter)' : "Expected PaCO₂ (Winter's)",
      value:
        safeHco3 < 22
          ? `${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)}`
          : 'N/A (HCO₃⁻ ≥ 22)',
      unit: safeHco3 < 22 ? 'mmHg' : '',
      referenceRange: isFr ? '1,5 × HCO₃⁻ + 8 ± 2' : '1.5 × HCO₃⁻ + 8 ± 2',
      status: compStatus,
    },
    {
      label: isFr ? 'Trou anionique sérique' : 'Serum Anion Gap',
      value: anionGap.toFixed(0),
      unit: 'mEq/L',
      referenceRange: '8 – 12 mEq/L',
      status: agStatus,
    },
    {
      label: isFr ? 'Ratio Delta-Delta (ΔAG/ΔHCO₃⁻)' : 'Delta-Delta Ratio (ΔAG/ΔHCO₃⁻)',
      value: deltaRatio !== null ? deltaRatio.toFixed(2) : '—',
      unit: '',
      referenceRange: '1.0 – 2.0 (pure HAGMA)',
      status:
        deltaRatio === null
          ? 'normal'
          : deltaRatio < 0.8 || deltaRatio > 2.0
            ? 'abnormal'
            : 'normal',
    },
  ];

  const interpretationText = (() => {
    if (isFr) {
      if (compensationCode === 'non-acidemic') {
        return `pH ${ph.toFixed(2)}, bicarbonate ${safeHco3.toFixed(0)} mEq/L, trou anionique ${anionGap.toFixed(0)} mEq/L.`;
      }
      if (compensationCode === 'appropriate') {
        return `Compensation respiratoire adéquate selon Winter (PaCO₂ mesurée ${safePaco2.toFixed(0)} mmHg dans la cible ${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)} mmHg), pH ${ph.toFixed(2)}.`;
      }
      if (compensationCode === 'concomitant-respiratory-alkalosis') {
        return `PaCO₂ (${safePaco2.toFixed(0)} mmHg) inférieure à la cible de Winter (${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)} mmHg) : alcalose respiratoire primitive associée (ex. salicylés, sepsis).`;
      }
      return `PaCO₂ (${safePaco2.toFixed(0)} mmHg) supérieure à la cible de Winter (${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)} mmHg) : acidose respiratoire associée ou fatigue ventilatoire.`;
    }

    if (compensationCode === 'non-acidemic') {
      return `Arterial pH ${ph.toFixed(2)} with HCO₃⁻ ${safeHco3.toFixed(0)} mEq/L and anion gap ${anionGap.toFixed(0)} mEq/L.`;
    }
    if (compensationCode === 'appropriate') {
      return `Appropriate respiratory compensation by Winter's formula (observed PaCO₂ ${safePaco2.toFixed(0)} mmHg matches expected ${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)} mmHg), yielding pH ${ph.toFixed(2)}.`;
    }
    if (compensationCode === 'concomitant-respiratory-alkalosis') {
      return `Observed PaCO₂ (${safePaco2.toFixed(0)} mmHg) is below Winter's expected range (${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)} mmHg), indicating a concurrent primary respiratory alkalosis (e.g., salicylate toxicity or early sepsis).`;
    }
    return `Observed PaCO₂ (${safePaco2.toFixed(0)} mmHg) exceeds Winter's expected range (${expectedPaco2Min.toFixed(0)}–${expectedPaco2Max.toFixed(0)} mmHg), indicating a concurrent respiratory acidosis or impending ventilatory fatigue.`;
  })();

  return {
    ph,
    expectedPaco2Min,
    expectedPaco2Max,
    expectedPaco2Mid,
    anionGap,
    deltaGap,
    deltaHco3,
    deltaRatio,
    compensationCode,
    readouts,
    summaryText: interpretationText,
  };
}

/**
 * Generates coordinates for an iso-pH line on a PaCO2 (x) vs HCO3 (y) diagram.
 * Rearranging Henderson-Hasselbalch: [HCO3-] = 0.03 * PaCO2 * 10^(pH - 6.1)
 */
export function generateIsoPhCurve(
  targetPh: number,
  paco2Min = 12,
  paco2Max = 75,
  steps = 24
): Array<{ paco2: number; hco3: number }> {
  const factor = 0.03 * Math.pow(10, targetPh - 6.1);
  const points: Array<{ paco2: number; hco3: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const paco2 = paco2Min + ((paco2Max - paco2Min) * i) / steps;
    const hco3 = factor * paco2;
    points.push({ paco2, hco3 });
  }
  return points;
}

export interface HypothermiaCmro2Params {
  coreTempC: number; // °C (10..38)
  q10: number; // van 't Hoff temperature coefficient (1.8..3.2, typically 2.0–3.0)
  normothermicToleranceMin: number; // baseline safe zero-flow at 37°C (3.0..6.0 min)
  arrestDurationMin: number; // observed zero-flow / low-flow arrest duration (0..180 min)
}

export interface HypothermiaReferenceMarker {
  tempC: number;
  label: string;
}

export type SwissHypothermiaStage =
  | 'Normothermic'
  | 'HT I'
  | 'HT II'
  | 'HT III'
  | 'HT IV';

export interface HypothermiaCmro2Computed {
  cmro2Pct: number;
  absoluteCmro2: number;
  safeZeroFlowMin: number;
  arrestToWindowRatio: number;
  swissStage: SwissHypothermiaStage;
  readouts: PhysiologyModelReadout[];
  summaryText: string;
}

/**
 * Computes cerebral metabolic rate of oxygen (CMR_O2) under hypothermia using
 * the exponential Q10 temperature coefficient law:
 *   CMR_O2(T) = CMR_O2(37) * Q10^((T - 37) / 10)
 * alongside estimated zero-flow ischemic tolerance and Swiss hypothermia staging.
 */
export function computeHypothermiaCmro2State(
  params: HypothermiaCmro2Params,
  language: Language = 'en'
): HypothermiaCmro2Computed {
  const safeTemp = Math.min(38, Math.max(10, params.coreTempC));
  const safeQ10 = Math.min(3.2, Math.max(1.8, params.q10));
  const safeNormMin = Math.min(10, Math.max(1, params.normothermicToleranceMin));
  const safeArrestMin = Math.max(0, params.arrestDurationMin);

  const cmro2Pct = 100 * Math.pow(safeQ10, (safeTemp - 37) / 10);
  const absoluteCmro2 = 3.3 * (cmro2Pct / 100);
  const safeZeroFlowMin = safeNormMin * (100 / Math.max(0.1, cmro2Pct));
  const arrestToWindowRatio = safeArrestMin / Math.max(0.1, safeZeroFlowMin);

  let swissStage: SwissHypothermiaStage = 'Normothermic';
  if (safeTemp < 24) {
    swissStage = 'HT IV';
  } else if (safeTemp < 28) {
    swissStage = 'HT III';
  } else if (safeTemp < 32) {
    swissStage = 'HT II';
  } else if (safeTemp <= 35) {
    swissStage = 'HT I';
  }

  const isFr = language === 'fr';

  const cmro2Status: PhysiologyModelReadout['status'] =
    cmro2Pct <= 25 ? 'normal' : cmro2Pct <= 60 ? 'abnormal' : 'critical';

  const burdenStatus: PhysiologyModelReadout['status'] =
    arrestToWindowRatio <= 0.85
      ? 'normal'
      : arrestToWindowRatio <= 1.15
        ? 'abnormal'
        : 'critical';

  const stageStatus: PhysiologyModelReadout['status'] =
    swissStage === 'Normothermic' || swissStage === 'HT I'
      ? 'normal'
      : swissStage === 'HT II'
        ? 'abnormal'
        : 'critical';

  const readouts: PhysiologyModelReadout[] = [
    {
      label: isFr ? 'CMR_O₂ relatif (vs 37 °C)' : 'Relative CMR_O₂ (vs 37 °C)',
      value: cmro2Pct.toFixed(1),
      unit: '%',
      referenceRange: `100% @ 37 °C (Q₁₀=${safeQ10.toFixed(1)})`,
      status: cmro2Status,
    },
    {
      label: isFr ? 'CMR_O₂ absolu estimé' : 'Est. Absolute CMR_O₂',
      value: absoluteCmro2.toFixed(2),
      unit: 'mL/100g/min',
      referenceRange: '3.30 mL/100g/min @ 37 °C',
      status: cmro2Status,
    },
    {
      label: isFr ? 'Fenêtre zéro-débit estimée' : 'Est. Zero-Flow Window',
      value: safeZeroFlowMin.toFixed(0),
      unit: 'min',
      referenceRange: isFr
        ? `${safeNormMin.toFixed(1)} min @ 37 °C`
        : `${safeNormMin.toFixed(1)} min @ 37 °C`,
      status: burdenStatus,
    },
    {
      label: isFr ? 'Stade suisse · Charge ischémique' : 'Swiss Stage · Arrest Burden',
      value: `${swissStage} (${(arrestToWindowRatio * 100).toFixed(0)}%)`,
      unit: '',
      referenceRange: isFr
        ? `${safeArrestMin.toFixed(0)} / ${safeZeroFlowMin.toFixed(0)} min`
        : `${safeArrestMin.toFixed(0)} / ${safeZeroFlowMin.toFixed(0)} min`,
      status: stageStatus,
    },
  ];

  const summaryText = isFr
    ? `À ${safeTemp.toFixed(1)} °C (stade ${swissStage}, Q₁₀ = ${safeQ10.toFixed(1)}), le CMR_O₂ théorique chute à ${cmro2Pct.toFixed(1)} % (${absoluteCmro2.toFixed(2)} mL O₂/100 g/min), prolongeant la fenêtre théorique d'arrêt sans débit à ~${safeZeroFlowMin.toFixed(0)} min (vs ${safeArrestMin.toFixed(0)} min d'arrêt modélisées). Modèle Q₁₀ stationnaire : la survie neurologique réelle dépend du refroidissement avant l'asphyxie, de la qualité de la RCP et du réchauffement par ECLS.`
    : `At ${safeTemp.toFixed(1)} °C (${swissStage}, Q₁₀ = ${safeQ10.toFixed(1)}), steady-state Q₁₀ modeling lowers cerebral oxygen demand (CMR_O₂) to ${cmro2Pct.toFixed(1)}% (${absoluteCmro2.toFixed(2)} mL O₂/100g/min), extending the theoretical zero-flow tolerance window to ~${safeZeroFlowMin.toFixed(0)} min against ${safeArrestMin.toFixed(0)} min modeled arrest. Real neurological survival depends on cooling preceding asphyxia, CPR perfusion quality, and ECLS rewarming.`;

  return {
    cmro2Pct,
    absoluteCmro2,
    safeZeroFlowMin,
    arrestToWindowRatio,
    swissStage,
    readouts,
    summaryText,
  };
}

/**
 * Generates an exponential Q10 CMR_O2 (%) curve across core temperature [tMin..tMax].
 */
export function generateCmro2Curve(
  q10: number,
  tMin = 10,
  tMax = 37,
  steps = 36
): Array<{ tempC: number; cmro2Pct: number }> {
  const safeQ10 = Math.min(3.2, Math.max(1.8, q10));
  const points: Array<{ tempC: number; cmro2Pct: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const tempC = tMin + ((tMax - tMin) * i) / steps;
    const cmro2Pct = 100 * Math.pow(safeQ10, (tempC - 37) / 10);
    points.push({ tempC, cmro2Pct });
  }
  return points;
}
