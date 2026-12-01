export const MUSCLE_KEYS = [
  'trapsUpper', 'trapsMid', 'trapsLower', 'deltFront', 'deltSide', 'deltRear', 'pecUpper', 'pecLower',
  'serratus', 'lats', 'rhomboids', 'infraspinatus', 'teresMajor', 'lowerBack', 'biceps', 'brachialis',
  'triceps', 'forearmFlex', 'forearmExt', 'abs', 'obliques', 'glutes', 'glutesMed', 'quads', 'adductors',
  'hamstrings', 'calves', 'shins',
] as const

export type MuscleKey = (typeof MUSCLE_KEYS)[number]
/** 0 = not trained, 1 = helping, 2 = medium, 3 = main */
export type MuscleLevel = 0 | 1 | 2 | 3
export type MuscleMap = Partial<Record<MuscleKey, MuscleLevel>>

export const MUSCLE_NAMES: Record<'en' | 'fr', Record<MuscleKey, string>> = {
  en: {
    trapsUpper: 'upper traps', trapsMid: 'middle traps', trapsLower: 'lower traps', deltFront: 'front delts',
    deltSide: 'side delts', deltRear: 'rear delts', pecUpper: 'upper chest', pecLower: 'lower chest',
    serratus: 'serratus', lats: 'lats', rhomboids: 'rhomboids', infraspinatus: 'infraspinatus',
    teresMajor: 'teres major', lowerBack: 'lower back', biceps: 'biceps', brachialis: 'brachialis',
    triceps: 'triceps', forearmFlex: 'forearm flexors', forearmExt: 'forearm extensors', abs: 'abs',
    obliques: 'obliques', glutes: 'glutes', glutesMed: 'glute medius', quads: 'quads', adductors: 'adductors',
    hamstrings: 'hamstrings', calves: 'calves', shins: 'shins',
  },
  fr: {
    trapsUpper: 'trapèzes supérieurs', trapsMid: 'trapèzes moyens', trapsLower: 'trapèzes inférieurs',
    deltFront: 'deltoïdes antérieurs', deltSide: 'deltoïdes latéraux', deltRear: 'deltoïdes postérieurs',
    pecUpper: 'haut des pectoraux', pecLower: 'bas des pectoraux', serratus: 'dentelé antérieur',
    lats: 'grands dorsaux', rhomboids: 'rhomboïdes', infraspinatus: 'sous-épineux', teresMajor: 'grand rond',
    lowerBack: 'lombaires', biceps: 'biceps', brachialis: 'brachial', triceps: 'triceps',
    forearmFlex: 'fléchisseurs des avant-bras', forearmExt: 'extenseurs des avant-bras', abs: 'abdominaux',
    obliques: 'obliques', glutes: 'fessiers', glutesMed: 'moyen fessier', quads: 'quadriceps',
    adductors: 'adducteurs', hamstrings: 'ischio-jambiers', calves: 'mollets', shins: 'tibial antérieur',
  },
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Combines the muscle maps of several exercises, keeping the highest level per muscle. */
export function mergeMuscles(maps: MuscleMap[]): MuscleMap {
  const out: MuscleMap = {}
  for (const m of maps) {
    for (const [k, v] of Object.entries(m) as [MuscleKey, MuscleLevel][]) {
      if (v > (out[k] ?? 0)) out[k] = v
    }
  }
  return out
}

export function splitByLevel(map: MuscleMap): { main: MuscleKey[]; helping: MuscleKey[] } {
  const main: MuscleKey[] = []
  const helping: MuscleKey[] = []
  for (const k of MUSCLE_KEYS) {
    const v = map[k] ?? 0
    if (v >= 3) main.push(k)
    else if (v > 0) helping.push(k)
  }
  return { main, helping }
}

/** Weekly sets -> display level on the gorilla: 0 sets, 1-5, 6-9, 10+ */
export function levelForSets(sets: number): MuscleLevel {
  if (sets <= 0) return 0
  if (sets < 6) return 1
  if (sets < 10) return 2
  return 3
}
