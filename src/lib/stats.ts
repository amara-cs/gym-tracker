import { getExercise, type Exercise } from '../data/library'
import type { MuscleKey, MuscleLevel } from './muscles'
import type { SetEntry } from './progression'
import { readSets } from './timed'

export interface WorkoutLike {
  id: string
  startedAt: number
  finishedAt: number | null
  exercises: { exerciseId: string; done: SetEntry[] }[]
}

/** Estimated one-rep max (Epley). For bodyweight and timed sets (w = 0) the reps or minutes themselves are the score. */
export function e1rm(s: SetEntry): number {
  if (s.w <= 0) return s.r
  if (s.r <= 1) return s.w
  return Math.round(s.w * (1 + s.r / 30) * 10) / 10
}

export interface Session {
  at: number
  workoutId: string
  best: SetEntry
  bestE1rm: number
  volume: number
  sets: SetEntry[]
}

/** One entry per finished workout that included the exercise, oldest first. */
export function exerciseHistory(workouts: WorkoutLike[], exerciseId: string): Session[] {
  const out: Session[] = []
  for (const w of workouts) {
    if (!w.finishedAt) continue
    const sets = readSets(getExercise(exerciseId), w.exercises.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.done))
    if (!sets.length) continue
    let best = sets[0]
    for (const s of sets) if (e1rm(s) > e1rm(best)) best = s
    out.push({ at: w.finishedAt, workoutId: w.id, best, bestE1rm: e1rm(best), volume: sets.reduce((n, s) => n + s.w * s.r, 0), sets })
  }
  return out.sort((a, b) => a.at - b.at)
}

export interface LiftRecord { exerciseId: string; set: SetEntry; value: number; previous: number }

/** Exercises where this workout beat every earlier workout (needs at least one earlier session). */
export function recordsIn(workout: WorkoutLike, all: WorkoutLike[]): LiftRecord[] {
  const before = all.filter((w) => w.id !== workout.id && w.finishedAt && w.finishedAt < (workout.finishedAt ?? Date.now()))
  const out: LiftRecord[] = []
  for (const ex of workout.exercises) {
    if (!ex.done.length) continue
    const done = readSets(getExercise(ex.exerciseId), ex.done)
    let best = done[0]
    for (const s of done) if (e1rm(s) > e1rm(best)) best = s
    const prev = exerciseHistory(before, ex.exerciseId)
    if (!prev.length) continue
    const previous = Math.max(...prev.map((p) => p.bestE1rm))
    if (e1rm(best) > previous) out.push({ exerciseId: ex.exerciseId, set: best, value: e1rm(best), previous })
  }
  return out
}

/** Sets per fine muscle in the given workouts: 1 per set for main muscles, 0.5 for helping. */
export function setsPerMuscle(workouts: WorkoutLike[], lookup: (id: string) => Exercise | undefined): Partial<Record<MuscleKey, number>> {
  const out: Partial<Record<MuscleKey, number>> = {}
  for (const w of workouts) {
    for (const ex of w.exercises) {
      const e = lookup(ex.exerciseId)
      if (!e || !ex.done.length) continue
      for (const [k, v] of Object.entries(e.muscles) as [MuscleKey, MuscleLevel][]) {
        out[k] = (out[k] ?? 0) + ex.done.length * (v >= 3 ? 1 : 0.5)
      }
    }
  }
  return out
}

/** Exercises she has logged, with the latest session and the change since the first one. */
export function loggedLifts(workouts: WorkoutLike[]): { exerciseId: string; sessions: number; latest: Session; first: Session }[] {
  const ids = new Set<string>()
  workouts.forEach((w) => w.exercises.forEach((e) => { if (e.done.length) ids.add(e.exerciseId) }))
  return [...ids]
    .map((id) => {
      const h = exerciseHistory(workouts, id)
      return h.length ? { exerciseId: id, sessions: h.length, latest: h[h.length - 1], first: h[0] } : null
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.latest.at - a.latest.at)
}

/** Plates per side for a barbell load, greedy from the heaviest plate. */
export function platesPerSide(total: number, bar = 20, plates = [25, 20, 15, 10, 5, 2.5, 1.25]): { plates: number[]; leftover: number } {
  let side = Math.max(0, (total - bar) / 2)
  const out: number[] = []
  for (const p of plates) {
    while (side >= p - 1e-9) {
      out.push(p)
      side = Math.round((side - p) * 100) / 100
    }
  }
  return { plates: out, leftover: Math.round(side * 2 * 100) / 100 }
}

/** Ramp-up sets before the first working set: about 50% x 8, 70% x 5, 85% x 3. */
export function warmupSets(working: number, step: number, minWeight = 0): SetEntry[] {
  if (working <= 0) return []
  const round = (w: number) => (step > 0 ? Math.round(w / step) * step : Math.round(w))
  return [
    { w: Math.max(minWeight, round(working * 0.5)), r: 8 },
    { w: Math.max(minWeight, round(working * 0.7)), r: 5 },
    { w: Math.max(minWeight, round(working * 0.85)), r: 3 },
  ].filter((s, i, arr) => s.w < working && (i === 0 || s.w > arr[i - 1].w))
}
