import { describe, expect, it } from 'vitest'
import { creatineWaterMl, dayKey, goalMl, lastDays, waterSettings } from './water'

describe('water goal', () => {
  it('adds the water needed to dissolve the creatine', () => {
    expect(creatineWaterMl(5)).toBe(400) // 357 ml rounded up
    expect(creatineWaterMl(3)).toBe(250) // 214 ml rounded up
    expect(creatineWaterMl(0)).toBe(0)
    expect(goalMl(waterSettings({ baseMl: 2000, creatineG: 5 }))).toBe(2400)
  })

  it('uses defaults for missing settings', () => {
    expect(waterSettings(undefined)).toEqual({ baseMl: 2000, creatineG: 5, servingMl: 750 })
    expect(waterSettings({ servingMl: 500 }).servingMl).toBe(500)
  })
})

describe('days', () => {
  it('keys days in local time', () => {
    expect(dayKey(new Date(2026, 11, 3, 23, 30).getTime())).toBe('2026-12-03')
  })
  it('lists the last days oldest first', () => {
    expect(lastDays(3, new Date(2027, 0, 1, 9).getTime())).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
  })
})
