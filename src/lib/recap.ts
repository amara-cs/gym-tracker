import { getExercise, type Exercise } from '../data/library'
import { MUSCLE_GROUPS, type MuscleKey } from './muscles'
import { LEVELS, levelFor } from './progression'
import { readSets } from './timed'

interface WorkoutLike {
  routineId?: string
  finishedAt: number | null
  exercises: { exerciseId: string; done: { w: number; r: number }[] }[]
}

/** Every finished workout is worth the same XP, so levels stay tied to workout count. */
export const XP_PER_WORKOUT = 100

export interface XpState {
  level: number
  /** XP earned inside the current level */
  xp: number
  /** XP the current level spans (null at the top level) */
  span: number | null
  total: number
}

export function xpFor(workouts: number): XpState {
  const { level } = levelFor(workouts)
  const cur = LEVELS[level - 1]
  const next = LEVELS[level]
  return {
    level,
    xp: (workouts - cur) * XP_PER_WORKOUT,
    span: next === undefined ? null : (next - cur) * XP_PER_WORKOUT,
    total: workouts * XP_PER_WORKOUT,
  }
}

const DAY = 24 * 60 * 60 * 1000
/** Days since 1970 in local time, so a 23:30 workout counts for that evening. */
export function localDay(ms: number): number {
  const d = new Date(ms)
  return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)
}
/** Local midnight of a localDay number. */
export function dayStart(day: number): number {
  const d = new Date(day * DAY)
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime()
}

/** Training days stay in a streak when at most one rest day sits between them. */
export const MAX_GAP_DAYS = 2

export interface Streak {
  /** Training days in the current streak (0 if it has ended) */
  current: number
  best: number
  /** Last day she can train to keep the streak going, as local midnight; null when there is no streak */
  keepBy: number | null
  /** Best streak that ended before the current one started */
  previousBest: number
}

export function streakFor(finishedAts: number[], now = Date.now()): Streak {
  const days = [...new Set(finishedAts.map(localDay))].sort((a, b) => a - b)
  if (!days.length) return { current: 0, best: 0, keepBy: null, previousBest: 0 }
  let best = 1
  let previousBest = 0
  let run = 1
  for (let i = 1; i < days.length; i++) {
    if (days[i] - days[i - 1] <= MAX_GAP_DAYS) run++
    else { previousBest = Math.max(previousBest, run); run = 1 }
    best = Math.max(best, run)
  }
  const last = days[days.length - 1]
  const alive = localDay(now) - last <= MAX_GAP_DAYS
  return { current: alive ? run : 0, best, keepBy: alive ? dayStart(last + MAX_GAP_DAYS) : null, previousBest }
}

/** Muscle area (the Library chips: lats, mid back, quads, ...) for each fine muscle key. */
const AREAS = MUSCLE_GROUPS.flatMap((g) => g.muscles)
const AREA_OF = new Map<MuscleKey, (typeof AREAS)[number]>(AREAS.flatMap((a) => a.keys.map((k) => [k, a] as const)))

export interface MuscleWork {
  key: string
  name: { en: string; fr: string }
  /** Sets where it was a main muscle count 1, helping muscle 0.5 */
  sets: number
}

/** Muscle areas this workout trained, most worked first. */
export function musclesWorked(w: WorkoutLike, lookup: (id: string) => Exercise | undefined): MuscleWork[] {
  const out = new Map<string, MuscleWork>()
  for (const e of w.exercises) {
    const ex = lookup(e.exerciseId)
    if (!ex || !e.done.length) continue
    // One credit per area per exercise, at the highest level any of its muscles reach
    const levels = new Map<string, number>()
    for (const [k, v] of Object.entries(ex.muscles) as [MuscleKey, number][]) {
      const area = AREA_OF.get(k)
      if (area) levels.set(area.key, Math.max(levels.get(area.key) ?? 0, v))
    }
    for (const [key, v] of levels) {
      const area = AREAS.find((a) => a.key === key)!
      const prev = out.get(key) ?? { key, name: area.name, sets: 0 }
      prev.sets += e.done.length * (v >= 3 ? 1 : 0.5)
      out.set(key, prev)
    }
  }
  return [...out.values()].sort((a, b) => b.sets - a.sets)
}

/** Total kg moved (weight × reps over every set; cardio and planks don't count). */
export function volume(w: WorkoutLike): number {
  return w.exercises.reduce((n, e) => n + readSets(getExercise(e.exerciseId), e.done).reduce((m, s) => m + s.w * s.r, 0), 0)
}

/** The last finished workout of the same routine before this one. */
export function previousOfRoutine<T extends WorkoutLike>(w: T, finished: T[]): T | undefined {
  if (!w.routineId || !w.finishedAt) return undefined
  return finished
    .filter((f) => f !== w && f.routineId === w.routineId && (f.finishedAt ?? 0) < (w.finishedAt ?? 0))
    .sort((a, b) => (b.finishedAt ?? 0) - (a.finishedAt ?? 0))[0]
}
