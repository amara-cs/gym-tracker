import { CURATED } from './curated'
import { EXTRA_EXERCISES } from './extra'
import type { Lang } from '../i18n'
import { MUSCLE_GROUPS, type MuscleKey, type MuscleMap } from '../lib/muscles'

interface RawExercise {
  id: string
  n: string
  eq: string
  cat: string
  lvl: string
  m: MuscleMap
  img: string[]
  ins: string[]
}

export interface Exercise {
  id: string
  name: { en: string; fr: string }
  equipment: string
  category: string
  level: string
  muscles: MuscleMap
  images: string[]
  instructions: string[]
  cues?: { en: string[]; fr: string[] }
  step: number
  bodyweight: boolean
  video?: string
  aliases: string[]
  curated: boolean
}

const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
export const imageUrl = (path: string) => IMAGE_BASE + path

function defaultStep(eq: string): number {
  if (eq === 'dumbbell' || eq === 'kettlebells') return 2
  if (eq === 'body only') return 0
  return 2.5
}

/** Exercises the source dataset tags with the wrong main muscle. */
const MUSCLE_FIXES: Record<string, MuscleMap> = {
  Cable_Hip_Adduction: { adductors: 3 },
  Hip_Flexion_with_Band: { quads: 2, abs: 1 },
  Flutter_Kicks: { abs: 3, quads: 1 },
  Cable_Internal_Rotation: { pecLower: 1, deltFront: 1 },
}

function toExercise(r: RawExercise, fr: Record<string, string>): Exercise {
  const c = CURATED[r.id]
  return {
    id: r.id,
    name: { en: r.n, fr: c?.fr ?? fr[r.id] ?? r.n },
    equipment: r.eq,
    category: r.cat,
    level: r.lvl,
    muscles: c?.m ?? MUSCLE_FIXES[r.id] ?? r.m,
    images: r.img,
    instructions: r.ins,
    cues: c?.cues,
    step: c?.step ?? defaultStep(r.eq),
    bodyweight: c?.bodyweight ?? r.eq === 'body only',
    video: c?.video,
    aliases: c?.aliases ?? [],
    curated: Boolean(c),
  }
}

let cache: Exercise[] | null = null
let byId: Map<string, Exercise> | null = null
let loading: Promise<Exercise[]> | null = null

/** Loads the library once (it lives in its own chunk so the app starts fast). */
export function loadLibrary(): Promise<Exercise[]> {
  if (cache) return Promise.resolve(cache)
  if (!loading) {
    loading = Promise.all([import('./library.json'), import('./fr-names.json')]).then(([mod, frMod]) => {
      const raw = (mod.default ?? mod) as unknown as RawExercise[]
      const fr = (frMod.default ?? frMod) as unknown as Record<string, string>
      cache = [...raw, ...EXTRA_EXERCISES].map((r) => toExercise(r, fr))
      byId = new Map(cache.map((e) => [e.id, e]))
      return cache
    })
  }
  return loading
}

export function getExercise(id: string): Exercise | undefined {
  return byId?.get(id)
}

export function exerciseName(e: Exercise | undefined, lang: Lang, fallbackId = ''): string {
  if (!e) return fallbackId.replaceAll('_', ' ')
  return e.name[lang]
}

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export type EquipmentFilter = 'all' | 'machine' | 'cable' | 'dumbbell' | 'barbell' | 'bodyweight' | 'other'

export function equipmentGroup(eq: string): Exclude<EquipmentFilter, 'all'> {
  if (eq === 'machine') return 'machine'
  if (eq === 'cable') return 'cable'
  if (eq === 'dumbbell') return 'dumbbell'
  if (eq === 'barbell' || eq === 'e-z curl bar') return 'barbell'
  if (eq === 'body only') return 'bodyweight'
  return 'other'
}

export interface SearchOptions {
  /** Only exercises where one of these is a main muscle */
  muscles?: MuscleKey[]
  equipment?: EquipmentFilter
  includeStretches?: boolean
}

export function searchExercises(list: Exercise[], query: string, opts: SearchOptions = {}): Exercise[] {
  const q = normalize(query.trim())
  const words = q.split(/\s+/).filter(Boolean)
  const filtered = list.filter((e) => {
    if (opts.muscles?.length && !opts.muscles.some((k) => (e.muscles[k] ?? 0) >= 3)) return false
    if (opts.equipment && opts.equipment !== 'all' && equipmentGroup(e.equipment) !== opts.equipment) return false
    if (!opts.includeStretches && !words.length && e.category === 'stretching') return false
    if (!words.length) return true
    const hay = normalize(`${e.name.en} ${e.name.fr} ${e.equipment} ${e.aliases.join(' ')}`)
    return words.every((w) => hay.includes(w))
  })
  // Checked exercises first, then strength before stretching
  const rank = (e: Exercise) => (e.curated ? 0 : 1) * 10 + (e.category === 'strength' ? 0 : e.category === 'stretching' ? 2 : 1)
  return filtered.sort((a, b) => rank(a) - rank(b) || a.name.en.localeCompare(b.name.en))
}

/** Fine muscle key → the muscle chip it belongs to (lats, mid back, quads, ...). */
const AREA_OF = new Map<MuscleKey, string>(
  MUSCLE_GROUPS.flatMap((g) => g.muscles.flatMap((m) => m.keys.map((k) => [k, m.key] as [MuscleKey, string]))),
)

/** Highest level per muscle area. Comparing areas instead of single muscles keeps two rows similar
 *  even when one lists "rhomboids" and the other "middle traps" as the main muscle. */
export function areaLevels(m: MuscleMap): Map<string, number> {
  const out = new Map<string, number>()
  for (const [k, v] of Object.entries(m)) {
    const area = AREA_OF.get(k as MuscleKey) ?? k
    out.set(area, Math.max(out.get(area) ?? 0, v ?? 0))
  }
  return out
}

const SWAP_CATEGORIES = new Set(['strength', 'powerlifting'])

/** How alike two muscle profiles are, from 0 to 1 (cosine similarity over muscle areas). */
export function similarity(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0, na = 0, nb = 0
  for (const [k, v] of a) { na += v * v; dot += v * (b.get(k) ?? 0) }
  for (const v of b.values()) nb += v * v
  return na && nb ? dot / Math.sqrt(na * nb) : 0
}

const GYM_EQUIPMENT = new Set(['machine', 'cable', 'dumbbell', 'barbell', 'e-z curl bar'])

/** Small ranking nudge toward exercises that are easy to do in a regular gym. */
function practicality(e: Exercise): number {
  let p = 0
  if (e.curated) p += 0.06
  if (GYM_EQUIPMENT.has(e.equipment)) p += 0.04
  else if (e.equipment !== 'body only') p -= 0.04
  if (/\b(bands?|chains?)\b/i.test(e.name.en)) p -= 0.06
  if (e.level === 'expert') p -= 0.03
  return p
}

export interface Alternative {
  exercise: Exercise
  /** How much the muscle profiles overlap, 0 to 1 */
  match: number
}

/** Close matches are shown up to MAX; if fewer than MIN are close, the next best are added down to FLOOR. */
const SWAP = { close: 0.8, floor: 0.7, min: 3, max: 5 }

/** Exercises that train the same muscles, for the "machine taken" swap. Highest overlap first. */
export function alternatives(list: Exercise[], target: Exercise): Alternative[] {
  const t = areaLevels(target.muscles)
  const mainAreas = [...t].filter(([, v]) => v === 3).map(([a]) => a)
  if (!mainAreas.length) return []
  const scored: (Alternative & { rank: number })[] = []
  for (const e of list) {
    if (e.id === target.id || !SWAP_CATEGORIES.has(e.category)) continue
    const a = areaLevels(e.muscles)
    // At least one of the target's main muscles must be a main muscle here too
    if (!mainAreas.some((area) => a.get(area) === 3)) continue
    const match = similarity(t, a)
    if (match >= SWAP.floor) scored.push({ exercise: e, match, rank: match + practicality(e) })
  }
  scored.sort((x, y) => y.rank - x.rank || x.exercise.name.en.localeCompare(y.exercise.name.en))
  const close = scored.filter((x) => x.match >= SWAP.close).slice(0, SWAP.max)
  const picked = close.length >= SWAP.min
    ? close
    : [...close, ...scored.filter((x) => x.match < SWAP.close).slice(0, SWAP.min - close.length)]
  return picked
    .sort((x, y) => y.match - x.match || y.rank - x.rank)
    .map(({ exercise, match }) => ({ exercise, match }))
}

/** Extracts the video id from common YouTube link formats. */
export function parseYouTubeId(input: string): string | null {
  const s = input.trim()
  if (/^[\w-]{11}$/.test(s)) return s
  try {
    const url = new URL(s)
    const host = url.hostname.replace(/^www\.|^m\./, '')
    if (host === 'youtu.be') return url.pathname.slice(1, 12) || null
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const v = url.searchParams.get('v')
      if (v) return v.slice(0, 11)
      const m = url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/)
      if (m) return m[1]
    }
  } catch {
    return null
  }
  return null
}

const EQUIPMENT_FR: Record<string, string> = {
  barbell: 'barre', dumbbell: 'haltères', cable: 'poulie', machine: 'machine', 'body only': 'poids du corps',
  kettlebells: 'kettlebell', bands: 'élastiques', 'medicine ball': 'médecine-ball', 'exercise ball': 'swiss ball',
  'foam roll': 'rouleau', 'e-z curl bar': 'barre EZ', other: 'autre',
}
export const equipmentName = (eq: string, lang: Lang) => (lang === 'fr' ? EQUIPMENT_FR[eq] ?? eq : eq)

export const WEIGHT_STEPS = [1, 1.25, 2, 2.5, 5]

let frInstructions: Promise<Record<string, string[]>> | null = null
/** French step-by-step instructions, loaded only when the app is in French. */
export function loadFrInstructions(): Promise<Record<string, string[]>> {
  if (!frInstructions) {
    frInstructions = import('./fr-instructions.json')
      .then((m) => ({
        ...((m.default ?? m) as unknown as Record<string, string[]>),
        ...Object.fromEntries(EXTRA_EXERCISES.map((e) => [e.id, e.insFr])),
      }))
      .catch(() => ({}))
  }
  return frInstructions
}
