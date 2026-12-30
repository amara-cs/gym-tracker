import { beforeAll, describe, expect, it } from 'vitest'
import { getExercise, loadLibrary } from '../data/library'
import { ABS_BLOCK, cardioBlock, combine, nextAfter } from './session'
import { timedKind } from './timed'

beforeAll(() => loadLibrary())

const e = (exerciseId: string, sets = 3) => ({ exerciseId, sets, repMin: 8, repMax: 12, restSec: 60 })
const legs = { id: 'legs', name: 'Legs', exercises: [e('Barbell_Squat'), e('Cable_Crunch', 2)] }
const abs = { id: 'abs', name: 'Abs', exercises: ABS_BLOCK }

describe('combining programs', () => {
  it('puts them in one workout in the order picked, without repeating an exercise', () => {
    const w = combine([legs, abs])
    expect(w.routineName).toBe('Legs + Abs')
    expect(w.exercises.map((x) => x.exerciseId)).toEqual(['Barbell_Squat', 'Cable_Crunch', 'Hanging_Leg_Raise', 'Plank'])
    expect(w.exercises[1].sets).toBe(3)
    expect(legs.exercises[1].sets).toBe(2)
  })

  it('compares the same mix in any order, and a single program with itself', () => {
    expect(combine([legs, abs]).routineId).toBe(combine([abs, legs]).routineId)
    expect(combine([legs]).routineId).toBe('legs')
  })

  it('uses exercises that exist, cardio and planks by time', () => {
    for (const x of [...ABS_BLOCK, ...cardioBlock('Stairmaster')]) expect(getExercise(x.exerciseId), x.exerciseId).toBeDefined()
    expect(timedKind(getExercise('Stairmaster'))).toBe('cardio')
    expect(timedKind(getExercise('Plank'))).toBe('hold')
  })
})

describe('what comes next', () => {
  const rotation = ['arms', 'legs', 'abs', 'back']
  it('moves past everything that was done', () => {
    expect(nextAfter(rotation, 0, ['arms'])).toBe(1)
    expect(nextAfter(rotation, 1, ['legs', 'abs'])).toBe(3)
    expect(nextAfter(rotation, 1, ['abs', 'legs'])).toBe(3)
    expect(nextAfter(rotation, 3, ['back', 'cardio'])).toBe(0)
  })
  it('follows the one she picked when it is not the suggested one', () => {
    expect(nextAfter(rotation, 0, ['back'])).toBe(0)
    expect(nextAfter(rotation, 0, ['legs'])).toBe(2)
  })
  it('leaves the rotation alone for extras only, and survives doing all of it', () => {
    expect(nextAfter(rotation, 2, ['cardio'])).toBeUndefined()
    expect(nextAfter([], 0, ['cardio'])).toBeUndefined()
    expect(nextAfter(rotation, 2, rotation)).toBe(2)
  })
})
