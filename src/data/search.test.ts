/// <reference types="node" />
import { existsSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { loadLibrary, searchExercises, type Exercise } from './library'
import { ALIASES } from './aliases'
import { normalize, stem } from './search'

const top = (lib: Exercise[], q: string, n = 3) => searchExercises(lib, q).slice(0, n).map((e) => e.id)

describe('search', () => {
  test('finds cardio machines by everyday names', async () => {
    const lib = await loadLibrary()
    expect(top(lib, 'bike', 2)).toEqual(['Bicycling_Stationary', 'Recumbent_Bike'])
    expect(top(lib, 'vélo', 1)).toEqual(['Bicycling_Stationary'])
    expect(top(lib, 'tapis de course', 2)).toContain('Running_Treadmill')
    expect(top(lib, 'treadmill')).toEqual(expect.arrayContaining(['Running_Treadmill', 'Walking_Treadmill']))
    expect(top(lib, 'escalier', 2)).toContain('Stairmaster')
    expect(top(lib, 'rameur', 1)).toEqual(['Rowing_Stationary'])
    expect(top(lib, 'elliptique', 1)).toEqual(['Elliptical_Trainer'])
    expect(searchExercises(lib, 'cardio').length).toBeGreaterThanOrEqual(10)
  })

  test('normalize and stem', () => {
    expect(normalize('Élévations latérales')).toBe('elevations laterales')
    expect(stem('raises')).toBe('raise')
    expect(stem('abdominaux')).toBe('abdominal')
    expect(stem('press')).toBe('press')
  })

  test('finds machines by their gym names, in English or French', async () => {
    const lib = await loadLibrary()
    expect(top(lib, 'lateral raise machine', 1)).toEqual(['Machine_Lateral_Raise'])
    expect(top(lib, 'side delt machine', 1)).toEqual(['Machine_Lateral_Raise'])
    expect(top(lib, 'élévations latérales machine', 1)).toEqual(['Machine_Lateral_Raise'])
    expect(top(lib, 'pec deck', 1)).toEqual(['Butterfly'])
    expect(top(lib, 'rotary torso', 1)).toEqual(['Rotary_Torso_Machine'])
    expect(top(lib, 'assisted pull up', 1)).toEqual(['Assisted_Pull-Up_Machine'])
    expect(top(lib, 'hip thrust')).toEqual(expect.arrayContaining(['Hip_Thrust_Machine', 'Barbell_Hip_Thrust']))
    expect(top(lib, 'cable lateral raise')).toContain('Standing_Low-Pulley_Deltoid_Raise')
    expect(top(lib, 'presse a cuisses')).toEqual(expect.arrayContaining(['Leg_Press', 'Seated_Leg_Press']))
    expect(top(lib, 'tirage vertical', 2)).toEqual(expect.arrayContaining(['Wide-Grip_Lat_Pulldown']))
    expect(top(lib, 'reverse fly', 2)).toEqual(expect.arrayContaining(['Single-Arm_Cable_Reverse_Fly', 'Reverse_Machine_Flyes']))
    expect(top(lib, 'oiseau', 2)).toEqual(expect.arrayContaining(['Single-Arm_Cable_Reverse_Fly', 'Reverse_Machine_Flyes']))
  })

  test('understands plurals, muscles and small typos', async () => {
    const lib = await loadLibrary()
    expect(top(lib, 'lateral raises')).toContain('Side_Lateral_Raise')
    expect(top(lib, 'tricpes pushdown', 1)).toEqual(['Triceps_Pushdown'])
    expect(top(lib, 'mollets')).toEqual(expect.arrayContaining(['Seated_Calf_Raise', 'Standing_Calf_Raises']))
    const glutes = searchExercises(lib, 'fessiers machine').slice(0, 5)
    expect(glutes.every((e) => (e.muscles.glutes ?? 0) >= 3 || (e.muscles.glutesMed ?? 0) >= 3)).toBe(true)
    expect(top(lib, 'lombaires', 2)).toEqual(expect.arrayContaining(['Back_Extension_Machine', 'Hyperextensions_Back_Extensions']))
  })

  test('falls back to the closest matches instead of nothing, but not for gibberish', async () => {
    const lib = await loadLibrary()
    // No single exercise is all of these words; the closest ones still show up
    expect(searchExercises(lib, 'lateral raise purple machine').length).toBeGreaterThan(0)
    expect(searchExercises(lib, 'xyzzy')).toEqual([])
  })
})

describe('library data', () => {
  test('every nickname points to a real exercise', async () => {
    const lib = await loadLibrary()
    const ids = new Set(lib.map((e) => e.id))
    for (const id of Object.keys(ALIASES)) expect(ids.has(id), id).toBe(true)
  })

  test('every exercise has a picture, and our own pictures exist', async () => {
    const lib = await loadLibrary()
    for (const e of lib) {
      expect(e.images.length, e.id).toBeGreaterThan(0)
      for (const img of e.images.filter((p) => p.startsWith('/'))) expect(existsSync(`public${img}`), img).toBe(true)
    }
  })
})
