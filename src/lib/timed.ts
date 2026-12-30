import type { Exercise } from '../data/library'
import type { SetEntry } from './progression'

/**
 * Exercises logged by time instead of reps. The time is kept in `r`, in minutes (0.75 = 45 seconds), with weight 0.
 * cardio: whole minutes ("20 min"); hold: planks, shown as minutes and seconds ("0:45").
 */
export type Timed = 'cardio' | 'hold'

const HOLDS = new Set(['Plank', 'Side_Bridge'])
/** Tagged as strength in the dataset, but done for time */
const CONDITIONING = new Set(['Battling_Ropes'])

export function timedKind(e: Pick<Exercise, 'id' | 'category'> | undefined): Timed | null {
  if (!e) return null
  if (HOLDS.has(e.id)) return 'hold'
  return e.category === 'cardio' || CONDITIONING.has(e.id) ? 'cardio' : null
}

/** Longest time that can be entered, in minutes */
export const MAX_MINUTES: Record<Timed, number> = { cardio: 600, hold: 10 }
/** Size of one +/- tap, in minutes */
export const TIME_STEP: Record<Timed, number> = { cardio: 1, hold: 0.25 }

export const DEFAULT_TARGET: Record<Timed, { sets: number; repMin: number; repMax: number }> = {
  cardio: { sets: 1, repMin: 10, repMax: 20 },
  hold: { sets: 3, repMin: 0.5, repMax: 1 },
}

/**
 * Before minutes existed these exercises were logged as reps. For cardio the number she typed is read as minutes;
 * for planks anything above 10 is read as seconds, since nobody holds a plank that many minutes.
 */
const minutes = (kind: Timed, r: number) => (kind === 'hold' && r > MAX_MINUTES.hold ? r / 60 : r)

/** Sets as they should be read: time only for timed exercises, untouched for everything else. */
export function readSets(e: Exercise | undefined, sets: SetEntry[]): SetEntry[] {
  const kind = timedKind(e)
  return kind ? sets.map((s) => ({ w: 0, r: minutes(kind, s.r) })) : sets
}

/** The target range of a routine entry. Planks still carrying a rep range (8-12) get the default time instead. */
export function readTarget(e: Exercise | undefined, it: { repMin: number; repMax: number }): { repMin: number; repMax: number } {
  if (timedKind(e) !== 'hold' || it.repMax <= MAX_MINUTES.hold) return { repMin: it.repMin, repMax: it.repMax }
  if (it.repMax <= 15) return { repMin: DEFAULT_TARGET.hold.repMin, repMax: DEFAULT_TARGET.hold.repMax }
  return { repMin: it.repMin > MAX_MINUTES.hold ? it.repMin / 60 : it.repMin, repMax: it.repMax / 60 }
}

/** "20" for cardio, "0:45" for planks. */
export function formatTime(kind: Timed, min: number): string {
  if (kind === 'cardio') return String(Math.round(min * 10) / 10)
  const s = Math.round(min * 60)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

/**
 * Typed time, in minutes. Planks accept "1:30", "130" (1:30), "45" (45 seconds) and "2" (2 minutes);
 * cardio is plain minutes.
 */
export function parseTime(kind: Timed, text: string): number | null {
  const t = text.trim().replace(',', '.')
  const colon = t.match(/^(\d*):(\d{1,2})$/)
  if (colon) return Number(colon[1] || 0) + Number(colon[2]) / 60
  const n = parseFloat(t)
  if (Number.isNaN(n) || n < 0) return null
  if (kind === 'cardio' || n < 10 || !/^\d+$/.test(t)) return n
  return n < 100 ? n / 60 : Math.floor(n / 100) + (n % 100) / 60
}
