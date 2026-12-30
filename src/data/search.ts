import { MUSCLE_GROUPS, MUSCLE_NAMES, type MuscleKey } from '../lib/muscles'
import { equipmentGroup, equipmentName, type Exercise, type SearchOptions } from './library'

/**
 * Forgiving exercise search. She can type English or French in either app language, singular or plural,
 * gym slang ("pec deck", "side delts", "poulie"), muscle names, or make a small typo.
 * Every word is matched against names and gym nicknames (strong) and muscles and equipment (weaker);
 * results are ranked by how well they match. If nothing matches every word, the closest matches are shown.
 */

export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const STOP = new Set(['the', 'a', 'an', 'of', 'with', 'on', 'for', 'and', 'to', 'at', 'de', 'la', 'le', 'les', 'du', 'des', 'au', 'aux', 'avec', 'sur', 'pour', 'et', 'en', 'l', 'd', 'un', 'une'])

/** Light stemming so singular and plural meet: raises/raise, fessiers/fessier, abdominaux/abdominal. */
export function stem(w: string): string {
  if (w.length > 5 && w.endsWith('aux')) return w.slice(0, -3) + 'al'
  if (w.length > 3 && (w.endsWith('s') || w.endsWith('x')) && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

const tokens = (s: string) => normalize(s).split(' ').filter((w) => w && !STOP.has(w)).map(stem)

/** Words that mean the same thing at the gym, across English and French. */
const SYNONYM_GROUPS = [
  ['machine', 'appareil'],
  ['cable', 'poulie', 'pulley'],
  ['dumbbell', 'haltere', 'db'],
  ['barbell', 'barre', 'bb'],
  ['kettlebell', 'kb'],
  ['smith', 'guidee', 'guide'],
  ['raise', 'elevation', 'releve', 'lift'],
  ['lateral', 'laterale', 'side'],
  ['front', 'frontale', 'anterieur'],
  ['rear', 'arriere', 'posterieur', 'reverse', 'inverse', 'oiseau'],
  ['fly', 'flye', 'ecarte', 'butterfly', 'papillon'],
  ['press', 'developpe', 'presse'],
  ['row', 'rowing', 'tirage'],
  ['pulldown', 'tirage'],
  ['pullup', 'traction', 'chinup'],
  ['pushdown', 'extension'],
  ['curl', 'flexion'],
  ['lunge', 'fente'],
  ['deadlift', 'souleve', 'sdt', 'rdl'],
  ['calf', 'calve', 'mollet'],
  ['glute', 'fessier', 'booty', 'fesse'],
  ['hip', 'hanche'],
  ['bridge', 'pont'],
  ['ab', 'abs', 'abdo', 'abdominal', 'core', 'sangle'],
  ['oblique', 'twist', 'rotation'],
  ['chest', 'pec', 'pectoral', 'poitrine'],
  ['shoulder', 'epaule', 'delt', 'deltoid', 'deltoide'],
  ['back', 'dos'],
  ['lat', 'dorsal'],
  ['trap', 'trapeze'],
  ['bicep', 'biceps'],
  ['tricep', 'triceps'],
  ['leg', 'jambe'],
  ['thigh', 'cuisse'],
  ['quad', 'quadricep'],
  ['hamstring', 'ischio', 'ischiojambier'],
  ['adductor', 'adducteur', 'adduction'],
  ['abductor', 'abducteur', 'abduction'],
  ['lombaire', 'lumbar'],
  ['seated', 'assis', 'assise', 'sitting'],
  ['standing', 'debout'],
  ['lying', 'allonge', 'couche', 'prone'],
  ['single', 'one', 'unilateral', 'unilaterale'],
  ['rope', 'corde'],
  ['bench', 'banc'],
  ['kickback', 'kick'],
  ['shrug', 'haussement'],
  ['assisted', 'assiste', 'assistee', 'assist'],
  ['wide', 'large'],
  ['close', 'narrow', 'serre', 'serree'],
  ['upper', 'haut', 'superieur'],
]
const SYNONYMS = new Map<string, string[]>()
for (const group of SYNONYM_GROUPS) {
  const g = group.map((w) => stem(normalize(w)))
  for (const w of g) SYNONYMS.set(w, [...new Set([...(SYNONYMS.get(w) ?? []), ...g.filter((x) => x !== w)])])
}

/** Edit distance with swapped letters counting as one edit, stopping early once it exceeds `max`. */
export function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
      rowMin = Math.min(rowMin, d[i][j])
    }
    if (rowMin > max) return max + 1
  }
  return d[a.length][b.length]
}

/** How well one typed word matches one word of the exercise, from 0 to 1. */
function wordScore(q: string, h: string): number {
  if (q === h) return 1
  if (SYNONYMS.get(q)?.includes(h)) return 0.9
  if (q.length >= 2 && h.startsWith(q)) return q.length >= 3 ? 0.85 : 0.6
  if (h.length >= 4 && q.startsWith(h) && q.length - h.length <= 2) return 0.8
  if (q.length >= 4 && h.includes(q)) return 0.7
  for (const s of SYNONYMS.get(q) ?? []) if (s.length >= 5 && h.startsWith(s)) return 0.75
  if (q.length >= 4 && h.length >= 4) {
    const max = q.length >= 7 ? 2 : 1
    if (distance(q, h, max) <= max) return 0.6
  }
  return 0
}

interface Hay { name: string[]; meta: string[]; phrases: string[] }
const hayCache = new WeakMap<Exercise, Hay>()

const AREA_NAMES = new Map<MuscleKey, string[]>()
for (const g of MUSCLE_GROUPS) for (const m of g.muscles) for (const k of m.keys) {
  AREA_NAMES.set(k as MuscleKey, [...(AREA_NAMES.get(k as MuscleKey) ?? []), m.name.en, m.name.fr, g.name.en, g.name.fr])
}

function hayFor(e: Exercise): Hay {
  let h = hayCache.get(e)
  if (!h) {
    const names = [e.name.en, e.name.fr, ...e.aliases]
    const main = (Object.entries(e.muscles) as [MuscleKey, number][]).filter(([, v]) => v >= 3).map(([k]) => k)
    const meta = [
      e.equipment, equipmentName(e.equipment, 'fr'),
      ...main.flatMap((k) => [MUSCLE_NAMES.en[k], MUSCLE_NAMES.fr[k], ...(AREA_NAMES.get(k) ?? [])]),
    ]
    h = {
      name: [...new Set(names.flatMap(tokens))],
      meta: [...new Set(meta.flatMap(tokens))],
      phrases: names.map((n) => ` ${tokens(n).join(' ')} `),
    }
    hayCache.set(e, h)
  }
  return h
}

const best = (q: string, words: string[]) => words.reduce((m, h) => (m === 1 ? m : Math.max(m, wordScore(q, h))), 0)

/** Small nudge toward exercises that are easy to do in a regular gym. */
function prior(e: Exercise): number {
  return (e.curated ? 0.6 : 0) + (e.category === 'strength' || (e.category === 'cardio' && e.equipment === 'machine') ? 0.3 : e.category === 'stretching' ? -1 : 0)
}

export function searchExercises(list: Exercise[], query: string, opts: SearchOptions = {}): Exercise[] {
  const words = tokens(query)
  const eligible = list.filter((e) => {
    if (opts.muscles?.length && !opts.muscles.some((k) => (e.muscles[k] ?? 0) >= 3)) return false
    if (opts.equipment && opts.equipment !== 'all' && equipmentGroup(e.equipment) !== opts.equipment) return false
    if (!opts.includeStretches && !words.length && e.category === 'stretching') return false
    return true
  })
  if (!words.length) {
    const rank = (e: Exercise) => (e.curated ? 0 : 1) * 10 + (e.category === 'strength' ? 0 : e.category === 'stretching' ? 2 : 1)
    return eligible.sort((a, b) => rank(a) - rank(b) || a.name.en.localeCompare(b.name.en))
  }

  const phrase = ` ${words.join(' ')} `
  const scored = eligible.map((e) => {
    const h = hayFor(e)
    let score = 0
    let matched = 0
    for (const q of words) {
      const s = Math.max(3 * best(q, h.name), 1 * best(q, h.meta))
      if (s > 0) matched++
      score += s
    }
    if (words.length > 1 && h.phrases.some((p) => p.includes(phrase))) score += 3
    return { e, score: score + (matched ? prior(e) : 0), matched }
  })
  const top = Math.max(0, ...scored.map((s) => s.matched))
  if (!top) return []
  // Everything that matches every word; if nothing does, the closest matches instead of an empty list
  return scored
    .filter((s) => s.matched === top)
    .sort((a, b) => b.score - a.score || a.e.name.en.localeCompare(b.e.name.en))
    .map((s) => s.e)
}
