import { clean, correct, foodAt, FOODS, getFood, root, SEPARATORS, STOP, TOKEN, type Food, type MealItem } from './foods'
import type { Lang } from '../i18n'

/**
 * My meals: reads a sentence like "chicken and pasta" with the built-in food list (no AI service, works offline),
 * adds up the nutrients and suggests what to add. Amounts are typical portions unless she gives one ("200 g rice", "2 eggs"),
 * and she can change them afterwards.
 */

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
/** Preparation words and things without nutrients worth counting: recognized, but they add nothing. */
const SKIP = words('grilled roasted roast fried baked boiled steamed cooked raw fresh homemade plain dry hot cold warm light organic mixed leftover leftovers healthy good yummy grille grillee roti rotie frit frite-huile cuit cuite cru crue frais fraiche maison fait nature vapeur chaud chaude froid froide leger legere bio four poele poelee saute sautee vegan vegetarian vegetarien water eau sparkling gazeuse coffee cafe espresso expresso decaf tea the-vert tisane infusion matcha salt pepper sel poivre spice epice herbs herbe garlic ail drink boisson coca-zero zero sauce restant reste assaisonnement plat dish meal repas food nourriture wok stir fry corail homemade style very tres vert rouge blanc noir green red black white entier entiere whole vanille vanilla cannelle cinnamon creatine creatin collagene collagen vitamine vitamines vitamin vitamins allege leger sucre-non dur dure mou hard soft doux douce sec seche morceau facon filet pave darne fillet cuisse escalope cote epaule rable medjool gluant tian roll yassa tandoori tikka marine marinated pane apero aperitif tapas full fat free skin peau all fines toastee toasted poeler cocotte assortiment')
const NUMBERS: Record<string, number> = { un: 1, une: 1, a: 1, an: 1, one: 1, two: 2, deux: 2, three: 3, trois: 3, four: 4, quatre: 4, five: 5, cinq: 5, six: 6, seven: 7, sept: 7, eight: 8, huit: 8, ten: 10, dix: 10 }
const HALF = words('half demi demie moitie')
const GRAMS: Record<string, number> = { g: 1, gr: 1, gramme: 1, gram: 1, kg: 1000, ml: 1, cl: 10, l: 1000, tbsp: 15, tablespoon: 15, tsp: 5, teaspoon: 5, cas: 15, handful: 30, poignee: 30 }
const SLICE = words('slice tranche')
const PORTION = words('piece morceau square carre')
/** A part of a pizza is a slice, a part of a pie is a portion */
const PART = words('part quart quartier')
/** "A punnet of raspberries" is a portion, not one raspberry */
const CONTAINER = words('bowl bol plate assiette cup tasse glass verre portion serving barquette boite can canette pot sachet saladier ramequin mug bag box punnet jar bouteille bottle')
const SIZE: Record<string, number> = { small: 0.7, petit: 0.7, petite: 0.7, big: 1.4, large: 1.4, grand: 1.4, grande: 1.4, gros: 1.4, grosse: 1.4 }

/** Dishes whose average recipe already holds these, so "chicken sandwich" doesn't count the chicken twice. "@protein" is a whole group. */
const HOLDS: Record<string, string[]> = {
  bolognese: ['pasta', 'minced-beef', 'tomato-sauce'], carbonara: ['pasta', 'bacon', 'cream'], lasagna: ['pasta', 'minced-beef'], ravioli: ['pasta'],
  'asian-noodles': ['pasta', 'rice-noodles', '@protein'], 'instant-noodles': ['pasta'], 'fried-rice': ['rice'], risotto: ['rice'],
  sandwich: ['@protein', 'tuna-can', 'cheese', 'baguette', 'sandwich-bread', 'butter'], wrap: ['@protein', 'cheese', 'tortilla', 'caesar'], burger: ['@protein', 'cheese'],
  kebab: ['@protein', 'pita'], burrito: ['@protein', 'cheese', 'tortilla'], fajita: ['@protein', 'tortilla'], pizza: ['@protein', 'cheese', 'mozzarella', 'goat-cheese', 'mushrooms'],
  curry: ['@protein', 'coconut-milk'], tagine: ['@protein'], 'couscous-meat': ['@protein', 'couscous-grain'], caesar: ['chicken-breast', 'lettuce', 'parmesan'],
  omelette: ['egg'], quiche: ['bacon'], parmentier: ['minced-beef', 'duck', 'mash'], croque: ['ham', 'cheese'], 'spring-roll': ['shrimp'], sushi: ['salmon', 'rice'],
  'lentil-soup': ['lentils'], cassoulet: ['duck', 'white-beans'],
}

interface Quantity { n?: number; grams?: number; slice?: boolean; part?: boolean; container?: boolean; size: number }

function amount(f: Food, name: string, q: Quantity): number {
  const n = q.n ?? 1
  let g: number
  if (q.grams) g = n * q.grams
  // A slice is one piece of ham or bread, but not a whole tomato or cucumber
  else if (q.slice) g = n * (f.u && f.u <= 60 ? f.u : f.k === 'pizza' || f.l === 'pizza' ? 100 : f.c === 'sweet' ? f.p : 30)
  else if (q.n === undefined) g = f.p
  // "Half a baguette" is a whole loaf halved, not a slice
  else if (f.k === 'baguette' && name === 'baguette') g = n * 250
  // A bare number above 20 is almost always grams ("150 chicken")
  else if (n > 20) g = n
  else if (q.part) g = n * (f.k === 'pizza' || f.l === 'pizza' ? 100 : f.p)
  else g = n * (q.container ? f.p : f.u ?? f.p)
  return Math.max(1, Math.round(g * q.size))
}

export function parseMeal(text: string, lang: Lang): { items: MealItem[]; unknown: string[] } {
  const cleaned = clean(text)
    .replace(/½|1\/2/g, ' half ')
    .replace(/cuill?eres?\s+a\s+(la\s+)?(soupe|table)|\bc\.?\s*a\s+(la\s+)?s\b/g, ' tbsp ')
    .replace(/cuill?eres?\s+a\s+(la\s+)?(cafe|the)|\bc\.?\s*a\s+(la\s+)?c\b/g, ' tsp ')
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
    const toks: string[] = []
    // Where "with" stood: a library food's name doesn't run across it
    const breaks: number[] = []
    seg.forEach((w, j) => {
      if (w === 'avec' || w === 'with') breaks.push(toks.length)
      // "l" is a liter after a number, otherwise the French article
      if (!STOP.has(w) || (w === 'l' && /^\d/.test(seg[j - 1] ?? ''))) toks.push(w)
    })
    const roots = toks.map((w) => { const r = root(w); return /^\d|^pct/.test(w) || NUMBERS[w] !== undefined || known(w, r) ? r : correct(r) })
    const soft = (w: string) => known(w, w)
    const hits: { items: MealItem[]; holds: string[]; counted: boolean }[] = []
    let q: Quantity = { size: 1 }
    let i = 0
    while (i < toks.length) {
      const w = toks[i]
      const r = roots[i]
      const num = /^\d/.test(w) ? Number(w.replace(',', '.')) : NUMBERS[w]

      // Food names come first: "petit suisse" is a name, not a size
      const end = breaks.find((b) => b > i) ?? toks.length
      const hit = foodAt(roots, i, end, lang, soft)
      if (hit) {
        i += hit.used
        // "pasta 200 g": the amount can also come after the food
        const unit = GRAMS[root(toks[i + 1] ?? '')]
        if (q.n === undefined && /^\d/.test(toks[i] ?? '') && unit) {
          q = { ...q, n: Number(toks[i].replace(',', '.')), grams: unit }
          i += 2
        }
        if (hit.food) hits.push({ items: [{ food: hit.food.k, g: amount(hit.food, hit.words.join(' '), q) }], holds: HOLDS[hit.food.k] ?? HOLDS[hit.food.l ?? ''] ?? [], counted: q.n !== undefined })
        else {
          const times = (q.grams ? 1 : Math.min(q.n ?? 1, 5)) * q.size
          hits.push({ items: hit.items.map((it) => ({ ...it, g: Math.round(it.g * times) })), holds: hit.items.map((it) => it.food), counted: q.n !== undefined })
        }
        q = { size: 1 }
        continue
      }
      if (num !== undefined) q.n = (q.n !== undefined && q.n < 1 ? q.n : 1) * num
      else if (HALF.has(w)) q.n = (q.n ?? 1) * 0.5
      else if (GRAMS[r] && (q.n !== undefined || r.length > 2)) q.grams = GRAMS[r]
      else if (SLICE.has(r)) q.slice = true
      else if (PART.has(r)) q.part = true
      else if (CONTAINER.has(r)) q.container = true
      else if (SIZE[w]) q.size = SIZE[w]
      else if (!known(w, r)) unknown.push(w)
      i++
    }
    const seen = new Set<string>()
    for (const h of hits) {
      const f = getFood(h.items[0].food)
      // "Sandwich jambon beurre" is one sandwich, however many of its words are names for it
      if (h.items.length === 1 && !h.counted && seen.has(h.items[0].food)) continue
      for (const it of h.items) seen.add(it.food)
      const inDish = h.items.length === 1 && hits.some((o) => o !== h && (o.holds.includes(h.items[0].food) || o.holds.includes(f?.l ?? '-') || o.holds.includes(`@${f?.c}`)))
      if (!inDish) for (const it of h.items) found.set(it.food, (found.get(it.food) ?? 0) + it.g)
    }
  }
  return { items: [...found].map(([food, g]) => ({ food, g })), unknown: [...new Set(unknown)] }
}

const known = (w: string, r: string) => w.length < 3 || /^(pct|nosugar|glutenfree|noalcohol)/.test(w) || SKIP.has(w) || SKIP.has(r) || PORTION.has(r) || PART.has(r) || CONTAINER.has(r) || SLICE.has(r) || HALF.has(w) || SIZE[w] !== undefined || GRAMS[r] !== undefined

// ---- Adding up and advice ----

/** Nutrient totals in the order of NUTRIENTS. */
export function totals(items: MealItem[]): number[] {
  const out = NUTRIENTS.map(() => 0)
  for (const it of items) {
    const f = getFood(it.food)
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
  const used = new Set([...eaten, ...eaten.flatMap((k) => getFood(k)?.l ?? []), ...hidden])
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
    const from = getFood(k)
    const rule = SWAPS.find(([a]) => a.includes(k) || a.includes(from?.l ?? ''))
    if (!rule || !from) return []
    const i = NUTRIENTS.findIndex((n) => n.key === rule[2])
    const gives = (f: Food) => (f.n[i] * f.p) / 100
    const to = rule[1].filter((x) => !hidden.includes(x)).map((x) => getFood(x)!).map((food) => ({ food, adds: gives(food) }))
    return to.length ? [{ from, nutrient: NUTRIENTS[i], fromGives: gives(from), to }] : []
  })
}
export const SWAP_FOODS = SWAPS.flatMap(([a, b]) => [...a, ...b])

/** "12 g", "0.4 g", "340 mg" */
export function formatAmount(n: number, unit: 'g' | 'mg', lang: Lang): string {
  return `${n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: n < 10 ? 1 : 0 })} ${unit}`
}
