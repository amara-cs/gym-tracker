export interface SetEntry {
  w: number
  r: number
}

export interface Suggestion {
  /** Suggested weight in kg for today */
  weight: number
  /** Rep target per set for today */
  reps: number[]
  /** Why: 'first' (no history), 'add-weight' (top of the range reached), 'add-reps' */
  kind: 'first' | 'add-weight' | 'add-reps'
}

const round = (n: number) => Math.round(n * 100) / 100

/**
 * Double progression: stay at a weight until every working set reaches the top of the
 * rep range, then add one weight step and start again at the bottom of the range.
 */
export function suggest(last: SetEntry[] | undefined, sets: number, repMin: number, repMax: number, step: number, repStep = 1): Suggestion {
  if (!last || last.length === 0) {
    return { weight: 0, reps: Array.from({ length: sets }, () => repMin), kind: 'first' }
  }
  const topWeight = Math.max(...last.map((s) => s.w))
  const working = last.filter((s) => s.w === topWeight)
  const allTop = working.length >= Math.min(sets, last.length) && working.every((s) => s.r >= repMax)
  if (allTop && step > 0) {
    return { weight: round(topWeight + step), reps: Array.from({ length: sets }, () => repMin), kind: 'add-weight' }
  }
  // Same weight: aim for one more rep (or `repStep` more minutes) on each set, capped at the top of the range
  const reps = Array.from({ length: sets }, (_, i) => {
    const prev = last[i]?.w === topWeight ? last[i].r : repMin
    return Math.min(repMax, Math.max(repMin, prev + repStep))
  })
  return { weight: topWeight, reps, kind: 'add-reps' }
}

/** Up to two decimals, so machine add-on weights like 6.25 kg show exactly. */
export const formatKg = (w: number) => String(Math.round(w * 100) / 100)

export const formatSets = (sets: SetEntry[], bodyweight = false) => {
  if (!sets.length) return ''
  if (bodyweight) return sets.map((s) => s.r).join(', ') + ' reps'
  const sameWeight = sets.every((s) => s.w === sets[0].w)
  if (sameWeight) return `${formatKg(sets[0].w)} kg × ${sets.map((s) => s.r).join(', ')}`
  return sets.map((s) => `${formatKg(s.w)}×${s.r}`).join(', ')
}

/** Monday 00:00 of the week containing `d`, local time. */
export function startOfWeek(d = new Date()): Date {
  const out = new Date(d)
  const day = (out.getDay() + 6) % 7
  out.setHours(0, 0, 0, 0)
  out.setDate(out.getDate() - day)
  return out
}

/** Gorilla levels unlock by total finished workouts. */
export const LEVELS = [0, 10, 20, 30, 50, 75, 100, 150]

export function levelFor(workouts: number): { level: number; progress: number; toNext: number | null } {
  let level = 1
  for (let i = 0; i < LEVELS.length; i++) if (workouts >= LEVELS[i]) level = i + 1
  const cur = LEVELS[level - 1]
  const next = LEVELS[level]
  if (next === undefined) return { level, progress: 1, toNext: null }
  return { level, progress: (workouts - cur) / (next - cur), toNext: next - workouts }
}

export const LEVEL_NAMES: { en: string; fr: string }[] = [
  { en: 'Baby gorilla', fr: 'Bébé gorille' },
  { en: 'Juvenile', fr: 'Jeune gorille' },
  { en: 'Young silverback', fr: 'Jeune dos argenté' },
  { en: 'Silverback', fr: 'Dos argenté' },
  { en: 'Alpha silverback', fr: 'Dos argenté alpha' },
  { en: 'Troop leader', fr: 'Chef de troupe' },
  { en: 'Mountain legend', fr: 'Légende des montagnes' },
  { en: 'King of the jungle', fr: 'Roi de la jungle' },
]
