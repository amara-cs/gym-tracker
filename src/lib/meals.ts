import data from '../data/foods.json'
import { distance, stem } from '../data/search'
import type { Lang } from '../i18n'

/**
 * My meals: reads a sentence like "chicken and pasta" with a built-in food list (no AI service, works offline),
 * adds up the nutrients and suggests what to add. Food values: Ciqual 2025 (Anses), per 100 g, built by scripts/build-foods.mjs.
 * Amounts are typical portions unless she gives one ("200 g rice", "2 eggs"), and she can change them afterwards.
 */

export interface Food {
  k: string
  en: string
  fr: string
  /** Group: protein, fish, legume, starch, veg, fruit, dairy, fat, dish, sweet, drink, sauce */
  c: string
  /** Typical portion in grams */
  p: number
  /** Grams per piece, for foods that are counted */
  u?: number
  /** r: can be suggested as something to add; c: usually a cheap way to get its nutrients */
  f?: string
  a: string[]
  /** Per 100 g, in the order of NUTRIENTS */
  n: number[]
}

export const FOODS = data.foods as Food[]
const DISHES = data.dishes as unknown as { a: string[]; parts: [string, number][] }[]
const BY_KEY = new Map(FOODS.map((f) => [f.k, f]))
export const getFood = (key: string) => BY_KEY.get(key)

export type NutrientKey = 'protein' | 'carbs' | 'fiber' | 'fat' | 'iron' | 'calcium' | 'magnesium' | 'vitc' | 'omega3'
export interface Nutrient {
  key: NutrientKey
  name: Record<Lang, string>
  unit: 'g' | 'mg'
  /** Daily reference for an adult woman (EFSA); protein is per kg of body weight (ISSN, people who train) */
  target: number
  /** Only judged over a week: eating fish twice a week covers it, so a day without fish is not a gap */
  weekly?: boolean
}
// Carbs: 45% and fat: 20% of 2,000 kcal, the low end of EFSA's 45-60% and 20-35% ranges
export const NUTRIENTS: Nutrient[] = [
  { key: 'protein', name: { en: 'Protein', fr: 'Protéines' }, unit: 'g', target: 1.4 },
  { key: 'carbs', name: { en: 'Carbs', fr: 'Glucides' }, unit: 'g', target: 225 },
  { key: 'fiber', name: { en: 'Fiber', fr: 'Fibres' }, unit: 'g', target: 25 },
  { key: 'fat', name: { en: 'Fats', fr: 'Lipides' }, unit: 'g', target: 44 },
  { key: 'iron', name: { en: 'Iron', fr: 'Fer' }, unit: 'mg', target: 16 },
  { key: 'calcium', name: { en: 'Calcium', fr: 'Calcium' }, unit: 'mg', target: 950 },
  { key: 'magnesium', name: { en: 'Magnesium', fr: 'Magnésium' }, unit: 'mg', target: 300 },
  { key: 'vitc', name: { en: 'Vitamin C', fr: 'Vitamine C' }, unit: 'mg', target: 95 },
  { key: 'omega3', name: { en: 'Omega-3', fr: 'Oméga-3' }, unit: 'mg', target: 250, weekly: true },
]
export const DEFAULT_WEIGHT_KG = 60
export const targetsFor = (weightKg = DEFAULT_WEIGHT_KG) => NUTRIENTS.map((n) => (n.key === 'protein' ? Math.round(n.target * weightKg) : n.target))

export interface MealItem {
  food: string
  g: number
}
export interface Meal {
  id: string
  at: number
  /** What she typed */
  text: string
  items: MealItem[]
  /** Words the food list doesn't know */
  unknown?: string[]
}

// ---- Reading what she typed ----

const words = (s: string) => new Set(s.split(' '))
const STOP = words('with avec the of some my i ive ate had have eaten eat just de du des la le les l d au aux en j jai ai mange manger mangee mon ma mes ce cette this that for pour in on sur dans to today aujourd hui morning matin midi lunch dinner breakfast diner dejeuner petit-dejeuner dej soir evening snack gouter noon night yesterday hier it was c etait etais me moi peu bit little lot beaucoup type style')
/** Preparation words and things without nutrients worth counting: recognized, but they add nothing. */
const SKIP = words('grilled roasted roast fried baked boiled steamed cooked raw fresh homemade plain dry hot cold warm light organic mixed leftover leftovers healthy good yummy grille grillee roti rotie frit frite-huile cuit cuite cru crue frais fraiche maison fait nature vapeur chaud chaude froid froide leger legere bio four poele poelee saute sautee vegan vegetarian vegetarien water eau sparkling gazeuse coffee cafe espresso expresso decaf tea the-vert tisane infusion matcha salt pepper sel poivre spice epice herbs herbe garlic ail drink boisson coca-zero zero sauce restant reste assaisonnement plat dish meal repas food nourriture wok stir fry corail homemade style very tres vert rouge blanc noir green red black white')
const SEPARATORS = words('and et plus then puis ou or also aussi')
const NUMBERS: Record<string, number> = { un: 1, une: 1, a: 1, an: 1, one: 1, two: 2, deux: 2, three: 3, trois: 3, four: 4, quatre: 4, five: 5, cinq: 5, six: 6, seven: 7, sept: 7, eight: 8, huit: 8, ten: 10, dix: 10 }
const HALF = words('half demi demie moitie')
const GRAMS: Record<string, number> = { g: 1, gr: 1, gramme: 1, gram: 1, kg: 1000, ml: 1, cl: 10, l: 1000, tbsp: 15, tablespoon: 15, tsp: 5, teaspoon: 5, cas: 15, handful: 30, poignee: 30 }
const SLICE = words('slice tranche')
const PORTION = words('bowl bol plate assiette cup tasse glass verre portion serving barquette boite can pot sachet piece morceau part square carre')
const SIZE: Record<string, number> = { small: 0.7, petit: 0.7, petite: 0.7, big: 1.4, large: 1.4, grand: 1.4, grande: 1.4, gros: 1.4, grosse: 1.4 }

const plain = (s: string) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const root = (w: string) => (w.endsWith('eaux') ? w.slice(0, -1) : stem(w))
const TOKEN = /\d+(?:[.,]\d+)?|[a-z]+|[,;+&/\n.!?()]/g

interface Entry { words: string[]; items: MealItem[]; food?: Food }
const indexes: Partial<Record<Lang, Map<string, Entry[]>>> = {}

/** The names a food can be typed as: its own name in the app language plus nicknames in both. "en:raisin" / "fr:raisin" only count in that app language. */
export function namesOf(f: Food, lang: Lang): string[] {
  return [f[lang], ...f.a]
    .filter((n) => !/^(en|fr):/.test(n) || n.startsWith(`${lang}:`))
    .map((n) => n.replace(/^(en|fr):/, '').replace(/\(.*?\)/g, ''))
}
const toWords = (name: string) => (plain(name).match(/[a-z]+/g) ?? []).filter((w) => !STOP.has(w) && w !== 'a' && w !== 'an' && !SEPARATORS.has(w)).map(root)

function indexFor(lang: Lang): Map<string, Entry[]> {
  const cached = indexes[lang]
  if (cached) return cached
  const map = new Map<string, Entry[]>()
  const add = (e: Entry) => { if (e.words.length) map.set(e.words[0], [...(map.get(e.words[0]) ?? []), e]) }
  for (const f of FOODS) for (const n of namesOf(f, lang)) add({ words: toWords(n), items: [{ food: f.k, g: f.p }], food: f })
  // The other language's name counts too, unless it means another food here (French "raisins" are grapes)
  const other = lang === 'fr' ? 'en' : 'fr'
  for (const f of FOODS) {
    const w = toWords(f[other].replace(/\(.*?\)/g, ''))
    if (!map.get(w[0])?.some((e) => e.words.join(' ') === w.join(' '))) add({ words: w, items: [{ food: f.k, g: f.p }], food: f })
  }
  for (const d of DISHES) for (const n of d.a) add({ words: toWords(n), items: d.parts.map(([food, g]) => ({ food, g })) })
  // Longest name first, so "peanut butter" wins over "peanut"
  for (const list of map.values()) list.sort((a, b) => b.words.length - a.words.length)
  indexes[lang] = map
  return map
}

/** Dishes whose average recipe already holds these, so "chicken sandwich" doesn't count the chicken twice. "@protein" is a whole group. */
const HOLDS: Record<string, string[]> = {
  bolognese: ['pasta', 'minced-beef', 'tomato-sauce'], carbonara: ['pasta', 'bacon', 'cream'], lasagna: ['pasta', 'minced-beef'], ravioli: ['pasta'],
  'asian-noodles': ['pasta', 'rice-noodles', '@protein'], 'instant-noodles': ['pasta'], 'fried-rice': ['rice'], risotto: ['rice'],
  sandwich: ['@protein', 'tuna-can', 'cheese', 'baguette', 'sandwich-bread', 'butter'], wrap: ['@protein', 'cheese', 'tortilla'], burger: ['@protein', 'cheese'],
  kebab: ['@protein', 'pita'], burrito: ['@protein', 'cheese', 'tortilla'], fajita: ['@protein', 'tortilla'], pizza: ['@protein', 'cheese', 'mozzarella', 'goat-cheese', 'mushrooms'],
  curry: ['@protein', 'coconut-milk'], tagine: ['@protein'], 'couscous-meat': ['@protein', 'couscous-grain'], caesar: ['chicken-breast', 'lettuce', 'parmesan'],
  omelette: ['egg'], quiche: ['bacon'], parmentier: ['minced-beef', 'duck', 'mash'], croque: ['ham', 'cheese'], 'spring-roll': ['shrimp'], sushi: ['salmon', 'rice'],
  'lentil-soup': ['lentils'], cassoulet: ['duck', 'white-beans'],
}

interface Quantity { n?: number; grams?: number; slice?: boolean; size: number }

function amount(f: Food, name: string, q: Quantity): number {
  const n = q.n ?? 1
  let g: number
  if (q.grams) g = n * q.grams
  else if (q.slice) g = n * (f.u ?? (f.k === 'pizza' ? 100 : f.c === 'sweet' ? f.p : 30))
  else if (q.n === undefined) g = f.p
  // "Half a baguette" is a whole loaf halved, not a slice
  else if (f.k === 'baguette' && name === 'baguette') g = n * 250
  // A bare number above 20 is almost always grams ("150 chicken")
  else if (n > 20) g = n
  else g = n * (f.u ?? f.p)
  return Math.max(1, Math.round(g * q.size))
}

export function parseMeal(text: string, lang: Lang): { items: MealItem[]; unknown: string[] } {
  const index = indexFor(lang)
  // Accents that change the word: "à" is never the English "a" (the loop below drops it), and pâté is not pâtes
  const cleaned = plain(text.normalize('NFC').replace(/à/gi, ' a la ').replace(/pâtés?(?![a-zà-ÿ])/gi, ' terrine '))
    .replace(/[’']/g, ' ')
    .replace(/½|1\/2/g, ' half ')
    .replace(/\d+([.,]\d+)?\s*%/g, ' ')
    .replace(/cuill?eres?\s+a\s+(la\s+)?(soupe|table)|\bc\.?\s*a\s+(la\s+)?s\b/g, ' tbsp ')
    .replace(/cuill?eres?\s+a\s+(la\s+)?(cafe|the)|\bc\.?\s*a\s+(la\s+)?c\b/g, ' tsp ')
    .replace(/(4|quatre|four) (fromages|cheeses?)/g, ' cheese ')
    .replace(/fish (and|&|n) chips/g, 'fish chips')
    .replace(/mac (and|&|n) cheese/g, 'mac cheese')
    .replace(/salt (and|&) pepper|sel et poivre/g, ' ')
  const raw = cleaned.match(TOKEN) ?? []

  const found = new Map<string, number>()
  const unknown: string[] = []
  const segments: string[][] = [[]]
  raw.forEach((w, i) => {
    if (w === 'a' && (lang === 'fr' || raw[i + 1] === 'la' || raw[i + 1] === 'l')) return
    if (SEPARATORS.has(w) || /^[^a-z0-9]$/.test(w)) segments.push([])
    else segments[segments.length - 1].push(w)
  })

  for (const seg of segments) {
    // "l" is a liter after a number, otherwise the French article
    const toks = seg.filter((w, j) => !STOP.has(w) || (w === 'l' && /^\d/.test(seg[j - 1] ?? '')))
    const hits: { items: MealItem[]; holds: string[] }[] = []
    let q: Quantity = { size: 1 }
    let i = 0
    while (i < toks.length) {
      const w = toks[i]
      const r = root(w)
      const num = /^\d/.test(w) ? Number(w.replace(',', '.')) : NUMBERS[w]

      // Food names come first: "petit suisse" is a name, not a size
      const rest = toks.slice(i).map(root)
      const hit = (index.get(r) ?? []).find((e) => e.words.every((x, j) => rest[j] === x))
        ?? (num === undefined && !known(w, r) ? closest(index, r) : undefined)
      if (hit) {
        i += hit.words.length
        // "pasta 200 g": the amount can also come after the food
        const unit = GRAMS[root(toks[i + 1] ?? '')]
        if (q.n === undefined && /^\d/.test(toks[i] ?? '') && unit) {
          q = { ...q, n: Number(toks[i].replace(',', '.')), grams: unit }
          i += 2
        }
        if (hit.food) hits.push({ items: [{ food: hit.food.k, g: amount(hit.food, hit.words.join(' '), q) }], holds: HOLDS[hit.food.k] ?? [] })
        else {
          const times = (q.grams ? 1 : Math.min(q.n ?? 1, 5)) * q.size
          hits.push({ items: hit.items.map((it) => ({ ...it, g: Math.round(it.g * times) })), holds: hit.items.map((it) => it.food) })
        }
        q = { size: 1 }
        continue
      }
      if (num !== undefined) q.n = (q.n !== undefined && q.n < 1 ? q.n : 1) * num
      else if (HALF.has(w)) q.n = (q.n ?? 1) * 0.5
      else if (GRAMS[r] && (q.n !== undefined || r.length > 2)) q.grams = GRAMS[r]
      else if (SLICE.has(r)) q.slice = true
      else if (SIZE[w]) q.size = SIZE[w]
      else if (!known(w, r)) unknown.push(w)
      i++
    }
    for (const h of hits) {
      const inDish = h.items.length === 1 && hits.some((o) => o !== h && (o.holds.includes(h.items[0].food) || o.holds.includes(`@${BY_KEY.get(h.items[0].food)?.c}`)))
      if (!inDish) for (const it of h.items) found.set(it.food, (found.get(it.food) ?? 0) + it.g)
    }
  }
  return { items: [...found].map(([food, g]) => ({ food, g })), unknown: [...new Set(unknown)] }
}

const known = (w: string, r: string) => w.length < 3 || SKIP.has(w) || SKIP.has(r) || PORTION.has(r) || SLICE.has(r) || HALF.has(w) || SIZE[w] !== undefined || GRAMS[r] !== undefined

/** One-word foods with a small typo: "brocolli", "lentiles", "chiken". */
function closest(index: Map<string, Entry[]>, w: string): Entry | undefined {
  if (w.length < 5) return undefined
  const max = w.length >= 8 ? 2 : 1
  let best: Entry | undefined
  let bestD = max + 1
  for (const [first, list] of index) {
    if (first.length < 4) continue
    const one = list.find((e) => e.words.length === 1)
    if (!one) continue
    const d = distance(w, first, max)
    if (d < bestD) { best = one; bestD = d }
  }
  return best
}

/** Foods whose name contains what she types, for picking one by hand. */
export function searchFoods(q: string, lang: Lang): Food[] {
  const ws = toWords(q)
  if (!ws.length) return [...FOODS].sort((a, b) => a[lang].localeCompare(b[lang], lang))
  const hits = FOODS.map((f) => {
    const names = namesOf(f, lang).map(toWords)
    const score = Math.max(...names.map((n) => (ws.every((w) => n.some((x) => x.startsWith(w))) ? 2 - n.length / 20 + (n[0]?.startsWith(ws[0]) ? 1 : 0) : 0)))
    return { f, score }
  }).filter((x) => x.score > 0)
  return hits.sort((a, b) => b.score - a.score || a.f[lang].localeCompare(b.f[lang], lang)).map((x) => x.f)
}

// ---- Adding up and advice ----

/** Nutrient totals in the order of NUTRIENTS. */
export function totals(items: MealItem[]): number[] {
  const out = NUTRIENTS.map(() => 0)
  for (const it of items) {
    const f = BY_KEY.get(it.food)
    if (f) f.n.forEach((v, i) => { out[i] += (v * it.g) / 100 })
  }
  return out
}

/** Average per logged day, for the week view. */
export function average(days: MealItem[][]): number[] {
  const logged = days.filter((d) => d.length)
  if (!logged.length) return NUTRIENTS.map(() => 0)
  const sums = logged.map(totals)
  return NUTRIENTS.map((_, i) => sums.reduce((n, s) => n + s[i], 0) / logged.length)
}

export interface Suggestion { food: Food; adds: number }
export interface Gap { index: number; nutrient: Nutrient; have: number; target: number; missing: number; foods: Suggestion[] }

/** Close enough to the reference to leave it alone; portions are estimates anyway */
const ENOUGH = 0.9

/**
 * The nutrients furthest below their target, each with foods to add. A food ranks higher when one portion closes more of
 * the gap and also helps with other gaps. No food is suggested twice, and no more than two from the same group per nutrient (omega-3 only comes from fish and seafood).
 */
export function gapsFor(have: number[], targets: number[], opts: { week?: boolean; eaten?: string[]; hidden?: string[]; cheapOnly?: boolean; count?: number } = {}): Gap[] {
  const { week = false, eaten = [], hidden = [], cheapOnly = false, count = 3 } = opts
  const share = (i: number) => have[i] / targets[i]
  const short = NUTRIENTS.map((_, i) => i).filter((i) => (week || !NUTRIENTS[i].weekly) && share(i) < ENOUGH).sort((a, b) => share(a) - share(b))
  const used = new Set([...eaten, ...hidden])
  return short.slice(0, count).map((i) => {
    const missing = targets[i] - have[i]
    const gives = (f: Food, j: number) => (f.n[j] * f.p) / 100
    const ranked = FOODS
      .filter((f) => f.f?.includes(cheapOnly ? 'c' : 'r') && !used.has(f.k) && gives(f, i) >= targets[i] * (NUTRIENTS[i].weekly ? 0.4 : 0.08))
      .map((f) => ({
        food: f,
        adds: gives(f, i),
        score: Math.min(1, gives(f, i) / missing) + 0.1 * short.filter((j) => j !== i).reduce((n, j) => n + Math.min(1, gives(f, j) / (targets[j] - have[j])), 0),
      }))
      .sort((a, b) => b.score - a.score)
    const foods: Suggestion[] = []
    const groups = new Map<string, number>()
    for (const { food, adds } of ranked) {
      if (foods.length === 3) break
      if (!NUTRIENTS[i].weekly && (groups.get(food.c) ?? 0) >= 2) continue
      groups.set(food.c, (groups.get(food.c) ?? 0) + 1)
      foods.push({ food, adds })
      used.add(food.k)
    }
    return { index: i, nutrient: NUTRIENTS[i], have: have[i], target: targets[i], missing, foods: foods.sort((a, b) => b.adds - a.adds) }
  })
}

/** Foods that usually cost more, what to buy instead, and the nutrient the swap is about. */
const SWAPS: [string[], string[], NutrientKey][] = [
  [['salmon', 'smoked-salmon', 'trout'], ['sardines', 'mackerel'], 'omega3'],
  [['white-fish', 'shrimp', 'squid'], ['tuna-can', 'mussels'], 'protein'],
  [['chicken-breast', 'turkey', 'roast-chicken'], ['chicken-thigh', 'egg'], 'protein'],
  [['beef-steak', 'minced-beef', 'lamb', 'veal', 'duck'], ['lentils', 'egg', 'chicken-thigh'], 'protein'],
  [['dried-ham', 'saucisson'], ['egg', 'tuna-can'], 'protein'],
  [['seitan', 'tempeh', 'veggie-patty'], ['tofu', 'lentils'], 'protein'],
  [['skyr', 'greek-yogurt'], ['fromage-blanc'], 'protein'],
  [['whey'], ['fromage-blanc', 'egg'], 'protein'],
  [['quinoa'], ['bulgur', 'lentils'], 'fiber'],
  [['sweet-potato'], ['potato'], 'carbs'],
  [['muesli', 'cereal', 'cereal-bar'], ['oats'], 'fiber'],
  [['kale', 'asparagus', 'brussels-sprouts', 'artichoke'], ['cabbage', 'broccoli'], 'fiber'],
  [['avocado'], ['peanuts', 'olive-oil'], 'fat'],
  [['almonds', 'walnuts', 'hazelnuts', 'cashews', 'pistachios', 'pumpkin-seeds', 'chia'], ['peanuts', 'sunflower-seeds'], 'magnesium'],
  [['strawberries', 'raspberries', 'blueberries', 'berries', 'mango', 'pineapple', 'bell-pepper'], ['orange', 'kiwi', 'clementine'], 'vitc'],
  [['orange-juice', 'smoothie'], ['orange'], 'vitc'],
  [['dates', 'dried-figs', 'dried-apricots'], ['prunes', 'raisins'], 'fiber'],
  [['comte', 'parmesan', 'feta', 'goat-cheese', 'mozzarella', 'raclette'], ['emmental'], 'calcium'],
  [['almond-milk', 'soy-milk'], ['milk'], 'calcium'],
]
export interface Swap { from: Food; nutrient: Nutrient; fromGives: number; to: Suggestion[] }

/** Cheaper swaps for the given foods, in the same order, skipping what she said she doesn't eat. */
export function swapsFor(keys: string[], hidden: string[] = []): Swap[] {
  return [...new Set(keys)].flatMap((k) => {
    const rule = SWAPS.find(([from]) => from.includes(k))
    const from = BY_KEY.get(k)
    if (!rule || !from) return []
    const i = NUTRIENTS.findIndex((n) => n.key === rule[2])
    const gives = (f: Food) => (f.n[i] * f.p) / 100
    const to = rule[1].filter((x) => !hidden.includes(x)).map((x) => BY_KEY.get(x)!).map((food) => ({ food, adds: gives(food) }))
    return to.length ? [{ from, nutrient: NUTRIENTS[i], fromGives: gives(from), to }] : []
  })
}
export const SWAP_FOODS = SWAPS.flatMap(([a, b]) => [...a, ...b])

/** "12 g", "0.4 g", "340 mg" */
export function formatAmount(n: number, unit: 'g' | 'mg', lang: Lang): string {
  return `${n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: n < 10 ? 1 : 0 })} ${unit}`
}
