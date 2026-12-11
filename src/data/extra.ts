import type { MuscleMap } from '../lib/muscles'

/**
 * Exercises she asked for that the free-exercise-db dataset doesn't have.
 * Same shape as library.json entries, plus French steps (fr-instructions.json only covers the dataset).
 * They have no stock photos; her own machine photo replaces the placeholder.
 */
export interface ExtraExercise {
  id: string
  n: string
  eq: string
  cat: string
  lvl: string
  m: MuscleMap
  img: string[]
  ins: string[]
  insFr: string[]
}

export const EXTRA_EXERCISES: ExtraExercise[] = [
  {
    id: 'Single-Arm_Cable_Reverse_Fly',
    n: 'Single-Arm Cable Reverse Fly',
    eq: 'cable',
    cat: 'strength',
    lvl: 'beginner',
    m: { deltRear: 3, trapsMid: 1, rhomboids: 1, infraspinatus: 1 },
    img: [],
    ins: [
      'Set the pulley at about shoulder height and clip on a single handle (or hold the cable ball without one).',
      'Stand facing the machine, slightly to one side, and take the handle with the far hand so the cable crosses in front of your body. Arm out in front at shoulder height, elbow softly bent. This is your starting position.',
      'Sweep the arm out and back in a wide arc until it is in line with your shoulder.',
      'Pause briefly, then let the arm come back slowly across your body.',
      'Do all your reps on one side, then switch arms.',
    ],
    insFr: [
      'Règle la poulie à peu près à hauteur d’épaule et fixe une poignée simple (ou tiens la boule du câble sans poignée).',
      'Place-toi face à la machine, un peu sur le côté, et prends la poignée avec la main opposée : le câble croise devant ton corps. Bras devant toi à hauteur d’épaule, coude légèrement fléchi. C’est ta position de départ.',
      'Ouvre le bras vers l’extérieur et vers l’arrière en arc de cercle jusqu’à ce qu’il soit dans l’alignement de l’épaule.',
      'Marque une courte pause, puis laisse revenir le bras lentement en croisant devant toi.',
      'Fais toutes les répétitions d’un côté, puis change de bras.',
    ],
  },
]
