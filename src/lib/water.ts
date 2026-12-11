/** Water goal and creatine. All amounts in millilitres. */

export interface WaterSettings {
  /** Daily drinking goal before creatine */
  baseMl: number
  /** Creatine per day in grams (0 if she doesn't take any) */
  creatineG: number
  /** Size of her usual bottle or jug, added with one tap */
  servingMl: number
}

/** EFSA's adequate intake for women is 2.0 L of total water a day; we use it as the drinking goal. */
export const WATER_DEFAULTS: WaterSettings = { baseMl: 2000, creatineG: 5, servingMl: 750 }

/** Creatine monohydrate dissolves at about 14 g per litre at 20 °C (Jäger et al. 2011). */
export const CREATINE_G_PER_L = 14

export function waterSettings(p?: Partial<WaterSettings>): WaterSettings {
  return { ...WATER_DEFAULTS, ...(p ?? {}) }
}

/** Water needed to dissolve the daily creatine, rounded up to the next 50 ml. */
export function creatineWaterMl(grams: number): number {
  if (!(grams > 0)) return 0
  return Math.ceil(((grams / CREATINE_G_PER_L) * 1000) / 50) * 50
}

export function goalMl(s: WaterSettings): number {
  return s.baseMl + creatineWaterMl(s.creatineG)
}

export const totalMl = (entries: { ml: number }[]) => entries.reduce((n, e) => n + e.ml, 0)

/** "2.4 L" / "2,4 L" */
export function formatL(ml: number, lang: 'en' | 'fr'): string {
  return `${(ml / 1000).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 2 })} L`
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar day as YYYY-MM-DD, used as the document id for that day's water. */
export function dayKey(ms = Date.now()): string {
  const d = new Date(ms)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** The last `n` day keys, oldest first, ending today. */
export function lastDays(n: number, now = Date.now()): string[] {
  const d = new Date(now)
  return Array.from({ length: n }, (_, i) => dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - (n - 1 - i), 12).getTime()))
}
