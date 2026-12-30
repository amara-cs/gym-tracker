import { describe, expect, it } from 'vitest'
import type { Exercise } from '../data/library'
import { suggest } from './progression'
import { formatTime, parseTime, readSets, readTarget, timedKind } from './timed'

const ex = (id: string, category = 'strength') => ({ id, category }) as Exercise
const bike = ex('Bicycling_Stationary', 'cardio')
const plank = ex('Plank')
const squat = ex('Barbell_Squat')

describe('time instead of reps', () => {
  it('knows cardio and planks', () => {
    expect(timedKind(bike)).toBe('cardio')
    expect(timedKind(plank)).toBe('hold')
    expect(timedKind(ex('Side_Bridge'))).toBe('hold')
    expect(timedKind(squat)).toBeNull()
  })

  it('reads old logs that were saved as weight and reps', () => {
    expect(readSets(bike, [{ w: 5, r: 20 }])).toEqual([{ w: 0, r: 20 }])
    expect(readSets(plank, [{ w: 0, r: 45 }, { w: 0, r: 1.5 }])).toEqual([{ w: 0, r: 0.75 }, { w: 0, r: 1.5 }])
    expect(readSets(squat, [{ w: 60, r: 45 }])).toEqual([{ w: 60, r: 45 }])
  })

  it('turns an old plank rep range into a time', () => {
    expect(readTarget(plank, { repMin: 8, repMax: 12 })).toEqual({ repMin: 0.5, repMax: 1 })
    expect(readTarget(plank, { repMin: 30, repMax: 60 })).toEqual({ repMin: 0.5, repMax: 1 })
    expect(readTarget(plank, { repMin: 1, repMax: 2 })).toEqual({ repMin: 1, repMax: 2 })
    expect(readTarget(bike, { repMin: 8, repMax: 12 })).toEqual({ repMin: 8, repMax: 12 })
  })

  it('formats and reads typed times', () => {
    expect(formatTime('cardio', 20)).toBe('20')
    expect(formatTime('hold', 0.75)).toBe('0:45')
    expect(formatTime('hold', 0.83)).toBe('0:50')
    expect(parseTime('cardio', '25')).toBe(25)
    expect(parseTime('hold', '45')).toBe(0.75)
    expect(parseTime('hold', '130')).toBe(1.5)
    expect(parseTime('hold', '1:30')).toBe(1.5)
    expect(parseTime('hold', '2')).toBe(2)
    expect(parseTime('hold', '')).toBeNull()
  })

  it('suggests 15 more seconds for planks, up to the top of the range', () => {
    expect(suggest([{ w: 0, r: 0.5 }, { w: 0, r: 1 }], 2, 0.5, 1, 0, 0.25).reps).toEqual([0.75, 1])
  })
})
