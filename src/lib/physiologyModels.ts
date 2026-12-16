import type { Language, PhysiologyModelReadout } from './types';

export type PhysiologyModelId = 'acid-base-hagma';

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
