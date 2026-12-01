export interface RoutineExercise {
  exerciseId: string
  sets: number
  repMin: number
  repMax: number
  restSec: number
}

export interface ProgramRoutine {
  key: string
  name: { en: string; fr: string }
  exercises: RoutineExercise[]
}

export interface Program {
  id: string
  name: { en: string; fr: string }
  days: number
  description: { en: string; fr: string }
  routines: ProgramRoutine[]
}

const ex = (exerciseId: string, sets: number, repMin: number, repMax: number, restSec = 90): RoutineExercise => ({ exerciseId, sets, repMin, repMax, restSec })

export const PROGRAMS: Program[] = [
  {
    id: 'upper-lower',
    name: { en: 'Upper / Lower', fr: 'Haut / Bas' },
    days: 4,
    description: { en: 'Upper body and lower body on alternating days.', fr: 'Haut du corps et bas du corps en alternance.' },
    routines: [
      {
        key: 'upper-a',
        name: { en: 'Upper A', fr: 'Haut A' },
        exercises: [
          ex('Incline_Dumbbell_Press', 3, 8, 12, 120),
          ex('Seated_Cable_Rows', 3, 10, 12),
          ex('Wide-Grip_Lat_Pulldown', 3, 8, 12),
          ex('Side_Lateral_Raise', 3, 12, 15, 60),
          ex('Standing_Biceps_Cable_Curl', 3, 10, 12, 60),
          ex('Triceps_Pushdown', 3, 10, 12, 60),
        ],
      },
      {
        key: 'lower-a',
        name: { en: 'Lower A', fr: 'Bas A' },
        exercises: [
          ex('Barbell_Squat', 3, 6, 10, 150),
          ex('Romanian_Deadlift', 3, 8, 10, 120),
          ex('Barbell_Hip_Thrust', 3, 8, 12, 120),
          ex('Lying_Leg_Curls', 3, 10, 12),
          ex('Standing_Calf_Raises', 3, 12, 15, 60),
          ex('Cable_Crunch', 3, 12, 15, 60),
        ],
      },
      {
        key: 'upper-b',
        name: { en: 'Upper B', fr: 'Haut B' },
        exercises: [
          ex('Dumbbell_Bench_Press', 3, 8, 12, 120),
          ex('Bent_Over_Two-Dumbbell_Row', 3, 8, 12),
          ex('Dumbbell_Shoulder_Press', 3, 8, 12),
          ex('Face_Pull', 3, 12, 15, 60),
          ex('Hammer_Curls', 3, 10, 12, 60),
          ex('Cable_Rope_Overhead_Triceps_Extension', 3, 10, 12, 60),
        ],
      },
      {
        key: 'lower-b',
        name: { en: 'Lower B', fr: 'Bas B' },
        exercises: [
          ex('Leg_Press', 3, 10, 12, 120),
          ex('Split_Squat_with_Dumbbells', 3, 8, 12),
          ex('Seated_Leg_Curl', 3, 10, 12),
          ex('Thigh_Abductor', 3, 12, 15, 60),
          ex('Leg_Extensions', 3, 12, 15, 60),
          ex('Hanging_Leg_Raise', 3, 10, 15, 60),
        ],
      },
    ],
  },
  {
    id: 'full-body',
    name: { en: 'Full body', fr: 'Full body' },
    days: 3,
    description: { en: 'The whole body each session, three different days.', fr: 'Tout le corps à chaque séance, trois séances différentes.' },
    routines: [
      {
        key: 'full-a',
        name: { en: 'Full body A', fr: 'Full body A' },
        exercises: [
          ex('Barbell_Squat', 3, 6, 10, 150),
          ex('Dumbbell_Bench_Press', 3, 8, 12, 120),
          ex('Seated_Cable_Rows', 3, 10, 12),
          ex('Barbell_Hip_Thrust', 3, 8, 12, 120),
          ex('Side_Lateral_Raise', 3, 12, 15, 60),
          ex('Cable_Crunch', 3, 12, 15, 60),
        ],
      },
      {
        key: 'full-b',
        name: { en: 'Full body B', fr: 'Full body B' },
        exercises: [
          ex('Romanian_Deadlift', 3, 8, 10, 120),
          ex('Incline_Dumbbell_Press', 3, 8, 12, 120),
          ex('Wide-Grip_Lat_Pulldown', 3, 8, 12),
          ex('Split_Squat_with_Dumbbells', 3, 8, 12),
          ex('Face_Pull', 3, 12, 15, 60),
          ex('Hammer_Curls', 3, 10, 12, 60),
        ],
      },
      {
        key: 'full-c',
        name: { en: 'Full body C', fr: 'Full body C' },
        exercises: [
          ex('Leg_Press', 3, 10, 12, 120),
          ex('Dumbbell_Shoulder_Press', 3, 8, 12),
          ex('Bent_Over_Two-Dumbbell_Row', 3, 8, 12),
          ex('Lying_Leg_Curls', 3, 10, 12),
          ex('Triceps_Pushdown', 3, 10, 12, 60),
          ex('Standing_Calf_Raises', 3, 12, 15, 60),
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: { en: 'Push / Pull / Legs', fr: 'Push / Pull / Legs' },
    days: 3,
    description: { en: 'Pushing, pulling and legs. Run it 3 or 6 days a week.', fr: 'Poussée, tirage et jambes. 3 ou 6 jours par semaine.' },
    routines: [
      {
        key: 'push',
        name: { en: 'Push', fr: 'Push' },
        exercises: [
          ex('Dumbbell_Bench_Press', 3, 8, 12, 120),
          ex('Dumbbell_Shoulder_Press', 3, 8, 12),
          ex('Incline_Cable_Flye', 3, 10, 15, 60),
          ex('Side_Lateral_Raise', 3, 12, 15, 60),
          ex('Triceps_Pushdown', 3, 10, 12, 60),
          ex('Cable_Rope_Overhead_Triceps_Extension', 3, 10, 12, 60),
        ],
      },
      {
        key: 'pull',
        name: { en: 'Pull', fr: 'Pull' },
        exercises: [
          ex('Wide-Grip_Lat_Pulldown', 3, 8, 12),
          ex('Seated_Cable_Rows', 3, 10, 12),
          ex('Straight-Arm_Pulldown', 3, 12, 15, 60),
          ex('Face_Pull', 3, 12, 15, 60),
          ex('Standing_Biceps_Cable_Curl', 3, 10, 12, 60),
          ex('Hammer_Curls', 3, 10, 12, 60),
        ],
      },
      {
        key: 'legs',
        name: { en: 'Legs', fr: 'Jambes' },
        exercises: [
          ex('Barbell_Squat', 3, 6, 10, 150),
          ex('Romanian_Deadlift', 3, 8, 10, 120),
          ex('Barbell_Hip_Thrust', 3, 8, 12, 120),
          ex('Lying_Leg_Curls', 3, 10, 12),
          ex('Leg_Extensions', 3, 12, 15, 60),
          ex('Standing_Calf_Raises', 3, 12, 15, 60),
        ],
      },
    ],
  },
]
