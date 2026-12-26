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

const GLYPH: Record<string, number> = { '⅛': 1 / 8, '¼': 0.25, '⅓': 0.333, '⅜': 0.375, '½': 0.5, '⅝': 0.625, '⅔': 0.667, '¾': 0.75, '⅞': 0.875 };
function parseOne(raw: string): number | null {
  const s = raw.trim().replace(',', '.');
  let m;
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
  if ((m = s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/)) && Number(m[3])) return Math.round((Number(m[1] ?? 0) + Number(m[2]) / Number(m[3])) * 1000) / 1000;
  if ((m = s.match(/^(\d+)?\s*([⅛¼⅓⅜½⅝⅔¾⅞])$/))) return Number(m[1] ?? 0) + GLYPH[m[2]];
  return null;
}
/** Lit « 2 », « 1,5 », « 1 1/2 », « ½ », « 2 à 3 ». Vide = inconnue. « error » = illisible. */
export function parseQuantity(text: string): { quantity: number | null; quantityMax: number | null } | 'error' {
  if (!text.trim()) return { quantity: null, quantityMax: null };
  const parts = text.split(/\s*(?:à|-|–)\s*/);
  const v = parts.map(parseOne);
  if (parts.length > 2 || v.some((n) => n === null || n <= 0) || (parts.length === 2 && v[1]! <= v[0]!)) return 'error';
  return { quantity: v[0], quantityMax: parts.length === 2 ? v[1] : null };
}
export const quantityToText = (i: { quantity?: number | null; quantityMax?: number | null }, unit?: string | null) =>
  i.quantity == null ? '' : i.quantityMax != null ? `${formatNumber(i.quantity, unit)} à ${formatNumber(i.quantityMax, unit)}` : formatNumber(i.quantity, unit);
