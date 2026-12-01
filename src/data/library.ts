import { CURATED } from './curated'
import type { Lang } from '../i18n'
import type { MuscleKey, MuscleMap } from '../lib/muscles'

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

function toExercise(r: RawExercise, fr: Record<string, string>): Exercise {
  const c = CURATED[r.id]
  return {
    id: r.id,
    name: { en: r.n, fr: c?.fr ?? fr[r.id] ?? r.n },
    equipment: r.eq,
    category: r.cat,
    level: r.lvl,
    muscles: c?.m ?? r.m,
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
      cache = raw.map((r) => toExercise(r, fr))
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

/** Exercises that train the same main muscles, for the "machine taken" swap. */
export function alternatives(list: Exercise[], target: Exercise, limit = 12): Exercise[] {
  const mainKeys = Object.entries(target.muscles).filter(([, v]) => v === 3).map(([k]) => k as MuscleKey)
  if (!mainKeys.length) return []
  const score = (e: Exercise) => {
    let s = 0
    for (const k of mainKeys) if ((e.muscles[k] ?? 0) === 3) s += 3
    for (const [k, v] of Object.entries(e.muscles)) if (v === 3 && !mainKeys.includes(k as MuscleKey)) s -= 1
    if (e.curated) s += 1
    if (e.category !== 'strength') s -= 4
    return s
  }
  return list
    .filter((e) => e.id !== target.id)
    .map((e) => ({ e, s: score(e) }))
    .filter((x) => x.s >= mainKeys.length * 3 - 1)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map((x) => x.e)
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
      .then((m) => (m.default ?? m) as unknown as Record<string, string[]>)
      .catch(() => ({}))
  }
  return frInstructions
}
