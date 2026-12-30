import type { RoutineExercise } from '../data/programs'
import { DEFAULT_TARGET } from './timed'

/** What a workout is put together from: her routines plus the ready-made abs and cardio blocks. */
export interface Block { id: string; name: string; exercises: RoutineExercise[] }

const REST = 60
/** Added to any workout with one tap, for when she has no routine of her own for it */
export const ABS_BLOCK: RoutineExercise[] = [
  { exerciseId: 'Cable_Crunch', sets: 3, repMin: 12, repMax: 15, restSec: REST },
  { exerciseId: 'Hanging_Leg_Raise', sets: 3, repMin: 10, repMax: 15, restSec: REST },
  { exerciseId: 'Plank', ...DEFAULT_TARGET.hold, restSec: REST },
]
export const cardioBlock = (exerciseId: string): RoutineExercise[] => [{ exerciseId, ...DEFAULT_TARGET.cardio, restSec: REST }]

/** One workout out of several blocks, in the order she picked them. An exercise that's in two of them is only done once. */
export function combine(blocks: Block[]): { routineId: string; routineIds: string[]; routineName: string; exercises: RoutineExercise[] } {
  const exercises: RoutineExercise[] = []
  for (const e of blocks.flatMap((b) => b.exercises)) {
    const same = exercises.find((x) => x.exerciseId === e.exerciseId)
    if (same) same.sets = Math.max(same.sets, e.sets)
    else exercises.push({ ...e })
  }
  const ids = blocks.map((b) => b.id)
  return {
    // The same mix in any order counts as the same workout when it's compared with last time
    routineId: ids.length === 1 ? ids[0] : [...ids].sort().join('+'),
    routineIds: ids,
    routineName: blocks.map((b) => b.name).join(' + '),
    exercises,
  }
}

/** Where the rotation stands after a workout: past everything she just did. Undefined when none of it is in the rotation. */
export function nextAfter(rotation: string[], nextIndex: number, done: string[]): number | undefined {
  const n = rotation.length
  const from = n && done.includes(rotation[nextIndex % n]) ? nextIndex % n : rotation.findIndex((id) => done.includes(id))
  if (from < 0) return undefined
  let i = from
  for (let k = 0; k < n && done.includes(rotation[i]); k++) i = (i + 1) % n
  return i
}
