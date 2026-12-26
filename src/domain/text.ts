/** Comparaison sans accents, sans casse, sans espaces superflus. */
export const fold = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').toLowerCase().trim();

const FRACTIONS: [number, string][] = [[1 / 8, '⅛'], [1 / 4, '¼'], [1 / 3, '⅓'], [3 / 8, '⅜'], [1 / 2, '½'], [5 / 8, '⅝'], [2 / 3, '⅔'], [3 / 4, '¾'], [7 / 8, '⅞']];
const METRIC = new Set(['g', 'kg', 'ml', 'l']);

/** 1.5 → « 1 ½ » ; les unités métriques restent décimales (« 1,5 kg »). */
export function formatNumber(n: number, unit?: string | null): string {
  if (!METRIC.has(unit ?? '')) {
    const whole = Math.floor(n + 0.01);
    const rest = n - whole;
    if (Math.abs(rest) < 0.011) return String(whole);
    const f = FRACTIONS.find(([v]) => Math.abs(v - rest) < 0.011);
    if (f) return whole ? `${whole} ${f[1]}` : f[1];
  }
  return String(Math.round(n * 100) / 100).replace('.', ',');
}

const NO_PLURAL = new Set(['g', 'kg', 'ml', 'l', 'oz', 'lb', 'c. à soupe', 'c. à thé', 'repas']);
/** « 2 à 3 gousses », « 1 ½ tasse », « 3 » (« unité » n'est pas affichée). */
export function formatQuantity(i: { quantity?: number | null; quantityMax?: number | null; unit?: string | null }): string {
  if (i.quantity == null) return i.unit && i.unit !== 'unité' ? i.unit : '';
  const max = i.quantityMax ?? i.quantity;
  const q = i.quantityMax != null ? `${formatNumber(i.quantity, i.unit)} à ${formatNumber(i.quantityMax, i.unit)}` : formatNumber(i.quantity, i.unit);
  if (!i.unit || i.unit === 'unité') return q;
  const plural = max >= 2 && !NO_PLURAL.has(i.unit) && !/[sx]$/.test(i.unit);
  return `${q} ${i.unit}${plural ? 's' : ''}`;
}

export function formatMinutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${String(r).padStart(2, '0')}` : `${h} h`;
}
