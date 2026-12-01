import { describe, expect, it } from 'vitest'
import { formatKg, formatSets, levelFor, startOfWeek, suggest } from './progression'

describe('suggest', () => {
  it('asks for a starting weight the first time', () => {
    expect(suggest(undefined, 3, 8, 12, 2.5)).toEqual({ weight: 0, reps: [8, 8, 8], kind: 'first' })
  })

  it('adds one step once every set hits the top of the range', () => {
    const s = suggest([{ w: 45, r: 12 }, { w: 45, r: 12 }, { w: 45, r: 12 }], 3, 8, 12, 2.5)
    expect(s).toEqual({ weight: 47.5, reps: [8, 8, 8], kind: 'add-weight' })
  })

  it('keeps the weight and adds a rep per set otherwise', () => {
    const s = suggest([{ w: 45, r: 10 }, { w: 45, r: 10 }, { w: 45, r: 8 }], 3, 8, 12, 2.5)
    expect(s).toEqual({ weight: 45, reps: [11, 11, 9], kind: 'add-reps' })
  })

  it('never suggests more reps than the top of the range', () => {
    const s = suggest([{ w: 20, r: 12 }, { w: 20, r: 12 }, { w: 20, r: 10 }], 3, 8, 12, 2)
    expect(s.reps).toEqual([12, 12, 11])
  })

  it('does not add weight for bodyweight exercises', () => {
    const s = suggest([{ w: 0, r: 15 }, { w: 0, r: 15 }], 2, 10, 15, 0)
    expect(s.kind).toBe('add-reps')
  })
})

describe('formatSets', () => {
  it('groups sets with the same weight', () => {
    expect(formatSets([{ w: 45, r: 10 }, { w: 45, r: 10 }, { w: 45, r: 8 }])).toBe('45 kg × 10, 10, 8')
  })
  it('lists mixed weights', () => {
    expect(formatSets([{ w: 45, r: 10 }, { w: 47.5, r: 8 }])).toBe('45×10, 47.5×8')
  })
})

describe('levels and weeks', () => {
  it('computes level progress', () => {
    expect(levelFor(0).level).toBe(1)
    expect(levelFor(23)).toEqual({ level: 3, progress: 0.3, toNext: 7 })
  })
  it('starts weeks on Monday', () => {
    const tue = new Date(2026, 11, 1, 18, 30)
    const mon = startOfWeek(tue)
    expect(mon.getDay()).toBe(1)
    expect(mon.getDate()).toBe(30)
  })
})

describe('formatKg', () => {
  it('keeps machine add-on weights exact', () => {
    expect(formatKg(6.25)).toBe('6.25')
    expect(formatKg(11.25)).toBe('11.25')
    expect(formatKg(7.5)).toBe('7.5')
    expect(formatKg(20)).toBe('20')
    expect(formatKg(0.1 + 0.2)).toBe('0.3')
  })
})
