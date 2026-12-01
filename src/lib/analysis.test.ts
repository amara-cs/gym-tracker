import { describe, expect, it } from 'vitest'
import { analyzeSplit } from './analysis'
import type { Exercise } from '../data/library'
import type { MuscleMap } from './muscles'

const ex = (id: string, m: MuscleMap): Exercise => ({
  id, name: { en: id.replaceAll('_', ' '), fr: id }, equipment: 'machine', category: 'strength', level: 'beginner',
  muscles: m, images: [], instructions: [], step: 2.5, bodyweight: false, aliases: [], curated: true,
})

const LIB: Record<string, Exercise> = {
  Chest_Press: ex('Chest_Press', { pecUpper: 3, pecLower: 3, triceps: 1, deltFront: 1 }),
  Shoulder_Press: ex('Shoulder_Press', { deltFront: 3, triceps: 1 }),
  Triceps_Pushdown: ex('Triceps_Pushdown', { triceps: 3 }),
  Wide_Pulldown: ex('Wide_Pulldown', { lats: 3, biceps: 1 }),
}
const lookup = (id: string) => LIB[id]

describe('analyzeSplit', () => {
  it('counts main sets fully and helping sets as half, scaled by sessions per week', () => {
    const routines = [{ exercises: [{ exerciseId: 'Chest_Press', sets: 3, repMin: 8, repMax: 12, restSec: 60 }, { exerciseId: 'Triceps_Pushdown', sets: 3, repMin: 8, repMax: 12, restSec: 60 }] }]
    const a = analyzeSplit(routines, 2, lookup)
    expect(a.units.find((u) => u.unit.key === 'chest')?.sets).toBe(6)
    expect(a.units.find((u) => u.unit.key === 'triceps')?.sets).toBe(9) // 3*2 direct + 3*0.5*2 from pressing
  })

  it('flags missing variations and push/pull imbalance', () => {
    const routines = [{ exercises: [
      { exerciseId: 'Chest_Press', sets: 4, repMin: 8, repMax: 12, restSec: 60 },
      { exerciseId: 'Shoulder_Press', sets: 4, repMin: 8, repMax: 12, restSec: 60 },
      { exerciseId: 'Wide_Pulldown', sets: 2, repMin: 8, repMax: 12, restSec: 60 },
    ] }]
    const ids = analyzeSplit(routines, 1, lookup).issues.map((i) => i.id)
    expect(ids).toContain('rearDelts')
    expect(ids).toContain('horizontalPull')
    expect(ids).toContain('balance')
    expect(ids).not.toContain('verticalPull')
  })
})
