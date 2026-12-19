export function fmt(lang: 'fr' | 'en') {
  const fr = lang === 'fr';
  const n = (value: number, digits = 0) => value.toFixed(digits).replace('.', fr ? ',' : '.');
  const pct = (v: number, d = 0) => n(v, d) + (fr ? '\u00A0%' : '%');
  const signed = (v: number) =>
    (Math.abs(v) < 0.05 ? '' : v > 0 ? '+' : '−') +
    n(Math.abs(v), 1) +
    ' pt' +
    (Number(Math.abs(v).toFixed(1)) === 1 ? '' : 's');
  return { n, pct, signed };
}
