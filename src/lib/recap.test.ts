import { describe, expect, it } from 'vitest'
import { dayStart, localDay, previousOfRoutine, streakFor, volume, xpFor } from './recap'

const at = (y: number, m: number, d: number, h = 18) => new Date(y, m - 1, d, h).getTime()

describe('streakFor', () => {
  it('keeps the streak with one rest day in between', () => {
    // Mon, Wed, Thu, Sat
    const s = streakFor([at(2026, 11, 2), at(2026, 11, 4), at(2026, 11, 5), at(2026, 11, 7)], at(2026, 11, 8))
    expect(s.current).toBe(4)
    expect(s.best).toBe(4)
    expect(s.keepBy).toBe(dayStart(localDay(at(2026, 11, 9))))
  })

  it('breaks after two rest days in a row', () => {
    // Mon, Thu (Tue and Wed missed), Fri
    const s = streakFor([at(2026, 11, 2), at(2026, 11, 5), at(2026, 11, 6)], at(2026, 11, 6))
    expect(s.current).toBe(2)
    expect(s.best).toBe(2)
    expect(s.previousBest).toBe(1)
  })

  it('ends when she has not trained for more than one rest day', () => {
    const s = streakFor([at(2026, 11, 2), at(2026, 11, 3)], at(2026, 11, 6))
    expect(s.current).toBe(0)
    expect(s.best).toBe(2)
    expect(s.keepBy).toBeNull()
  })

  it('counts two workouts on one day once', () => {
    const s = streakFor([at(2026, 11, 2, 9), at(2026, 11, 2, 19)], at(2026, 11, 2, 20))
    expect(s.current).toBe(1)
  })
})

describe('xpFor', () => {
  it('maps workouts to XP inside the level', () => {
    expect(xpFor(0)).toMatchObject({ level: 1, xp: 0, span: 1000 })
    expect(xpFor(7)).toMatchObject({ level: 1, xp: 700, span: 1000 })
    expect(xpFor(10)).toMatchObject({ level: 2, xp: 0, span: 1000 })
    expect(xpFor(150)).toMatchObject({ level: 8, span: null })
  })
})

describe('volume and previous workout', () => {
  const mk = (routineId: string, finishedAt: number, w: number) => ({ routineId, finishedAt, exercises: [{ exerciseId: 'x', done: [{ w, r: 10 }] }] })
  it('sums weight times reps', () => {
    expect(volume(mk('a', 1, 20))).toBe(200)
  })
  it('finds the last session of the same routine', () => {
    const a1 = mk('a', 1, 20), b1 = mk('b', 2, 30), a2 = mk('a', 3, 25), a3 = mk('a', 4, 25)
    expect(previousOfRoutine(a3, [a3, a2, b1, a1])).toBe(a2)
    expect(previousOfRoutine(a1, [a3, a2, b1, a1])).toBeUndefined()
  })
})
