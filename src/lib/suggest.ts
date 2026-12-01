import type { Exercise } from '../data/library'
import type { Routine } from '../store'

/** ISO-ish week number so suggestions change once a week, not on every render. */
export function weekSeed(d = new Date()): number {
  const start = new Date(d.getFullYear(), 0, 1)
  return d.getFullYear() * 100 + Math.floor((d.getTime() - start.getTime()) / (7 * 86400000))
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr]
  let s = seed
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280
    const j = Math.floor((s / 233280) * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function usedExerciseIds(routines: Routine[], logged: Record<string, unknown>): Set<string> {
  const used = new Set<string>(Object.keys(logged))
  routines.forEach((r) => r.exercises.forEach((e) => used.add(e.exerciseId)))
  return used
}

/** Checked exercises she has not used yet, machines first, rotating weekly. */
export function tryNew(library: Exercise[], used: Set<string>, n = 4, seed = weekSeed()): Exercise[] {
  const fresh = library.filter((e) => e.curated && !used.has(e.id))
  const machines = shuffle(fresh.filter((e) => e.equipment === 'machine'), seed)
  const others = shuffle(fresh.filter((e) => e.equipment !== 'machine'), seed)
  return [...machines, ...others].slice(0, n)
}
