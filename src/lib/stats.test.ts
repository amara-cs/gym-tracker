import { describe, expect, it } from 'vitest'
import { e1rm, exerciseHistory, platesPerSide, recordsIn, warmupSets, type WorkoutLike } from './stats'

const w = (id: string, day: number, sets: { w: number; r: number }[]): WorkoutLike => ({
  id, startedAt: day * 1000, finishedAt: day * 1000 + 500, exercises: [{ exerciseId: 'Lat', done: sets }],
})

describe('stats', () => {
  it('estimates a one-rep max', () => {
    expect(e1rm({ w: 45, r: 10 })).toBe(60)
    expect(e1rm({ w: 0, r: 12 })).toBe(12)
  })

  it('builds per-session history in date order', () => {
    const h = exerciseHistory([w('b', 2, [{ w: 47.5, r: 8 }]), w('a', 1, [{ w: 45, r: 10 }, { w: 45, r: 8 }])], 'Lat')
    expect(h.map((s) => s.workoutId)).toEqual(['a', 'b'])
    expect(h[0].best).toEqual({ w: 45, r: 10 })
  })

  it('detects records only when there is an earlier session to beat', () => {
    const first = w('a', 1, [{ w: 45, r: 10 }])
    const second = w('b', 2, [{ w: 47.5, r: 10 }])
    expect(recordsIn(first, [first])).toEqual([])
    expect(recordsIn(second, [first, second]).map((r) => r.exerciseId)).toEqual(['Lat'])
  })

  it('splits plates per side', () => {
    expect(platesPerSide(60)).toEqual({ plates: [20], leftover: 0 })
    expect(platesPerSide(47.5)).toEqual({ plates: [10, 2.5, 1.25], leftover: 0 })
  })

  it('suggests ramp-up sets below the working weight', () => {
    expect(warmupSets(60, 2.5, 20)).toEqual([{ w: 30, r: 8 }, { w: 42.5, r: 5 }, { w: 50, r: 3 }])
  })
})
