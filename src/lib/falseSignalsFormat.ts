import { model, type PulseOxOutput } from './pulseOxModel';

export function roundTenths(value: number): number {
  const tenths = Math.sign(value) * Math.floor(Math.abs(value) * 10 + 0.5 + 1e-9);
  return tenths === 0 ? 0 : tenths;
}

export function fmt(lang: 'fr' | 'en') {
  const fr = lang === 'fr';
  const n = (value: number, digits = 0) => value.toFixed(digits).replace('.', fr ? ',' : '.');
  const pct = (v: number, d = 0) => n(v, d) + (fr ? '\u00A0%' : '%');
  const prettyPct = (value: number) => {
    const hundredths = Math.round(value * 100);
    const digits = hundredths % 100 === 0 ? 0 : hundredths % 10 === 0 ? 1 : 2;
    return pct(hundredths / 100, digits);
  };
  const signedTenths = (tenths: number) => {
    const abs = Math.abs(tenths);
    const sign = tenths === 0 ? '' : tenths > 0 ? '+' : '−';
    const unit = fr ? (abs < 20 ? '\u00A0pt' : '\u00A0pts') : abs === 10 ? ' pt' : ' pts';
    return sign + n(abs / 10, 1) + unit;
  };
  const signed = (v: number) => signedTenths(roundTenths(v));
  return { n, pct, prettyPct, signed, signedTenths };
}

export interface InstrumentDisplayState {
  readonly output: PulseOxOutput;
  readonly fo: number;
  readonly fh: number;
  readonly read: string;
  readonly isHundred: boolean;
  readonly spo2OneDecimal: string;
  readonly ratioCompact: string;
  readonly optical: string;
  readonly foText: string;
  readonly fhText: string;
  readonly fmText: string;
  readonly deltaFunctionalTenths: number;
  readonly deltaFractionalTenths: number;
  readonly diffS: string;
  readonly diffF: string;
  readonly highlight: boolean;
  readonly caution: boolean;
  readonly insight: string;
}

export function evaluateDisplayState(
  lang: 'fr' | 'en',
  M: number,
  S: number
): InstrumentDisplayState {
  const fr = lang === 'fr';
  const { n, pct, prettyPct, signedTenths } = fmt(lang);
  const output = model(M, S);
  const fo = ((100 - M) * S) / 100;
  const fh = ((100 - M) * (100 - S)) / 100;
  const deltaFunctionalTenths = roundTenths(output.vsFunctional);
  const deltaFractionalTenths = roundTenths(output.vsFractional);
  const foText = prettyPct(fo);
  const fhText = prettyPct(fh);
  const fmText = pct(M);
  const spo2OneDecimal = pct(output.spo2, 1);

  const insight =
    S === 85 && M === 50
      ? fr
        ? 'La FO₂Hb vaut 42,5\u00A0%, soit la moitié des 85\u00A0% obtenus sans MetHb. L’écran affiche 85\u00A0% dans les deux cas.'
        : 'FO₂Hb is 42.5%, half the 85% at zero MetHb. The probe reads 85% in both mixtures.'
      : S === 85
        ? fr
          ? 'Faites varier la MetHb. La FO₂Hb change, mais R reste égal à 1.'
          : 'Move MetHb. FO₂Hb changes while R stays at 1.'
        : M === 38 && S === 100
          ? fr
            ? 'Le capteur affiche 88\u00A0%. L’oxyhémoglobine ne représente que 62\u00A0% du total.'
            : 'The probe reads 88%. Only 62% of total hemoglobin carries oxygen.'
          : M === 50 && S === 60
            ? fr
              ? 'Le capteur affiche 81\u00A0%. L’oxyhémoglobine ne représente que 30\u00A0% du total.'
              : 'The probe reads 81%. Only 30% of total hemoglobin carries oxygen.'
            : M === 0
              ? fr
                ? 'Dans ce modèle, en l’absence de MetHb, la saturation fonctionnelle et la FO₂Hb coïncident.'
                : 'In this model, functional saturation and FO₂Hb agree when MetHb is absent.'
              : fr
                ? 'Pour une saturation fonctionnelle de ' +
                  pct(S) +
                  ', la fraction d’oxyhémoglobine est de ' +
                  foText +
                  '.'
                : 'At a functional saturation of ' +
                  pct(S) +
                  ', the oxyhemoglobin fraction is ' +
                  foText +
                  '.';

  return {
    output,
    fo,
    fh,
    read: n(output.spo2),
    isHundred: Math.round(output.spo2) === 100,
    spo2OneDecimal,
    ratioCompact: 'R=' + n(output.R, 3),
    optical: 'R = ' + n(output.R, 3) + ', SpO₂ ≈ ' + spo2OneDecimal,
    foText,
    fhText,
    fmText,
    deltaFunctionalTenths,
    deltaFractionalTenths,
    diffS: signedTenths(deltaFunctionalTenths),
    diffF: signedTenths(deltaFractionalTenths),
    highlight: Math.abs(deltaFractionalTenths) >= 50,
    caution: S < 70,
    insight,
  };
}
