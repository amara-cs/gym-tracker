import type { MuscleMap } from '../lib/muscles'

export interface Curated {
  fr: string
  /** Hand-checked muscles: 3 = main, 1 = helping */
  m: MuscleMap
  cues: { en: string[]; fr: string[] }
  /** Weight step in kg for the +/- buttons and progression */
  step: number
  /** Logged by reps only (no added weight) */
  bodyweight?: boolean
  /** Checked YouTube video id (filled in as videos get verified) */
  video?: string
  /** Extra search words, e.g. the names gyms put on their machines */
  aliases?: string[]
}

export const CURATED: Record<string, Curated> = {
  Incline_Dumbbell_Press: {
    fr: 'Développé incliné haltères',
    m: { pecUpper: 3, pecLower: 1, deltFront: 1, triceps: 1 },
    cues: {
      en: ['Bench at 30-45°, shoulder blades pinched back', 'Lower the dumbbells to the upper chest, elbows about 45° from your body', 'Press up and slightly together without clanking'],
      fr: ['Banc à 30-45°, omoplates serrées', 'Descends les haltères vers le haut des pectoraux, coudes à environ 45° du corps', 'Pousse vers le haut en rapprochant légèrement les haltères'],
    },
    step: 2,
    video: 'JKnpHchOWPU',
  },
  Seated_Cable_Rows: {
    fr: 'Rowing assis à la poulie',
    m: { lats: 3, rhomboids: 3, trapsMid: 3, deltRear: 1, biceps: 1, brachialis: 1, teresMajor: 1, lowerBack: 1 },
    cues: {
      en: ['Sit tall, slight bend in the knees', 'Pull the handle to your belly button, squeeze shoulder blades together', 'Let the arms stretch forward without rounding your back'],
      fr: ['Dos droit, genoux légèrement fléchis', 'Tire la poignée vers le nombril en serrant les omoplates', 'Laisse les bras s’allonger sans arrondir le dos'],
    },
    step: 2.5,
    video: 'xQNrFHEMhI4',
  },
  'Wide-Grip_Lat_Pulldown': {
    fr: 'Tirage vertical prise large',
    m: { lats: 3, teresMajor: 1, biceps: 1, brachialis: 1, rhomboids: 1, trapsLower: 1, deltRear: 1 },
    cues: {
      en: ['Chest up, lean back slightly', 'Pull the bar to your upper chest, driving elbows down to your ribs', 'Control the bar all the way back up'],
      fr: ['Poitrine sortie, buste légèrement incliné', 'Tire la barre vers le haut de la poitrine, coudes vers les côtes', 'Remonte la barre en contrôlant'],
    },
    step: 2.5,
    video: 'lueEJGjTuPQ',
  },
  Side_Lateral_Raise: {
    fr: 'Élévations latérales haltères',
    m: { deltSide: 3, deltFront: 1, trapsUpper: 1 },
    cues: {
      en: ['Slight bend in the elbows, lead with the elbows', 'Raise to shoulder height, not higher', 'Lower slowly, no swinging'],
      fr: ['Coudes légèrement fléchis, ce sont eux qui montent', 'Monte jusqu’à hauteur d’épaules, pas plus', 'Redescends lentement, sans élan'],
    },
    step: 1,
    video: 'XPPfnSEATJA',
  },
  Standing_Biceps_Cable_Curl: {
    fr: 'Curl biceps à la poulie',
    m: { biceps: 3, brachialis: 1, forearmFlex: 1 },
    cues: {
      en: ['Elbows pinned to your sides', 'Curl up, squeeze at the top', 'Lower all the way down slowly'],
      fr: ['Coudes collés au corps', 'Monte et contracte en haut', 'Redescends complètement, lentement'],
    },
    step: 2.5,
    video: 'gRjT1vvK6tc',
  },
  Triceps_Pushdown: {
    fr: 'Extension triceps à la poulie haute',
    m: { triceps: 3 },
    cues: {
      en: ['Elbows fixed at your sides', 'Push down until the arms are straight', 'Let the bar come up to about chest height'],
      fr: ['Coudes fixes le long du corps', 'Pousse jusqu’à bras tendus', 'Laisse remonter jusqu’à hauteur de poitrine'],
    },
    step: 2.5,
    video: 'HIKzvHkibWc',
  },
  Barbell_Squat: {
    fr: 'Squat barre',
    m: { quads: 3, glutes: 3, adductors: 1, hamstrings: 1, lowerBack: 1, abs: 1 },
    cues: {
      en: ['Brace your core before each rep', 'Knees track over the toes', 'Go as deep as you can with a neutral back, push through mid-foot'],
      fr: ['Gaine les abdos avant chaque répétition', 'Genoux dans l’axe des pieds', 'Descends aussi bas que possible dos neutre, pousse avec le milieu du pied'],
    },
    step: 2.5,
    video: 'ultWZbUMPL8',
  },
  Romanian_Deadlift: {
    fr: 'Soulevé de terre roumain',
    m: { hamstrings: 3, glutes: 3, lowerBack: 1, adductors: 1, forearmFlex: 1, trapsUpper: 1 },
    cues: {
      en: ['Soft knees, push the hips back', 'Bar stays close to the legs, back flat', 'Stop when you feel the hamstring stretch, then drive hips forward'],
      fr: ['Genoux souples, pousse les hanches en arrière', 'Barre près des jambes, dos plat', 'Arrête à l’étirement des ischios, puis ramène les hanches'],
    },
    step: 2.5,
    video: '7j-2w4-P14I',
  },
  Barbell_Hip_Thrust: {
    fr: 'Hip thrust barre',
    m: { glutes: 3, hamstrings: 1, quads: 1, glutesMed: 1 },
    cues: {
      en: ['Upper back on the bench edge, feet flat', 'Tuck the chin and ribs, drive through the heels', 'Squeeze the glutes at the top for a second'],
      fr: ['Haut du dos sur le bord du banc, pieds à plat', 'Menton et côtes rentrés, pousse avec les talons', 'Serre les fessiers une seconde en haut'],
    },
    step: 2.5,
    video: 'pBH7pKHn-dI',
  },
  Lying_Leg_Curls: {
    fr: 'Leg curl allongé',
    m: { hamstrings: 3, calves: 1 },
    cues: {
      en: ['Hips pressed into the pad', 'Curl the heels toward your glutes', 'Lower slowly'],
      fr: ['Hanches plaquées sur le banc', 'Ramène les talons vers les fessiers', 'Redescends lentement'],
    },
    step: 2.5,
    video: 'SbSNUXPRkc8',
  },
  Standing_Calf_Raises: {
    fr: 'Extensions des mollets debout',
    m: { calves: 3 },
    cues: {
      en: ['Full stretch at the bottom', 'Rise as high as you can and pause', 'No bouncing'],
      fr: ['Étirement complet en bas', 'Monte le plus haut possible et marque une pause', 'Sans rebond'],
    },
    step: 2.5,
    video: 'MAMzF7iZNkc',
  },
  Cable_Crunch: {
    fr: 'Crunch à la poulie',
    m: { abs: 3, obliques: 1 },
    cues: {
      en: ['Kneel, rope beside your head', 'Curl the ribs toward the hips, hips stay still', 'Breathe out as you crunch'],
      fr: ['À genoux, corde de chaque côté de la tête', 'Enroule les côtes vers le bassin, les hanches ne bougent pas', 'Expire en contractant'],
    },
    step: 2.5,
    video: 'kc0PRn372lo',
  },
  Dumbbell_Bench_Press: {
    fr: 'Développé couché haltères',
    m: { pecUpper: 3, pecLower: 3, deltFront: 1, triceps: 1 },
    cues: {
      en: ['Feet planted, shoulder blades back and down', 'Lower to chest level with elbows about 45°', 'Press up in a slight arc'],
      fr: ['Pieds ancrés, omoplates serrées et basses', 'Descends au niveau de la poitrine, coudes à environ 45°', 'Pousse en léger arc de cercle'],
    },
    step: 2,
    video: 'AuNRCrdhquE',
  },
  'Bent_Over_Two-Dumbbell_Row': {
    fr: 'Rowing haltères buste penché',
    m: { lats: 3, rhomboids: 3, trapsMid: 1, deltRear: 1, biceps: 1, teresMajor: 1, lowerBack: 1 },
    cues: {
      en: ['Hinge forward, flat back', 'Row the dumbbells to your hips', 'Pause and squeeze, lower with control'],
      fr: ['Buste penché, dos plat', 'Tire les haltères vers les hanches', 'Marque une pause, redescends en contrôlant'],
    },
    step: 2,
    video: '--gDUDFKx6Q',
  },
  Dumbbell_Shoulder_Press: {
    fr: 'Développé épaules haltères',
    m: { deltFront: 3, deltSide: 1, triceps: 1, trapsUpper: 1 },
    cues: {
      en: ['Sit tall, core braced', 'Press straight up until arms are almost locked', 'Lower to about ear height'],
      fr: ['Assise bien droite, abdos gainés', 'Pousse vers le haut jusqu’à bras presque tendus', 'Redescends à hauteur des oreilles'],
    },
    step: 2,
    video: '0JfYxMRsUCQ',
  },
  Face_Pull: {
    fr: 'Face pull',
    m: { deltRear: 3, trapsMid: 1, rhomboids: 1, infraspinatus: 1 },
    cues: {
      en: ['Rope at face height', 'Pull toward your forehead, elbows high and wide', 'Rotate the hands back at the end'],
      fr: ['Corde à hauteur du visage', 'Tire vers le front, coudes hauts et écartés', 'Termine en tournant les mains vers l’arrière'],
    },
    step: 2.5,
    video: '0Po47vvj9g4',
  },
  Hammer_Curls: {
    fr: 'Curl marteau',
    m: { brachialis: 3, biceps: 1, forearmFlex: 1 },
    cues: {
      en: ['Palms facing each other the whole time', 'Elbows stay at your sides', 'Lower slowly'],
      fr: ['Paumes face à face tout du long', 'Coudes le long du corps', 'Redescends lentement'],
    },
    step: 2,
    video: 'CFBZ4jN1CMI',
  },
  Cable_Rope_Overhead_Triceps_Extension: {
    fr: 'Extension triceps à la corde au-dessus de la tête',
    m: { triceps: 3 },
    cues: {
      en: ['Face away from the pulley, rope behind your head', 'Elbows point forward and stay still', 'Extend until the arms are straight'],
      fr: ['Dos à la poulie, corde derrière la tête', 'Coudes vers l’avant et immobiles', 'Tends les bras complètement'],
    },
    step: 2.5,
    video: 'mRozZKkGIfg',
  },
  Leg_Press: {
    fr: 'Presse à cuisses',
    m: { quads: 3, glutes: 1, adductors: 1, hamstrings: 1 },
    cues: {
      en: ['Lower back stays on the pad', 'Lower until the knees reach about 90°', 'Don’t lock the knees at the top'],
      fr: ['Bas du dos collé au dossier', 'Descends jusqu’à environ 90° aux genoux', 'Ne verrouille pas les genoux en haut'],
    },
    step: 5,
    video: 'T1-CsMHTLxE',
  },
  Split_Squat_with_Dumbbells: {
    fr: 'Fente statique haltères',
    m: { quads: 3, glutes: 3, adductors: 1, hamstrings: 1, glutesMed: 1 },
    cues: {
      en: ['Long stance, torso upright', 'Drop the back knee straight down', 'Push through the front heel'],
      fr: ['Grand écart entre les pieds, buste droit', 'Descends le genou arrière à la verticale', 'Pousse avec le talon avant'],
    },
    step: 2,
    video: 'Wcmg-3iHwjQ',
  },
  Seated_Leg_Curl: {
    fr: 'Leg curl assis',
    m: { hamstrings: 3 },
    cues: {
      en: ['Thigh pad snug on your legs', 'Curl all the way down', 'Return slowly'],
      fr: ['Coussin bien serré sur les cuisses', 'Fléchis complètement', 'Remonte lentement'],
    },
    step: 2.5,
    video: 'zqWdM7GAZK8',
  },
  Thigh_Abductor: {
    fr: 'Abducteurs à la machine',
    m: { glutesMed: 3, glutes: 1 },
    cues: {
      en: ['Sit tall or lean slightly forward', 'Push the knees out and pause', 'Control the way back'],
      fr: ['Assise droite ou légèrement penchée en avant', 'Écarte les genoux et marque une pause', 'Reviens en contrôlant'],
    },
    step: 2.5,
    video: 'G_8LItOiZ0Q',
  },
  Leg_Extensions: {
    fr: 'Leg extension',
    m: { quads: 3 },
    cues: {
      en: ['Knee joint lined up with the machine’s pivot', 'Straighten the legs and squeeze', 'Lower slowly'],
      fr: ['Genou aligné avec l’axe de la machine', 'Tends les jambes et contracte', 'Redescends lentement'],
    },
    step: 2.5,
    video: 'Ejk_jG20p4w',
  },
  Hanging_Leg_Raise: {
    fr: 'Relevé de jambes suspendu',
    m: { abs: 3, obliques: 1, forearmFlex: 1 },
    cues: {
      en: ['Hang still, no swinging', 'Lift the legs by curling the pelvis up', 'Lower slowly'],
      fr: ['Suspendue, sans balancer', 'Monte les jambes en enroulant le bassin', 'Redescends lentement'],
    },
    step: 0,
    video: '_jLskVdzS4o',
    bodyweight: true,
  },
  Incline_Cable_Flye: {
    fr: 'Écarté incliné à la poulie',
    m: { pecUpper: 3, deltFront: 1 },
    cues: {
      en: ['Bench at 30°, slight bend in the elbows', 'Open wide until you feel a chest stretch', 'Bring the hands together over the upper chest'],
      fr: ['Banc à 30°, coudes légèrement fléchis', 'Ouvre jusqu’à sentir l’étirement des pectoraux', 'Ramène les mains au-dessus du haut de la poitrine'],
    },
    step: 2.5,
    video: 'GtHNC-5GtR0',
  },
  'Straight-Arm_Pulldown': {
    fr: 'Tirage bras tendus à la poulie',
    m: { lats: 3, teresMajor: 1, triceps: 1 },
    cues: {
      en: ['Arms almost straight, slight hinge at the hips', 'Sweep the bar down to your thighs', 'Feel the lats, not the arms'],
      fr: ['Bras presque tendus, buste légèrement penché', 'Ramène la barre jusqu’aux cuisses', 'Sens les dorsaux travailler, pas les bras'],
    },
    step: 2.5,
    video: 'r34PR1mxzmU',
  },

  // Selectorized machines (the kind found on Technogym and similar lines)
  Leverage_Chest_Press: {
    fr: 'Chest press (machine)',
    m: { pecUpper: 3, pecLower: 3, deltFront: 1, triceps: 1 },
    cues: {
      en: ['Handles at mid-chest height', 'Shoulder blades back against the pad', 'Press out without locking the elbows'],
      fr: ['Poignées à mi-hauteur de poitrine', 'Omoplates plaquées contre le dossier', 'Pousse sans verrouiller les coudes'],
    },
    step: 2.5,
    video: 'PLW8tKgoIGU',
    aliases: ['chest press machine', 'presse pectoraux'],
  },
  Leverage_Incline_Chest_Press: {
    fr: 'Chest press incliné (machine)',
    m: { pecUpper: 3, pecLower: 1, deltFront: 1, triceps: 1 },
    cues: {
      en: ['Seat so the handles start at upper-chest height', 'Press up and out', 'Lower slowly until you feel the chest stretch'],
      fr: ['Règle le siège pour démarrer à hauteur du haut des pectoraux', 'Pousse vers le haut et l’avant', 'Redescends lentement jusqu’à l’étirement des pectoraux'],
    },
    step: 2.5,
    video: '_OodPWexj_g',
    aliases: ['incline chest press machine'],
  },
  Machine_Shoulder_Military_Press: {
    fr: 'Shoulder press (machine)',
    m: { deltFront: 3, deltSide: 1, triceps: 1, trapsUpper: 1 },
    cues: {
      en: ['Handles start around ear height', 'Back flat against the pad', 'Press up without shrugging'],
      fr: ['Poignées au niveau des oreilles au départ', 'Dos plaqué contre le dossier', 'Pousse sans hausser les épaules'],
    },
    step: 2.5,
    video: 'nv0GjfCxTak',
    aliases: ['shoulder press machine', 'presse épaules'],
  },
  Butterfly: {
    fr: 'Pec deck (butterfly)',
    m: { pecUpper: 3, pecLower: 3, deltFront: 1 },
    cues: {
      en: ['Handles at chest height, slight bend in the elbows', 'Bring the hands together in an arc', 'Open slowly to a comfortable stretch'],
      fr: ['Poignées à hauteur de poitrine, coudes légèrement fléchis', 'Ramène les mains en arc de cercle', 'Ouvre lentement jusqu’à un étirement confortable'],
    },
    step: 2.5,
    video: '6dbm3SFjG1U',
    aliases: ['pec deck', 'pectoral machine', 'butterfly', 'chest fly machine'],
  },
  Reverse_Machine_Flyes: {
    fr: 'Oiseau à la machine (pec deck inversé)',
    m: { deltRear: 3, trapsMid: 1, rhomboids: 1, infraspinatus: 1 },
    cues: {
      en: ['Face the pad, arms straight out in front', 'Sweep the arms back to shoulder line', 'Lead with the elbows, don’t squeeze the shoulder blades hard'],
      fr: ['Face au dossier, bras tendus devant toi', 'Ouvre les bras jusqu’à la ligne des épaules', 'Pense aux coudes, sans trop serrer les omoplates'],
    },
    step: 2.5,
    video: '3dJzVebHVos',
    aliases: ['rear delt machine', 'reverse pec deck', 'rear fly'],
  },
  'Single-Arm_Cable_Reverse_Fly': {
    fr: 'Oiseau unilatéral à la poulie',
    m: { deltRear: 3, trapsMid: 1, rhomboids: 1, infraspinatus: 1 },
    cues: {
      en: ['Pulley at shoulder height, cable crossing in front of you', 'Sweep the arm out wide, leading with the elbow, until it is in line with your shoulder', 'Keep your body still and the shoulder down; control the way back'],
      fr: ['Poulie à hauteur d’épaule, câble qui croise devant toi', 'Ouvre le bras en arc de cercle, en pensant au coude, jusqu’à la ligne de l’épaule', 'Garde le corps immobile et l’épaule basse ; contrôle le retour'],
    },
    step: 2.5,
    video: 'Pi6q9TExWgs',
    aliases: ['single arm rear delt fly', 'one arm cable reverse fly', 'cable rear delt fly', 'rear fly', 'reverse fly', 'oiseau poulie', 'oiseau un bras'],
  },
  Leverage_Iso_Row: {
    fr: 'Rowing assis à la machine',
    m: { lats: 3, rhomboids: 3, trapsMid: 1, deltRear: 1, biceps: 1, teresMajor: 1 },
    cues: {
      en: ['Chest against the pad', 'Pull the elbows back past your body', 'Squeeze, then let the arms stretch forward'],
      fr: ['Poitrine contre l’appui', 'Tire les coudes vers l’arrière, au-delà du corps', 'Contracte, puis laisse les bras s’allonger'],
    },
    step: 2.5,
    video: 'IAojK6K0VLQ',
    aliases: ['low row', 'seated row machine', 'row machine'],
  },
  Leverage_High_Row: {
    fr: 'Tirage haut à la machine',
    m: { lats: 3, teresMajor: 1, rhomboids: 1, trapsMid: 1, biceps: 1 },
    cues: {
      en: ['Thigh pads snug', 'Pull the handles down and back toward your sides', 'Control the way up'],
      fr: ['Cuisses bien calées', 'Tire les poignées vers le bas et l’arrière', 'Remonte en contrôlant'],
    },
    step: 2.5,
    video: 'beKbbq6NhWY',
    aliases: ['high row', 'lat machine'],
  },
  Machine_Bicep_Curl: {
    fr: 'Curl biceps à la machine',
    m: { biceps: 3, brachialis: 1 },
    cues: {
      en: ['Elbows lined up with the machine’s pivot', 'Curl up and squeeze', 'Lower all the way'],
      fr: ['Coudes alignés avec l’axe de la machine', 'Monte et contracte', 'Redescends complètement'],
    },
    step: 2.5,
    video: 'VV8Q9kb5dPw',
    aliases: ['arm curl machine'],
  },
  Machine_Triceps_Extension: {
    fr: 'Extension triceps à la machine',
    m: { triceps: 3 },
    cues: {
      en: ['Elbows lined up with the pivot', 'Extend until the arms are straight', 'Return slowly'],
      fr: ['Coudes alignés avec l’axe', 'Tends les bras complètement', 'Reviens lentement'],
    },
    step: 2.5,
    video: 'NXy2qhtev4s',
    aliases: ['arm extension machine', 'triceps machine'],
  },
  Ab_Crunch_Machine: {
    fr: 'Crunch à la machine',
    m: { abs: 3, obliques: 1 },
    cues: {
      en: ['Curl the ribs toward the hips', 'Don’t pull with the arms', 'Breathe out as you crunch'],
      fr: ['Enroule les côtes vers le bassin', 'Ne tire pas avec les bras', 'Expire en contractant'],
    },
    step: 2.5,
    video: 'GYC04FFti4I',
    aliases: ['abdominal machine', 'abdominal crunch'],
  },
  Seated_Calf_Raise: {
    fr: 'Mollets assis à la machine',
    m: { calves: 3 },
    cues: {
      en: ['Pad on the lower thighs', 'Full stretch at the bottom', 'Rise high and pause'],
      fr: ['Coussin sur le bas des cuisses', 'Étirement complet en bas', 'Monte haut et marque une pause'],
    },
    step: 2.5,
    video: '3ZRe_QpvRPg',
    aliases: ['calf machine'],
  },
  Thigh_Adductor: {
    fr: 'Adducteurs à la machine',
    m: { adductors: 3 },
    cues: {
      en: ['Sit tall, pads on the inner knees', 'Squeeze the legs together', 'Open slowly'],
      fr: ['Assise droite, coussins à l’intérieur des genoux', 'Serre les jambes', 'Rouvre lentement'],
    },
    step: 2.5,
    video: 'CjAVezAggkI',
    aliases: ['adductor machine'],
  },
  Hyperextensions_Back_Extensions: {
    fr: 'Extensions lombaires',
    m: { lowerBack: 3, glutes: 1, hamstrings: 1 },
    cues: {
      en: ['Hips on the pad edge', 'Lower with a flat back', 'Rise until your body is in a straight line, no further'],
      fr: ['Hanches au bord du coussin', 'Descends dos plat', 'Remonte jusqu’à l’alignement du corps, pas plus'],
    },
    step: 2.5,
    video: 'xyV2rF8ismg',
    bodyweight: true,
    aliases: ['back extension', 'lower back machine', 'lombaires'],
  },
}
