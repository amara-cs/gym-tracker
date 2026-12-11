import { describe, expect, test } from 'vitest'
import { alternatives, loadLibrary } from './library'
import { PROGRAMS } from './programs'

describe('alternatives (machine taken swap)', () => {
  test('never more than five swaps', async () => {
    const lib = await loadLibrary()
    for (const ex of lib.filter((e) => e.curated)) expect(alternatives(lib, ex).length, ex.id).toBeLessThanOrEqual(5)
  })

  test('every exercise in the starter programs has at least one swap', async () => {
    const lib = await loadLibrary()
    const ids = new Set(PROGRAMS.flatMap((p) => p.routines.flatMap((r) => r.exercises.map((e) => e.exerciseId))))
    for (const id of ids) {
      const ex = lib.find((x) => x.id === id)
      expect(ex, id).toBeDefined()
      expect(alternatives(lib, ex!).length, id).toBeGreaterThan(0)
    }
  })

  test('seated cable row suggests other rows first', async () => {
    const lib = await loadLibrary()
    const alts = alternatives(lib, lib.find((x) => x.id === 'Seated_Cable_Rows')!)
    expect(alts.length).toBeGreaterThanOrEqual(3)
    expect(alts.length).toBeLessThanOrEqual(5)
    expect(alts.slice(0, 3).some((a) => /row/i.test(a.exercise.name.en))).toBe(true)
    expect(alts.every((a) => a.match >= 0.7 && a.match <= 1)).toBe(true)
    // Sorted by overlap, highest first
    expect(alts.map((a) => a.match)).toEqual([...alts.map((a) => a.match)].sort((x, y) => y - x))
  })
})

describe('extra exercises', () => {
  test('single-arm cable reverse fly is in the library and swaps with the rear delt machine', async () => {
    const lib = await loadLibrary()
    const ex = lib.find((x) => x.id === 'Single-Arm_Cable_Reverse_Fly')
    expect(ex?.curated).toBe(true)
    expect(ex?.muscles.deltRear).toBe(3)
    expect(new Set(lib.map((x) => x.id)).size).toBe(lib.length)
    const machine = lib.find((x) => x.id === 'Reverse_Machine_Flyes')!
    expect(alternatives(lib, machine).map((a) => a.exercise.id)).toContain('Single-Arm_Cable_Reverse_Fly')
  })
})
