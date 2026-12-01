import { describe, expect, test } from 'vitest'
import { alternatives, loadLibrary } from './library'
import { PROGRAMS } from './programs'

describe('alternatives (machine taken swap)', () => {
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
    expect(alts.length).toBeGreaterThanOrEqual(5)
    expect(alts.slice(0, 5).some((a) => /row/i.test(a.name.en))).toBe(true)
    expect(alts.every((a) => a.category !== 'stretching')).toBe(true)
  })
})
