import type { Exercise } from '../data/library'
import type { RoutineExercise } from '../data/programs'
import type { MuscleKey, MuscleLevel, MuscleMap } from './muscles'

type Text = { en: string; fr: string }

export interface Unit {
  key: string
  name: Text
  keys: MuscleKey[]
  /** Weekly hard-set range that works for most people */
  min: number
  max: number
  optional?: boolean
}

// Ranges follow the common 10-20 weekly sets guideline for big muscles; smaller muscles that
// already get work from compound lifts (front delts, arms) need fewer direct sets.
export const UNITS: Unit[] = [
  { key: 'chest', name: { en: 'Chest', fr: 'Pectoraux' }, keys: ['pecUpper', 'pecLower'], min: 10, max: 20 },
  { key: 'lats', name: { en: 'Lats', fr: 'Grands dorsaux' }, keys: ['lats', 'teresMajor'], min: 10, max: 20 },
  { key: 'midBack', name: { en: 'Mid back', fr: 'Milieu du dos' }, keys: ['rhomboids', 'trapsMid', 'trapsLower'], min: 6, max: 16 },
  { key: 'deltFront', name: { en: 'Front delts', fr: 'Deltoïdes avant' }, keys: ['deltFront'], min: 4, max: 14 },
  { key: 'deltSide', name: { en: 'Side delts', fr: 'Deltoïdes latéraux' }, keys: ['deltSide'], min: 8, max: 18 },
  { key: 'deltRear', name: { en: 'Rear delts', fr: 'Deltoïdes arrière' }, keys: ['deltRear'], min: 6, max: 14 },
  { key: 'biceps', name: { en: 'Biceps', fr: 'Biceps' }, keys: ['biceps', 'brachialis'], min: 6, max: 14 },
  { key: 'triceps', name: { en: 'Triceps', fr: 'Triceps' }, keys: ['triceps'], min: 6, max: 14 },
  { key: 'quads', name: { en: 'Quads', fr: 'Quadriceps' }, keys: ['quads'], min: 10, max: 20 },
  { key: 'hamstrings', name: { en: 'Hamstrings', fr: 'Ischio-jambiers' }, keys: ['hamstrings'], min: 8, max: 16 },
  { key: 'glutes', name: { en: 'Glutes', fr: 'Fessiers' }, keys: ['glutes'], min: 10, max: 20 },
  { key: 'calves', name: { en: 'Calves', fr: 'Mollets' }, keys: ['calves'], min: 6, max: 14 },
  { key: 'core', name: { en: 'Abs', fr: 'Abdos' }, keys: ['abs', 'obliques'], min: 4, max: 12 },
  { key: 'hips', name: { en: 'Glute medius & adductors', fr: 'Moyen fessier et adducteurs' }, keys: ['glutesMed', 'adductors'], min: 0, max: 12, optional: true },
]

/** low: under half the range's start; ok: still works but below the range; good: in the range; high: well above it */
export type Status = 'low' | 'ok' | 'good' | 'high'

/** Below this many weekly sets a muscle is unlikely to grow much; between this and min it still grows, just less. */
export const okFloor = (u: Unit) => Math.max(2, Math.ceil(u.min / 2))

export interface UnitResult {
  unit: Unit
  sets: number
  status: Status
  /** Sessions per week that give this muscle at least 2 direct sets */
  sessions: number
}

export interface Issue {
  id: string
  text: Text
  suggest: string[]
}

export interface Analysis {
  units: UnitResult[]
  issues: Issue[]
  inRange: number
  /** Muscle groups below the range but above the low line */
  okay: number
  counted: number
  fine: MuscleMap
}

interface RoutineLike { exercises: RoutineExercise[] }

const name = (e: Exercise | undefined) => `${e?.id ?? ''} ${e?.name.en ?? ''}`.toLowerCase()
const isMain = (e: Exercise | undefined, k: MuscleKey) => (e?.muscles[k] ?? 0) >= 3

/** Contribution of one exercise to a unit: 1 set per set when it's a main muscle, half when it helps. */
function contribution(e: Exercise | undefined, keys: MuscleKey[]): number {
  if (!e) return 0
  let best = 0
  for (const k of keys) {
    const v = e.muscles[k] ?? 0
    if (v >= 3) return 1
    if (v > 0) best = 0.5
  }
  return best
}

export function analyzeSplit(routines: RoutineLike[], sessionsPerWeek: number, lookup: (id: string) => Exercise | undefined): Analysis {
  const perRoutine = routines.length ? sessionsPerWeek / routines.length : 0
  const all = routines.flatMap((r) => r.exercises.map((x) => ({ x, e: lookup(x.exerciseId) })))

  const units: UnitResult[] = UNITS.map((unit) => {
    let sets = 0
    let sessions = 0
    for (const r of routines) {
      let direct = 0
      for (const x of r.exercises) {
        const c = contribution(lookup(x.exerciseId), unit.keys)
        sets += c * x.sets * perRoutine
        if (c === 1) direct += x.sets
      }
      if (direct >= 2) sessions += perRoutine
    }
    sets = Math.round(sets * 10) / 10
    const status: Status = sets < okFloor(unit) ? 'low' : sets < unit.min ? 'ok' : sets > unit.max + 2 ? 'high' : 'good'
    return { unit, sets, status, sessions: Math.round(sessions * 10) / 10 }
  })

  // Fine-grained weekly sets for the gorilla
  const fineSets: Partial<Record<MuscleKey, number>> = {}
  for (const { x, e } of all) {
    if (!e) continue
    for (const [k, v] of Object.entries(e.muscles) as [MuscleKey, MuscleLevel][]) {
      fineSets[k] = (fineSets[k] ?? 0) + x.sets * perRoutine * (v >= 3 ? 1 : 0.5)
    }
  }
  const fine: MuscleMap = {}
  for (const [k, s] of Object.entries(fineSets) as [MuscleKey, number][]) fine[k] = s >= 10 ? 3 : s >= 6 ? 2 : s > 0 ? 1 : 0

  const has = (test: (e: Exercise | undefined) => boolean) => all.some(({ e }) => test(e))
  const issues: Issue[] = []
  const add = (id: string, en: string, fr: string, suggest: string[]) => issues.push({ id, text: { en, fr }, suggest })

  // Variation checks
  if (!has((e) => isMain(e, 'pecUpper') && !isMain(e, 'pecLower')))
    add('incline', 'No incline chest work. An incline press or fly targets the upper chest better than flat pressing.', 'Pas de travail incliné. Un développé ou un écarté incliné cible mieux le haut des pectoraux que le développé à plat.',
      ['Leverage_Incline_Chest_Press', 'Incline_Dumbbell_Press', 'Incline_Cable_Flye'])
  if (!has((e) => isMain(e, 'pecLower')))
    add('flatChest', 'No flat chest press or fly, so the lower and middle chest get little direct work.', 'Pas de développé ou d’écarté à plat : le bas et le milieu des pectoraux travaillent peu.',
      ['Leverage_Chest_Press', 'Butterfly', 'Dumbbell_Bench_Press'])
  if (!has((e) => isMain(e, 'lats') && /pulldown|pull-up|pullup|chin|high_row/.test(name(e))))
    add('verticalPull', 'No vertical pull (pulldown or pull-up). These are the best lat builders for back width.', 'Pas de tirage vertical (tirage poitrine ou traction). C’est le meilleur moyen d’élargir le dos.',
      ['Wide-Grip_Lat_Pulldown', 'Leverage_High_Row', 'Straight-Arm_Pulldown'])
  if (!has((e) => (isMain(e, 'rhomboids') || isMain(e, 'lats')) && /row/.test(name(e)) && !/upright/.test(name(e))))
    add('horizontalPull', 'No rowing movement. Rows build the mid back and balance out pressing.', 'Pas de rowing. Les rowings construisent le milieu du dos et équilibrent les poussées.',
      ['Leverage_Iso_Row', 'Seated_Cable_Rows', 'Bent_Over_Two-Dumbbell_Row'])
  if (!has((e) => isMain(e, 'deltSide')))
    add('sideDelts', 'Nothing targets the side delts directly. Lateral raises are what make shoulders look wider.', 'Rien ne cible directement les deltoïdes latéraux. Les élévations latérales élargissent les épaules.',
      ['Side_Lateral_Raise', 'Cable_Seated_Lateral_Raise'])
  if (!has((e) => isMain(e, 'deltRear')))
    add('rearDelts', 'Rear delts get no direct work. They help posture and shoulder health.', 'Les deltoïdes arrière ne sont pas travaillés directement. Ils aident la posture et la santé des épaules.',
      ['Reverse_Machine_Flyes', 'Face_Pull'])
  if (!has((e) => isMain(e, 'hamstrings') && /curl/.test(name(e))))
    add('legCurl', 'No leg curl. Hip hinges alone miss part of the hamstrings; a curl trains them at the knee.', 'Pas de leg curl. Les mouvements de hanche seuls oublient une partie des ischios ; le curl les travaille au genou.',
      ['Seated_Leg_Curl', 'Lying_Leg_Curls'])
  if (!has((e) => (isMain(e, 'hamstrings') || isMain(e, 'lowerBack')) && /deadlift|good_morning|good morning|hyperextension/.test(name(e))))
    add('hinge', 'No hip hinge (like a Romanian deadlift). It trains hamstrings and glutes in a long, stretched position.', 'Pas de charnière de hanche (comme le soulevé de terre roumain). Elle travaille ischios et fessiers en position étirée.',
      ['Romanian_Deadlift', 'Hyperextensions_Back_Extensions'])
  if (!has((e) => isMain(e, 'triceps') && /overhead/.test(name(e))))
    add('overheadTriceps', 'No overhead triceps extension. Working the arm overhead trains the long head of the triceps better.', 'Pas d’extension triceps au-dessus de la tête. Bras en haut, la longue portion du triceps travaille mieux.',
      ['Cable_Rope_Overhead_Triceps_Extension'])
  if (!has((e) => isMain(e, 'glutes') && /thrust|bridge|kickback|glute/.test(name(e))))
    add('hipThrust', 'No hip thrust or glute bridge. It loads the glutes hardest where they are shortest.', 'Pas de hip thrust ni de pont fessier. Il charge les fessiers au maximum en position contractée.',
      ['Barbell_Hip_Thrust'])

  // Push / pull balance
  const sum = (keys: string[]) => units.filter((u) => keys.includes(u.unit.key)).reduce((n, u) => n + u.sets, 0)
  const push = sum(['chest', 'deltFront', 'triceps'])
  const pull = sum(['lats', 'midBack', 'deltRear', 'biceps'])
  if (push > 0 && pull < push * 0.8)
    add('balance', `About ${Math.round(push)} pushing sets vs ${Math.round(pull)} pulling sets a week. Adding pulls keeps shoulders healthy and posture upright.`,
      `Environ ${Math.round(push)} séries de poussée contre ${Math.round(pull)} de tirage par semaine. Ajouter des tirages protège les épaules et la posture.`,
      ['Leverage_Iso_Row', 'Face_Pull', 'Wide-Grip_Lat_Pulldown'])

  // Frequency: big muscles once a week only
  for (const u of units) {
    if (u.unit.optional || u.status === 'low') continue
    if (['chest', 'lats', 'quads', 'glutes', 'hamstrings'].includes(u.unit.key) && u.sessions > 0 && u.sessions < 1.5) {
      add(`freq-${u.unit.key}`, `${u.unit.name.en} get most of their work in one session a week. Splitting the same sets over two sessions usually grows them better.`,
        `${u.unit.name.fr} : presque tout le travail tombe sur une seule séance par semaine. Répartir les mêmes séries sur deux séances marche généralement mieux.`, [])
    }
  }

  // Low volume per unit
  for (const u of units) {
    if (u.unit.optional || u.status !== 'low') continue
    const gap = Math.ceil(u.unit.min - u.sets)
    add(`low-${u.unit.key}`, `${u.unit.name.en}: about ${u.sets} sets a week, ${gap} below the ${u.unit.min}-${u.unit.max} range.`,
      `${u.unit.name.fr} : environ ${u.sets} séries par semaine, ${gap} de moins que la fourchette ${u.unit.min}-${u.unit.max}.`, LOW_SUGGEST[u.unit.key] ?? [])
  }
  for (const u of units) {
    if (u.status !== 'high') continue
    add(`high-${u.unit.key}`, `${u.unit.name.en}: about ${u.sets} sets a week. Above ${u.unit.max + 2}, extra sets add fatigue more than growth.`,
      `${u.unit.name.fr} : environ ${u.sets} séries par semaine. Au-delà de ${u.unit.max + 2}, les séries en plus fatiguent plus qu’elles ne font progresser.`, [])
  }

  const counted = units.filter((u) => !u.unit.optional)
  return { units, issues, inRange: counted.filter((u) => u.status === 'good').length, okay: counted.filter((u) => u.status === 'ok').length, counted: counted.length, fine }
}

const LOW_SUGGEST: Record<string, string[]> = {
  chest: ['Leverage_Chest_Press', 'Butterfly', 'Incline_Dumbbell_Press'],
  lats: ['Wide-Grip_Lat_Pulldown', 'Leverage_High_Row', 'Straight-Arm_Pulldown'],
  midBack: ['Leverage_Iso_Row', 'Seated_Cable_Rows', 'Face_Pull'],
  deltFront: ['Machine_Shoulder_Military_Press', 'Dumbbell_Shoulder_Press'],
  deltSide: ['Side_Lateral_Raise', 'Cable_Seated_Lateral_Raise'],
  deltRear: ['Reverse_Machine_Flyes', 'Face_Pull'],
  biceps: ['Machine_Bicep_Curl', 'Standing_Biceps_Cable_Curl', 'Hammer_Curls'],
  triceps: ['Machine_Triceps_Extension', 'Triceps_Pushdown', 'Cable_Rope_Overhead_Triceps_Extension'],
  quads: ['Leg_Press', 'Leg_Extensions', 'Split_Squat_with_Dumbbells'],
  hamstrings: ['Seated_Leg_Curl', 'Romanian_Deadlift', 'Lying_Leg_Curls'],
  glutes: ['Barbell_Hip_Thrust', 'Split_Squat_with_Dumbbells', 'Thigh_Abductor'],
  calves: ['Seated_Calf_Raise', 'Standing_Calf_Raises'],
  core: ['Ab_Crunch_Machine', 'Cable_Crunch', 'Hanging_Leg_Raise'],
}
