import { useEffect, useSyncExternalStore } from 'react'
import picked from '../data/foods.json'
import { distance, stem } from '../data/search'
import type { Lang } from '../i18n'

/**
 * The foods "My meals" knows, and finding the one she means.
 * - About 260 hand-picked everyday foods (foods.json, always loaded) decide what a plain word like "chicken" means.
 * - A library of over 3,000 more (food-library.json, loaded in the background and kept offline by the service worker) covers the rest:
 *   the whole Ciqual 2025 table plus USDA foods for what it lacks. Built by scripts/build-foods.mjs and scripts/build-food-library.mjs.
 */

export interface Food {
  k: string
  en: string
  fr: string
  /** Group: protein, fish, legume, starch, veg, fruit, dairy, fat, dish, sweet, snack, drink, sauce */
  c: string
  /** Typical portion in grams */
  p: number
  /** Grams per piece, for foods that are counted */
  u?: number
  /** r: can be suggested as something to add; c: usually a cheap way to get its nutrients */
  f?: string
  /** Library foods: the closest hand-picked food */
  l?: string
  a: string[]
  /** Per 100 g, in the order of NUTRIENTS in meals.ts */
  n: number[]
  /** Library foods: how good a default this is when several fit */
  r?: number
}
export interface MealItem {
  food: string
  g: number
}

/** Hand-picked foods; only these are suggested as something to add */
export const FOODS = picked.foods as Food[]
const DISHES = picked.dishes as unknown as { a: string[]; parts: [string, number][] }[]
const byKey = new Map(FOODS.map((f) => [f.k, f]))
export const getFood = (key: string) => byKey.get(key)

let library: Food[] = []
let loading: Promise<void> | undefined
const listeners = new Set<() => void>()

type Row = [k: string, en: string, fr: string, c: string, p: number, u: number, l: string, a: string, n: number[], r: number]

/** Loads the big list once. If it fails (first visit without network) the hand-picked foods still work and the next call tries again. */
export function loadLibrary(): Promise<void> {
  loading ??= import('../data/food-library.json').then(
    (m) => {
      library = (m.default as unknown as Row[]).map(([k, en, fr, c, p, u, l, a, n, r]) => ({ k, en, fr, c, p, u: u || undefined, l: l || undefined, a: a ? a.split(',') : [], n, r }))
      for (const f of library) byKey.set(f.k, f)
      indexes = {}
      listeners.forEach((l) => l())
      // Sorting the names takes a moment on an older phone, so do it before she types the first meal
      if (typeof window !== 'undefined') (['fr', 'en'] as const).forEach((l, i) => setTimeout(() => indexFor(l), 800 * (i + 1)))
    },
    (err) => { loading = undefined; console.error('Food library failed to load', err) },
  )
  return loading
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
/** Loads the library and re-renders once it's in, so saved meals that use its foods show their names. */
export function useFoodLibrary(): number {
  useEffect(() => { loadLibrary() }, [])
  return useSyncExternalStore(subscribe, () => library.length)
}
export const libraryReady = () => library.length > 0
export const allFoods = () => [...FOODS, ...library]

// ---- Words ----

const words = (s: string) => new Set(s.split(' '))
export const STOP = words('with avec the of some my i ive ate had have eaten eat just de du des la le les l d au aux en j jai ai mange manger mangee mon ma mes ce cette this that for pour in on sur dans to today aujourd hui morning matin midi lunch dinner breakfast diner dejeuner petit-dejeuner dej soir evening snack gouter noon night yesterday hier it was c etait etais me moi peu bit little lot beaucoup type style')
export const SEPARATORS = words('and et plus then puis ou or also aussi')
/** Words in the tables' names that nobody types */
const FILLER = words('environ approximately around base mg fat grasse matiere teneur content moyen average standard autre other assimile minimum cacao eg ex etc parfum facon typed par ingredient tout all sort specialite prepared rechauffer rechauffe reheated')
/** How it was prepared: only used to choose between versions of the same food */
const PREP = words('cru crue cuit cuite grille grillee roti rotie frit frite poele poelee saute sautee vapeur bouilli bouillie braise braisee four eau frais fraiche surgele surgelee appertise appertisee egoutte egouttee maison artisanal nature raw cooked grilled roasted roast fried pan steamed boiled baked braised fresh frozen canned drained homemade plain filet pave darne fillet steak morceau water')
/** Words that say little on their own: "hard" or "blanc" never stands for a food whose name ends in it */
const ADJECTIVE = words('hard soft dur mou sec dry doux sweet sale salted blanc blanche white rouge red vert verte green noir noire black jaune yellow brun brown rose complet complete whole entier entiere demi leger light allege sale fin fine petit petite grand grande small big long rond round chaud chaude hot froid froide cold mixte mixed special classique classic pur pure')
/** A leading word that can be left out: "béchamel" for "sauce béchamel", "contrex" for "eau Contrex" */
const OPTIONAL_HEAD = words('sauce fromage cheese eau water gateau cake biscuit cookie boisson drink vin wine saucisse sausage pain bread viande meat preparation plat jambon ham')

const plain = (s: string) => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export const root = (w: string) => (w.endsWith('eaux') ? w.slice(0, -1) : stem(w))
export const TOKEN = /pct\d+(?:\.\d+)?|\d+(?:[.,]\d+)?|[a-z]+|[,;+&/\n.!?()]/g

/** Lowercase without accents, with the phrases that would otherwise be misread put into one word. Used on what she types and on the food names. */
export function clean(text: string): string {
  // Accents that change the word: "à" is never the English "a", and pâté is not pâtes
  return plain(text.normalize('NFC').replace(/à/gi, ' a la ').replace(/pâtés?(?![a-zà-ÿ])/gi, ' terrine ').replace(/thés?(?![a-zà-ÿ])/gi, (m) => (/é/i.test(m) ? ' tea ' : m)))
    .replace(/\bthe (glacee?s?|vert|noir|menthe|au lait|lait|peche)\b/g, 'tea $1')
    .replace(/[’']/g, ' ')
    .replace(/(\d+)(?:[.,](\d+))?\s*%/g, (_, a: string, b?: string) => ` pct${a}${b ? `.${b}` : ''} `)
    .replace(/(?:sans|without|no|zero)(?: added)? (?:sucres?|sugars?)(?: ajoutes?)?|non sucree?s?|unsweetened|sugar[- ]free/g, ' nosugar ')
    .replace(/\b(?:non|zero)?[- ]?fat[- ]?free\b|\bnon[- ]?fat\b/g, ' pct0 ').replace(/\bfull[- ]fat\b/g, ' whole ')
    .replace(/(?:sans|without|no) gluten|gluten[- ]free/g, ' glutenfree ')
    .replace(/(?:sans|without|no) alco+h?ol|(?:alcohol|alcool)[- ]free|non[- ]?alcoholi[ck]|alcohol[- ]free/g, ' noalcohol ')
    .replace(/\b(?:sans|without)\s+(?:la |le |les |the |any )?[a-z]+/g, ' ')
    .replace(/(?:4|quatre|four) (?:fromages|cheeses?)/g, ' fromage ')
    .replace(/\bm\s*(?:&|n|and|et)\s*m\s?s?\b/g, ' mnms ')
    .replace(/\bveloutes?\b/g, ' soupe ')
    .replace(/\bpb ?(?:&|and|n) ?j\b/g, ' peanut butter jelly ')
    // Names with "and" in them; everywhere else "and" starts another food
    .replace(/\b(sweet|hot|beef|peanut butter|mac|macaroni|biscuits?|spinach|rice|fish|ham|egg|cookies|ben|garlic|ail|gin|rum|surf|leek|vodka|cheese|bacon|bangers|beans|fruit) (?:and|&|n|et) (sour|butter|mushrooms?|rice|nut|broccoli|jelly|jam|cheese|gravy|artichokes?|beans|chips|bacon|cream|jerrys?|herbs?|fines herbes|tonic|cola|coke|turf|potato|mash)\b/g, '$1 $2')
}
const wordsOf = (s: string) => (clean(s).match(TOKEN) ?? []).filter((w) => /^[a-z]/.test(w) && !STOP.has(w) && !/^(a|an|un|une|one)$/.test(w) && !SEPARATORS.has(w)).map(root)

/** The names a hand-picked food can be typed as: its own name in the app language plus nicknames in both. "en:raisin" / "fr:raisin" only count in that app language. */
export function namesOf(f: Food, lang: Lang): string[] {
  return [f[lang], ...f.a]
    .filter((n) => !/^(en|fr):/.test(n) || n.startsWith(`${lang}:`))
    .map((n) => n.replace(/^(en|fr):/, '').replace(/\(.*?\)/g, ''))
}

// ---- Index ----

/** A name that is matched word for word, in order */
interface Phrase { words: string[]; items: MealItem[]; food?: Food }
/** A library food: every word it can match, and the sets of words of which at least one must be typed in full */
interface Entry { food: Food; all: Set<string>; heads: { words: string[]; weak: boolean; alias?: boolean }[] }
interface Index { phrases: Map<string, Phrase[]>; entries: Map<string, Entry[]> }
let indexes: Partial<Record<Lang, Index>> = {}
let vocabulary: Map<string, number> | undefined

/** "Églefin ou haddock, au four" → heads [eglefin], [haddock]; everything else only helps to choose */
function entryOf(f: Food, lang: Lang): Entry {
  const name = f[lang].replace(/\(.*?\)/g, ' ')
  const first = name.split(',')[0]
  const heads: Entry['heads'] = []
  const add = (w: string[], weak: boolean, alias = false) => {
    const u = [...new Set(w)]
    const same = heads.find((h) => h.words.join(' ') === u.join(' '))
    if (same) same.alias ||= alias
    else if (u.length) heads.push({ words: u, weak, alias })
  }
  const parts = first.split(lang === 'fr' ? /\s+ou\s+|\// : /\s+or\s+|\//).map((s) => wordsOf(s).filter((w) => !FILLER.has(w)))
  parts.forEach((w) => add(w, false))
  for (const n of namesOf(f, lang).slice(1)) add(wordsOf(n), false, true)
  const addWeak = (w: string[]) => { if (w.some((x) => !ADJECTIVE.has(x) && !PREP.has(x) && x.length > 2)) add(w, true) }
  for (const w of parts) if (w.length > 1 && OPTIONAL_HEAD.has(w[0])) addWeak(w.slice(1))
  if (lang === 'en') for (const w of parts) if (w.length > 1 && OPTIONAL_HEAD.has(w[w.length - 1])) addWeak(w.slice(0, -1))
  // "Atlantic herring" is a herring
  if (lang === 'en' && f.c === 'fish') for (const w of parts) if (w.length > 1) addWeak(w.slice(-1))
  const all = new Set([...wordsOf(f[lang]), ...heads.flatMap((h) => h.words)].filter((w) => !FILLER.has(w) || heads[0]?.words.includes(w)))
  return { food: f, all, heads }
}

export function indexFor(lang: Lang): Index {
  const cached = indexes[lang]
  if (cached) return cached
  const phrases = new Map<string, Phrase[]>()
  const add = (p: Phrase) => { if (p.words.length) phrases.set(p.words[0], [...(phrases.get(p.words[0]) ?? []), p]) }
  // "fr:potatoes": wedges on a French menu, so the English word doesn't count there
  const taken = new Set(library.flatMap((f) => f.a.filter((a) => a.startsWith(`${lang}:`)).map((a) => wordsOf(a.slice(3)).join(' '))))
  const has = (w: string[]) => taken.has(w.join(' ')) || phrases.get(w[0])?.some((e) => e.words.join(' ') === w.join(' '))
  for (const f of FOODS) for (const n of namesOf(f, lang)) add({ words: wordsOf(n), items: [{ food: f.k, g: f.p }], food: f })
  // The other language's name counts too, unless it means another food here (French "raisins" are grapes)
  const other = lang === 'fr' ? 'en' : 'fr'
  for (const f of FOODS) {
    const w = wordsOf(f[other].replace(/\(.*?\)/g, ''))
    if (!has(w)) add({ words: w, items: [{ food: f.k, g: f.p }], food: f })
  }
  for (const d of DISHES) for (const n of d.a) add({ words: wordsOf(n), items: d.parts.map(([food, g]) => ({ food, g })) })
  // Longest name first, so "peanut butter" wins over "peanut"
  for (const list of phrases.values()) list.sort((a, b) => b.words.length - a.words.length)

  const entries = new Map<string, Entry[]>()
  for (const f of library) {
    const e = entryOf(f, lang)
    for (const w of e.all) { const list = entries.get(w); if (list) list.push(e); else entries.set(w, [e]) }
  }
  vocabulary = undefined
  return (indexes[lang] = { phrases, entries })
}

// ---- Matching ----

/** In English these aren't the French food: "bar" is no sea bass */
const FRENCH_ONLY = words('bar pain')

export interface Hit { food?: Food; items: MealItem[]; words: string[]; used: number }

/** Hand-picked names, word for word, longest first. */
function phraseAt(ws: string[], i: number, lang: Lang): Hit | undefined {
  const p = indexFor(lang).phrases.get(ws[i])?.find((e) => e.words.every((x, j) => ws[i + j] === x))
  return p && { food: p.food, items: p.items, words: p.words, used: p.words.length }
}

interface Match { entry: Entry; used: number; content: number; named: number; score: number[] }
const better = (a: number[], b: number[]) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i]; return false }

/** The library food that explains the most words from position i on, in any order. `end` stops it at "with", since that usually adds another food. */
function libraryAt(ws: string[], i: number, end: number, lang: Lang, soft: (w: string) => boolean, partial: boolean): Match | undefined {
  let best: Match | undefined
  const entries = indexFor(lang).entries.get(ws[i]) ?? []
  for (const entry of entries) {
    const got = new Set<string>()
    let used = 0
    let prep = 0
    let content = 0
    let loose = 0
    for (let j = i; j < end; j++) {
      const w = ws[j]
      if (entry.all.has(w)) {
        if (!got.has(w)) { got.add(w); if (PREP.has(w)) prep++; else content += loose ? 0.99 : 1 }
        used = j - i + 1
      } else if (soft(w)) loose++
      else break
    }
    // The longest name she typed in full: "steak de cheval" rather than just "cheval"
    let h = -1
    entry.heads.forEach((x, k) => {
      if (!x.words.every((w) => got.has(w))) return
      const rank = (y: typeof x) => (y.weak ? 0 : 100) + y.words.length * 2 + (y.words[0] === ws[i] ? 1 : 0)
      if (h < 0 || rank(x) > rank(entry.heads[h])) h = k
    })
    // Coffee, water, herbs: known, but nothing worth counting. "Hot sauce" is a full name, so that one counts.
    if (ws.slice(i, i + used).every(soft) && (h < 0 || (entry.heads[h].words.length < 2 && !(entry.heads[h].alias && ws[i].length < 3)))) continue
    let share = 1
    if (h < 0) {
      if (!partial) continue
      share = Math.max(...entry.heads.map((x) => x.words.filter((w) => got.has(w)).length / x.words.length))
      if (share < 0.5 || (content < 2 && entries.length > 4)) continue
    }
    const head = entry.heads[h]
    // More words explained first; then a full name over a shortened one, a name that starts like hers ("sirop de pêche" is no "pêche au sirop"), a nickname written for it, the preparation she wrote, the first of two names, and the better default
    const score = [content, share, head?.weak ? 0 : 1, head?.words[0] === ws[i] ? 1 : 0, head?.alias ? 1 : 0, prep, h === 0 ? 1 : 0, entry.food.r ?? 0]
    // "Steak haché 15 %": here "steak" is part of the name
    const named = content + (head?.words.filter((w) => PREP.has(w)).length ?? 0)
    if (!best || better(score, best.score)) best = { entry, used, content, named, score }
  }
  return best
}

/**
 * The food named at position i. Hand-picked names win unless a library food explains more of what she wrote:
 * "jus" is orange juice, "jus d'ananas" is pineapple juice.
 */
export function foodAt(ws: string[], i: number, end: number, lang: Lang, soft: (w: string) => boolean): Hit | undefined {
  const own = phraseAt(ws, i, lang)
  const other = lang === 'fr' ? 'en' : 'fr'
  let m = libraryAt(ws, i, end, lang, soft, false)
  const m2 = libraryAt(ws, i, end, other, soft, false)
  if (m2 && !(lang === 'en' && FRENCH_ONLY.has(ws[i])) && (!m || m2.content > m.content)) m = m2
  if (own && (!m || m.named <= own.words.length)) return own
  // Part of a name: "chavignol" for "crottin de Chavignol"
  // Only for words few names use: "sea" or "caramel" alone could be anything
  if (!m && !own && !soft(ws[i]) && !PREP.has(ws[i]) && !ADJECTIVE.has(ws[i]) && ws[i].length > 3) m = libraryAt(ws, i, end, lang, soft, true) ?? libraryAt(ws, i, end, other, soft, true)
  if (!m) return own
  const f = m.entry.food
  return { food: f, items: [{ food: f.k, g: f.p }], words: ws.slice(i, i + m.used), used: m.used }
}

/** Every word of every name, with how much it counts when a typo could mean several */
function allWords(): Map<string, number> {
  if (vocabulary) return vocabulary
  const v = new Map<string, number>()
  const bump = (w: string, n: number) => v.set(w, Math.max(v.get(w) ?? 0, n))
  for (const lang of ['en', 'fr'] as const) {
    const { phrases, entries } = indexFor(lang)
    for (const list of phrases.values()) for (const p of list) for (const w of p.words) bump(w, p.words.length === 1 ? 3 : 2)
    for (const [w, list] of entries) bump(w, list.some((e) => e.heads.some((h) => h.words.includes(w))) ? 1 : 0)
  }
  // indexFor clears it while building
  return (vocabulary = v)
}

/** Fixes small typos before matching: "brocolli", "lentiles", "chiken". The first letter has to be right. */
export function correct(w: string): string {
  const v = allWords()
  if (w.length < 5 || v.has(w)) return w
  const max = w.length >= 9 ? 2 : 1
  let best = w
  let bestD = max + 1
  let bestN = -1
  for (const [x, n] of v) {
    if (x[0] !== w[0] || x.length < 5) continue
    const d = distance(w, x, max)
    if (d < bestD || (d === bestD && d <= max && n > bestN)) { best = x; bestD = d; bestN = n }
  }
  return best
}

// ---- Picking by hand ----

const searchCache = new Map<string, { own: string[]; first: string; other: string[] }>()

/** Foods whose name contains what she types, everyday ones first. With a group and no words, everything in that group. */
export function searchFoods(q: string, lang: Lang, group?: string): Food[] {
  const pool = group ? allFoods().filter((f) => f.c === group) : allFoods()
  const run = (ws: string[]) => pool.map((f) => {
    const id = `${lang}${f.k}`
    let c = searchCache.get(id)
    if (!c) searchCache.set(id, (c = { own: wordsOf(f[lang]), first: wordsOf(f[lang])[0] ?? '', other: [...f.a, f[lang === 'fr' ? 'en' : 'fr']].flatMap(wordsOf) }))
    const at = (list: string[], w: string) => (list.includes(w) ? 1 : list.some((x) => x.startsWith(w)) ? 0.8 : 0)
    let score = 0
    for (const w of ws) {
      const s = Math.max(at(c.own, w), 0.7 * at(c.other, w))
      if (!s) return { f, score: 0 }
      score += s
    }
    return { f, score: score / ws.length + (c.first.startsWith(ws[0]) ? 0.5 : 0) + (f.r === undefined ? 0.4 : 0.03 * Math.max(-5, f.r)) - c.own.length * 0.01 }
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.f[lang].localeCompare(b.f[lang], lang)).map((x) => x.f)

  const ws = wordsOf(q)
  if (!ws.length) return pool.sort((a, b) => Number(a.r !== undefined) - Number(b.r !== undefined) || a[lang].localeCompare(b[lang], lang))
  const hits = run(ws)
  return hits.length ? hits : run(ws.map(correct))
}
