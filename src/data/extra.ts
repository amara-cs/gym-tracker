import type { MuscleMap } from '../lib/muscles'
import type { Curated } from './curated'

/**
 * Gym machines and exercises she uses that the free-exercise-db dataset doesn't have.
 * Pictures are frames from each exercise's own form video (public/ex), checked by eye to show the movement.
 * French steps live here because fr-instructions.json only covers the dataset.
 */
interface Extra extends Curated {
  id: string
  name: string
  equipment: string
  level: 'beginner' | 'intermediate'
  images: string[]
  steps: { en: string[]; fr: string[] }
  video: string
}

const EXTRAS: Extra[] = [
  {
    id: 'Single-Arm_Cable_Reverse_Fly',
    name: 'Single-Arm Cable Reverse Fly',
    fr: 'Oiseau unilatéral à la poulie',
    equipment: 'cable',
    level: 'beginner',
    m: { deltRear: 3, trapsMid: 1, rhomboids: 1, infraspinatus: 1 },
    images: ['/ex/Single-Arm_Cable_Reverse_Fly-0.jpg', '/ex/Single-Arm_Cable_Reverse_Fly-1.jpg'],
    video: 'qCyjIzp2iAk',
    step: 2.5,
    cues: {
      en: ['Pulley at shoulder height, cable crossing in front of you', 'Sweep the arm out wide, leading with the elbow, until it is in line with your shoulder', 'Keep your body still and the shoulder down; control the way back'],
      fr: ['Poulie à hauteur d’épaule, câble qui croise devant toi', 'Ouvre le bras en arc de cercle, en pensant au coude, jusqu’à la ligne de l’épaule', 'Garde le corps immobile et l’épaule basse ; contrôle le retour'],
    },
    steps: {
      en: [
        'Set the pulley at about shoulder height and clip on a single handle (or hold the cable ball without one).',
        'Stand facing the machine, slightly to one side, and take the handle with the far hand so the cable crosses in front of your body. Arm out in front at shoulder height, elbow softly bent. This is your starting position.',
        'Sweep the arm out and back in a wide arc until it is in line with your shoulder.',
        'Pause briefly, then let the arm come back slowly across your body.',
        'Do all your reps on one side, then switch arms.',
      ],
      fr: [
        'Règle la poulie à peu près à hauteur d’épaule et fixe une poignée simple (ou tiens la boule du câble sans poignée).',
        'Place-toi face à la machine, un peu sur le côté, et prends la poignée avec la main opposée : le câble croise devant ton corps. Bras devant toi à hauteur d’épaule, coude légèrement fléchi. C’est ta position de départ.',
        'Ouvre le bras vers l’extérieur et vers l’arrière en arc de cercle jusqu’à ce qu’il soit dans l’alignement de l’épaule.',
        'Marque une courte pause, puis laisse revenir le bras lentement en croisant devant toi.',
        'Fais toutes les répétitions d’un côté, puis change de bras.',
      ],
    },
    aliases: ['single arm rear delt fly', 'one arm cable reverse fly', 'cable rear delt fly', 'rear delt cable', 'oiseau poulie', 'oiseau un bras', 'oiseau cable'],
  },
  {
    id: 'Machine_Lateral_Raise',
    name: 'Machine Lateral Raise',
    fr: 'Élévations latérales à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { deltSide: 3, deltFront: 1, trapsUpper: 1 },
    images: ['/ex/Machine_Lateral_Raise-0.jpg', '/ex/Machine_Lateral_Raise-1.jpg'],
    video: 'B2hCfrl7JcQ',
    step: 2.5,
    cues: {
      en: ['Shoulders in line with the pivot, pads just above the elbows', 'Lead with the elbows, hands relaxed', 'Stop at shoulder height and lower slowly'],
      fr: ['Épaules alignées avec l’axe, coussins juste au-dessus des coudes', 'Monte en pensant aux coudes, mains relâchées', 'Arrête-toi à hauteur d’épaules et redescends lentement'],
    },
    steps: {
      en: [
        'Adjust the seat so your shoulders line up with the machine’s pivot points and the pads sit just above your elbows.',
        'Sit tall, chest against the pad if there is one, and hold the handles lightly. This is your starting position.',
        'Raise your elbows out to the sides until your upper arms are about level with your shoulders.',
        'Pause briefly, then lower slowly back to the start.',
      ],
      fr: [
        'Règle le siège pour que tes épaules soient alignées avec les axes de la machine et que les coussins soient juste au-dessus de tes coudes.',
        'Assieds-toi bien droite, poitrine contre le dossier s’il y en a un, et tiens les poignées sans serrer. C’est ta position de départ.',
        'Monte les coudes sur les côtés jusqu’à ce que tes bras soient à peu près à hauteur d’épaules.',
        'Marque une courte pause, puis redescends lentement.',
      ],
    },
    aliases: ['lateral raise machine', 'side raise machine', 'side delt machine', 'delts machine', 'deltoid machine', 'shoulder raise machine', 'machine deltoides', 'machine epaules'],
  },
  {
    id: 'Assisted_Pull-Up_Machine',
    name: 'Assisted Pull-Up (Machine)',
    fr: 'Traction assistée à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { lats: 3, teresMajor: 1, biceps: 1, brachialis: 1, rhomboids: 1, trapsLower: 1 },
    images: ['/ex/Assisted_Pull-Up_Machine-0.jpg'],
    video: '8zFcJWD9Y_E',
    step: 2.5,
    bodyweight: true,
    cues: {
      en: ['The weight is help: more weight makes it easier. Use the least help that still lets you hit your reps', 'Chest up, pull your elbows down to your ribs', 'Lower slowly all the way'],
      fr: ['Le poids t’aide : plus il y en a, plus c’est facile. Prends le moins d’aide possible pour faire tes reps', 'Poitrine haute, tire les coudes vers les côtes', 'Redescends lentement jusqu’en bas'],
    },
    steps: {
      en: [
        'Set the counterweight. It is how much the machine helps you, so more weight makes it easier.',
        'Kneel (or stand) on the pad and grab the handles a little wider than your shoulders. Let your arms straighten. This is your starting position.',
        'Pull your elbows down toward your ribs until your chin is above the handles.',
        'Lower slowly until your arms are straight again.',
      ],
      fr: [
        'Règle le contrepoids. C’est l’aide de la machine, donc plus il y a de poids, plus c’est facile.',
        'Mets-toi à genoux (ou debout) sur le coussin et attrape les poignées un peu plus large que les épaules. Laisse tes bras se tendre. C’est ta position de départ.',
        'Tire les coudes vers tes côtes jusqu’à ce que ton menton passe au-dessus des poignées.',
        'Redescends lentement jusqu’à bras tendus.',
      ],
    },
    aliases: ['assisted pull up', 'assisted pullup', 'assisted chin up', 'pull up machine', 'chin dip assist', 'gravitron', 'traction assistee', 'tractions machine'],
  },
  {
    id: 'Assisted_Dip_Machine',
    name: 'Assisted Dip (Machine)',
    fr: 'Dips assistés à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { triceps: 3, pecLower: 1, deltFront: 1 },
    images: ['/ex/Assisted_Dip_Machine-0.jpg', '/ex/Assisted_Dip_Machine-1.jpg'],
    video: '8zFcJWD9Y_E',
    step: 2.5,
    bodyweight: true,
    cues: {
      en: ['The weight is help: more weight makes it easier', 'Elbows point back, shoulders stay down', 'Lower until your upper arms are about level, then press up'],
      fr: ['Le poids t’aide : plus il y en a, plus c’est facile', 'Coudes vers l’arrière, épaules basses', 'Descends jusqu’à bras à peu près à l’horizontale, puis pousse'],
    },
    steps: {
      en: [
        'Set the counterweight. More weight means more help.',
        'Grip the dip handles, step or kneel onto the pad and straighten your arms. This is your starting position.',
        'Bend your elbows and lower until your upper arms are about parallel to the floor.',
        'Press back up until your arms are straight.',
      ],
      fr: [
        'Règle le contrepoids. Plus il y a de poids, plus la machine t’aide.',
        'Attrape les poignées de dips, monte ou mets-toi à genoux sur le coussin et tends les bras. C’est ta position de départ.',
        'Plie les coudes et descends jusqu’à ce que tes bras soient à peu près parallèles au sol.',
        'Pousse pour remonter jusqu’à bras tendus.',
      ],
    },
    aliases: ['assisted dips', 'dip assist', 'chin dip assist', 'gravitron dips', 'dips assistes', 'dips machine'],
  },
  {
    id: 'Machine_Pullover',
    name: 'Pullover Machine',
    fr: 'Pull-over à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { lats: 3, teresMajor: 1, pecLower: 1 },
    images: ['/ex/Machine_Pullover-0.jpg', '/ex/Machine_Pullover-1.jpg'],
    video: 'SBBMysrSGSI',
    step: 2.5,
    cues: {
      en: ['Shoulders in line with the pivot', 'Push with your elbows, not your hands', 'Control the stretch on the way back up'],
      fr: ['Épaules alignées avec l’axe', 'Pousse avec les coudes, pas avec les mains', 'Contrôle l’étirement en remontant'],
    },
    steps: {
      en: [
        'Adjust the seat so your shoulders line up with the machine’s pivot, and fasten the belt if there is one.',
        'Place your elbows (or hands) on the pads with your arms overhead. This is your starting position.',
        'Pull your arms forward and down in an arc until your hands reach your belly.',
        'Let your arms come back up overhead slowly, feeling the stretch in your lats.',
      ],
      fr: [
        'Règle le siège pour que tes épaules soient alignées avec l’axe de la machine, et attache la ceinture s’il y en a une.',
        'Pose les coudes (ou les mains) sur les coussins, bras au-dessus de la tête. C’est ta position de départ.',
        'Ramène les bras vers l’avant et vers le bas en arc de cercle jusqu’à ce que tes mains arrivent au niveau du ventre.',
        'Laisse remonter les bras lentement au-dessus de la tête en sentant l’étirement des dorsaux.',
      ],
    },
    aliases: ['pullover', 'pull over', 'pull-over machine', 'nautilus pullover', 'pullover dorsaux'],
  },
  {
    id: 'Machine_Lat_Pulldown',
    name: 'Machine Lat Pulldown',
    fr: 'Tirage vertical à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { lats: 3, teresMajor: 1, biceps: 1, brachialis: 1, rhomboids: 1 },
    images: ['/ex/Machine_Lat_Pulldown-0.jpg', '/ex/Machine_Lat_Pulldown-1.jpg'],
    video: 'vjrEYyQ6EW0',
    step: 2.5,
    cues: {
      en: ['Thighs locked under the pad', 'Drive the elbows down to your sides', 'Slow on the way up'],
      fr: ['Cuisses bloquées sous le coussin', 'Tire les coudes vers tes côtés', 'Remonte lentement'],
    },
    steps: {
      en: [
        'Adjust the seat and thigh pad so your knees are locked in and you can just reach the handles with straight arms.',
        'Grab the handles. This is your starting position.',
        'Pull the handles down toward your upper chest, driving your elbows down and back.',
        'Let the handles rise slowly until your arms are straight again.',
      ],
      fr: [
        'Règle le siège et le coussin des cuisses pour que tes genoux soient bloqués et que tu attrapes les poignées bras tendus.',
        'Attrape les poignées. C’est ta position de départ.',
        'Tire les poignées vers le haut de ta poitrine en ramenant les coudes vers le bas et l’arrière.',
        'Laisse remonter les poignées lentement jusqu’à bras tendus.',
      ],
    },
    aliases: ['lat pulldown machine', 'plate loaded pulldown', 'iso lateral pulldown', 'iso-lateral wide pulldown', 'front pulldown machine', 'vertical traction', 'hammer strength pulldown', 'tirage vertical machine', 'tirage poitrine machine'],
  },
  {
    id: 'Seated_Leg_Press',
    name: 'Seated Leg Press',
    fr: 'Presse à cuisses assise',
    equipment: 'machine',
    level: 'beginner',
    m: { quads: 3, glutes: 1, adductors: 1, hamstrings: 1 },
    images: ['/ex/Seated_Leg_Press-0.jpg', '/ex/Seated_Leg_Press-1.jpg'],
    video: '8EMbB0tCn7Q',
    step: 5,
    cues: {
      en: ['Feet hip-width, whole foot on the platform', 'Back flat against the pad', 'Stop just short of locking your knees'],
      fr: ['Pieds largeur de hanches, tout le pied sur la plateforme', 'Dos bien collé au dossier', 'Arrête-toi juste avant de verrouiller les genoux'],
    },
    steps: {
      en: [
        'Adjust the seat so your knees are bent about 90° with your feet on the platform, hip-width apart.',
        'Hold the side handles and keep your back against the pad. This is your starting position.',
        'Push the platform away until your legs are almost straight, without locking your knees.',
        'Bend your knees slowly to come back to the start.',
      ],
      fr: [
        'Règle le siège pour que tes genoux soient pliés à environ 90°, pieds sur la plateforme, largeur de hanches.',
        'Tiens les poignées sur les côtés et garde le dos contre le dossier. C’est ta position de départ.',
        'Pousse la plateforme jusqu’à jambes presque tendues, sans verrouiller les genoux.',
        'Plie lentement les genoux pour revenir au départ.',
      ],
    },
    aliases: ['horizontal leg press', 'leg press machine', 'seated leg press', 'presse horizontale', 'presse a cuisses', 'presse jambes'],
  },
  {
    id: 'Pendulum_Squat',
    name: 'Pendulum Squat',
    fr: 'Squat pendulaire',
    equipment: 'machine',
    level: 'intermediate',
    m: { quads: 3, glutes: 1, adductors: 1 },
    images: ['/ex/Pendulum_Squat-0.jpg'],
    video: 'Nmq-8AK-GJQ',
    step: 2.5,
    cues: {
      en: ['Back flat against the pad the whole time', 'Let your knees travel forward over your toes', 'Go as deep as you control, then drive up'],
      fr: ['Dos collé au dossier tout le temps', 'Laisse tes genoux avancer au-dessus des orteils', 'Descends aussi bas que tu contrôles, puis pousse'],
    },
    steps: {
      en: [
        'Step onto the platform with your back against the pad and your shoulders under the shoulder pads. Feet about hip-width, a little forward.',
        'Release the safety and stand tall. This is your starting position.',
        'Bend your knees and sink as deep as is comfortable, keeping your back on the pad.',
        'Push through your whole foot to stand back up.',
      ],
      fr: [
        'Monte sur la plateforme, dos contre le dossier et épaules sous les coussins. Pieds à largeur de hanches, un peu en avant.',
        'Retire la sécurité et tiens-toi droite. C’est ta position de départ.',
        'Plie les genoux et descends aussi bas que c’est confortable, en gardant le dos contre le dossier.',
        'Pousse sur tout le pied pour remonter.',
      ],
    },
    aliases: ['pendulum', 'pendulum squat machine', 'squat pendulaire', 'pendule'],
  },
  {
    id: 'Belt_Squat',
    name: 'Belt Squat',
    fr: 'Belt squat (squat à la ceinture)',
    equipment: 'machine',
    level: 'intermediate',
    m: { quads: 3, glutes: 1, adductors: 1, hamstrings: 1 },
    images: ['/ex/Belt_Squat-0.jpg'],
    video: 'gtg-2UxCsUU',
    step: 2.5,
    cues: {
      en: ['Belt low on the hips', 'Hands on the rail for balance only', 'Chest up, sit straight down'],
      fr: ['Ceinture basse sur les hanches', 'Mains sur la barre seulement pour l’équilibre', 'Poitrine haute, descends droit'],
    },
    steps: {
      en: [
        'Put on the hip belt and attach it to the machine. Stand on the platform with your feet about shoulder-width apart.',
        'Hold the handles for balance and stand tall. This is your starting position.',
        'Sit down between your legs, keeping your chest up.',
        'Push through your feet to stand back up.',
      ],
      fr: [
        'Mets la ceinture sur tes hanches et accroche-la à la machine. Monte sur la plateforme, pieds à largeur d’épaules.',
        'Tiens les poignées pour l’équilibre et tiens-toi droite. C’est ta position de départ.',
        'Descends entre tes jambes en gardant la poitrine haute.',
        'Pousse sur tes pieds pour remonter.',
      ],
    },
    aliases: ['belt squat machine', 'hip belt squat', 'squat ceinture'],
  },
  {
    id: 'Hip_Thrust_Machine',
    name: 'Hip Thrust Machine',
    fr: 'Hip thrust à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { glutes: 3, hamstrings: 1, quads: 1, glutesMed: 1 },
    images: ['/ex/Hip_Thrust_Machine-0.jpg', '/ex/Hip_Thrust_Machine-1.jpg'],
    video: '01rcKtWWvwE',
    step: 2.5,
    cues: {
      en: ['Pad right on the hip crease', 'Chin tucked, ribs down', 'Squeeze your glutes at the top for a second'],
      fr: ['Coussin juste sur le pli de la hanche', 'Menton rentré, côtes basses', 'Serre les fessiers une seconde en haut'],
    },
    steps: {
      en: [
        'Sit on the seat with your upper back on the pad and the hip pad (or belt) across your hips. Feet flat, about hip-width apart.',
        'Start with your hips low. This is your starting position.',
        'Drive your hips up until your body is in a straight line from shoulders to knees, squeezing your glutes.',
        'Lower your hips slowly back down.',
      ],
      fr: [
        'Assieds-toi, haut du dos contre le dossier et coussin (ou ceinture) sur les hanches. Pieds à plat, largeur de hanches.',
        'Commence hanches basses. C’est ta position de départ.',
        'Monte les hanches jusqu’à ce que ton corps soit aligné des épaules aux genoux, en serrant les fessiers.',
        'Redescends les hanches lentement.',
      ],
    },
    aliases: ['hip thrust', 'hipthrust', 'glute drive', 'glute bridge machine', 'booty builder', 'glute trainer', 'pont fessier machine', 'fessiers machine'],
  },
  {
    id: 'Smith_Machine_Hip_Thrust',
    name: 'Smith Machine Hip Thrust',
    fr: 'Hip thrust à la Smith machine',
    equipment: 'machine',
    level: 'beginner',
    m: { glutes: 3, hamstrings: 1, quads: 1, glutesMed: 1 },
    images: ['/ex/Smith_Machine_Hip_Thrust-0.jpg', '/ex/Smith_Machine_Hip_Thrust-1.jpg'],
    video: 'CXGJ36cQyWo',
    step: 2.5,
    cues: {
      en: ['Use a bar pad on your hips', 'Shins vertical at the top', 'Squeeze your glutes without arching your lower back'],
      fr: ['Mets un coussin de barre sur les hanches', 'Tibias verticaux en haut', 'Serre les fessiers sans cambrer le bas du dos'],
    },
    steps: {
      en: [
        'Place a bench lengthwise behind the Smith bar. Sit on the floor with your upper back against the bench and the padded bar over your hips.',
        'Feet flat, about hip-width apart. Unhook the bar. This is your starting position.',
        'Drive your hips up until your body is straight from shoulders to knees, squeezing your glutes.',
        'Lower slowly and repeat. Hook the bar back on when you’re done.',
      ],
      fr: [
        'Place un banc dans la longueur derrière la barre de la Smith. Assieds-toi au sol, haut du dos contre le banc, barre avec coussin sur les hanches.',
        'Pieds à plat, largeur de hanches. Décroche la barre. C’est ta position de départ.',
        'Monte les hanches jusqu’à ce que ton corps soit aligné des épaules aux genoux, en serrant les fessiers.',
        'Redescends lentement et recommence. Raccroche la barre à la fin.',
      ],
    },
    aliases: ['smith hip thrust', 'hip thrust smith', 'smith glute bridge', 'hip thrust barre guidee', 'hip thrust cadre guide'],
  },
  {
    id: 'Glute_Kickback_Machine',
    name: 'Glute Kickback Machine',
    fr: 'Kickback fessier à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { glutes: 3, hamstrings: 1 },
    images: ['/ex/Glute_Kickback_Machine-0.jpg', '/ex/Glute_Kickback_Machine-1.jpg'],
    video: 'WhtxQnm4254',
    step: 2.5,
    cues: {
      en: ['Hips stay square to the machine', 'Push from the glute, don’t arch your back', 'Slow on the way back'],
      fr: ['Hanches face à la machine', 'Pousse avec le fessier, sans cambrer', 'Reviens lentement'],
    },
    steps: {
      en: [
        'Lean your chest or forearms on the pad and place the foot (or the back of the knee) of your working leg against the moving pad.',
        'Stand on the other leg with a soft knee. This is your starting position.',
        'Push the pad back and up by extending your hip until your leg is in line with your body.',
        'Return slowly. Do all your reps on one side, then switch.',
      ],
      fr: [
        'Appuie ta poitrine ou tes avant-bras sur le coussin et place le pied (ou l’arrière du genou) de la jambe qui travaille contre le levier.',
        'Tiens-toi sur l’autre jambe, genou légèrement fléchi. C’est ta position de départ.',
        'Pousse le levier vers l’arrière et vers le haut en tendant la hanche, jusqu’à ce que ta jambe soit dans l’alignement du corps.',
        'Reviens lentement. Fais toutes les répétitions d’un côté, puis change.',
      ],
    },
    aliases: ['glute machine', 'glute kickback', 'kickback machine', 'standing kickback', 'kick back', 'donkey kick machine', 'kickback fessier', 'fessiers machine'],
  },
  {
    id: 'Rear_Kick_Machine',
    name: 'Rear Kick Machine (kneeling kickback)',
    fr: 'Rear kick (kickback à genoux)',
    equipment: 'machine',
    level: 'beginner',
    m: { glutes: 3, hamstrings: 1 },
    images: ['/ex/Rear_Kick_Machine-0.jpg', '/ex/Rear_Kick_Machine-1.jpg'],
    video: 'EtuKP--UHtw',
    step: 2.5,
    cues: {
      en: ['Chest on the pad, back flat', 'Push through the heel', 'Stop when the leg is in line with your body'],
      fr: ['Poitrine sur le coussin, dos plat', 'Pousse avec le talon', 'Arrête-toi quand la jambe est alignée avec le corps'],
    },
    steps: {
      en: [
        'Kneel on the knee pad with your chest on the chest pad and hold the handles.',
        'Put the foot of the working leg against the foot plate, knee bent. This is your starting position.',
        'Kick the leg back until it is almost straight and in line with your body.',
        'Bring the knee back in slowly. Do all your reps on one side, then switch.',
      ],
      fr: [
        'Mets-toi à genoux sur le coussin, poitrine sur l’appui, et tiens les poignées.',
        'Place le pied de la jambe qui travaille contre la plaque, genou plié. C’est ta position de départ.',
        'Pousse la jambe vers l’arrière jusqu’à ce qu’elle soit presque tendue et alignée avec ton corps.',
        'Ramène le genou lentement. Fais toutes les répétitions d’un côté, puis change.',
      ],
    },
    aliases: ['rear kick', 'technogym rear kick', 'kneeling kickback', 'donkey kick', 'kickback a genoux', 'kick arriere'],
  },
  {
    id: 'Standing_Hip_Abduction_Machine',
    name: 'Standing Hip Abduction Machine',
    fr: 'Abduction debout à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { glutesMed: 3, glutes: 1 },
    images: ['/ex/Standing_Hip_Abduction_Machine-0.jpg', '/ex/Standing_Hip_Abduction_Machine-1.jpg'],
    video: 'h_GFj05NehY',
    step: 2.5,
    cues: {
      en: ['Stand tall, don’t lean away', 'Lead with the heel, toes forward', 'Lower slowly'],
      fr: ['Reste droite, sans te pencher', 'Mène avec le talon, orteils vers l’avant', 'Redescends lentement'],
    },
    steps: {
      en: [
        'Stand facing the machine (often called multi-hip) with the pad against the outside of your working leg, just above the knee or at the ankle.',
        'Hold the handles and stand tall on the other leg. This is your starting position.',
        'Lift the working leg out to the side as far as you can without leaning.',
        'Lower slowly. Do all your reps on one side, then switch.',
      ],
      fr: [
        'Place-toi face à la machine (souvent appelée multi-hip), coussin contre l’extérieur de la jambe qui travaille, juste au-dessus du genou ou à la cheville.',
        'Tiens les poignées et tiens-toi droite sur l’autre jambe. C’est ta position de départ.',
        'Monte la jambe sur le côté aussi loin que possible sans te pencher.',
        'Redescends lentement. Fais toutes les répétitions d’un côté, puis change.',
      ],
    },
    aliases: ['multi hip', 'multi-hip', 'standing abductor', 'standing abduction', 'hip abduction standing', 'abducteur debout', 'multi hanche'],
  },
  {
    id: 'Cable_Hip_Abduction',
    name: 'Cable Hip Abduction',
    fr: 'Abduction de hanche à la poulie',
    equipment: 'cable',
    level: 'beginner',
    m: { glutesMed: 3, glutes: 1 },
    images: ['/ex/Cable_Hip_Abduction-0.jpg', '/ex/Cable_Hip_Abduction-1.jpg'],
    video: 'pvnR8CDb4BU',
    step: 2.5,
    cues: {
      en: ['Strap on the leg farther from the machine', 'Body upright, toes forward', 'Slow return, don’t let the weights touch'],
      fr: ['Sangle sur la jambe la plus éloignée de la machine', 'Buste droit, orteils vers l’avant', 'Retour lent, sans poser les poids'],
    },
    steps: {
      en: [
        'Attach an ankle strap to a low pulley and put it on the ankle farther from the machine.',
        'Stand side-on to the machine and hold it for balance. This is your starting position.',
        'Lift the strapped leg out to the side, away from the machine, keeping your body upright.',
        'Bring it back slowly. Do all your reps on one side, then switch.',
      ],
      fr: [
        'Accroche une sangle de cheville à la poulie basse et mets-la sur la cheville la plus éloignée de la machine.',
        'Place-toi de profil par rapport à la machine et tiens-la pour l’équilibre. C’est ta position de départ.',
        'Monte la jambe avec la sangle sur le côté, loin de la machine, en gardant le buste droit.',
        'Reviens lentement. Fais toutes les répétitions d’un côté, puis change.',
      ],
    },
    aliases: ['cable abduction', 'hip abduction cable', 'standing cable abduction', 'side leg raise cable', 'abduction poulie', 'abduction cable'],
  },
  {
    id: 'Back_Extension_Machine',
    name: 'Back Extension Machine (seated)',
    fr: 'Extension lombaire à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { lowerBack: 3, glutes: 1, hamstrings: 1 },
    images: ['/ex/Back_Extension_Machine-0.jpg', '/ex/Back_Extension_Machine-1.jpg'],
    video: 'HAS0dQ8O3-U',
    step: 2.5,
    cues: {
      en: ['Move from the hips, smooth and slow', 'Don’t throw your head back', 'Stop just past upright'],
      fr: ['Bouge depuis les hanches, lentement', 'Ne jette pas la tête en arrière', 'Arrête-toi juste après la position droite'],
    },
    steps: {
      en: [
        'Sit with your hips against the seat and your upper back against the pad. Fasten the belt if there is one.',
        'Cross your arms or hold the handles, leaning forward. This is your starting position.',
        'Push back against the pad until your body is upright or slightly behind.',
        'Return forward slowly.',
      ],
      fr: [
        'Assieds-toi, hanches contre le siège et haut du dos contre le coussin. Attache la ceinture s’il y en a une.',
        'Croise les bras ou tiens les poignées, penchée en avant. C’est ta position de départ.',
        'Pousse le coussin vers l’arrière jusqu’à être droite ou légèrement en arrière.',
        'Reviens vers l’avant lentement.',
      ],
    },
    aliases: ['lower back machine', 'seated back extension', 'lumbar extension', 'low back machine', 'lombaires machine', 'extension lombaire', 'extension du dos'],
  },
  {
    id: 'Rotary_Torso_Machine',
    name: 'Rotary Torso Machine',
    fr: 'Rotation du buste à la machine',
    equipment: 'machine',
    level: 'beginner',
    m: { obliques: 3, abs: 1 },
    images: ['/ex/Rotary_Torso_Machine-0.jpg', '/ex/Rotary_Torso_Machine-1.jpg'],
    video: 'pM5kij2bvTw',
    step: 2.5,
    cues: {
      en: ['Hips stay still, only the chest turns', 'Breathe out as you turn', 'Small, controlled range'],
      fr: ['Hanches immobiles, seul le buste tourne', 'Souffle en tournant', 'Petite amplitude, contrôlée'],
    },
    steps: {
      en: [
        'Sit (or kneel, depending on the machine) and lock your legs in place. Set the starting angle to one side.',
        'Hold the pads in front of your chest. This is your starting position.',
        'Turn your upper body toward the other side using your abs, not your arms.',
        'Return slowly. Do all your reps to one side, then change the setting and do the other side.',
      ],
      fr: [
        'Assieds-toi (ou mets-toi à genoux selon la machine) et bloque tes jambes. Règle l’angle de départ d’un côté.',
        'Tiens les coussins devant ta poitrine. C’est ta position de départ.',
        'Tourne le haut du corps vers l’autre côté avec tes abdos, pas avec les bras.',
        'Reviens lentement. Fais toutes les répétitions d’un côté, puis change le réglage et fais l’autre côté.',
      ],
    },
    aliases: ['rotary torso', 'torso rotation', 'oblique machine', 'rotation machine', 'twist machine', 'rotation du buste', 'obliques machine'],
  },
]

/** Same shape as library.json entries. */
export const EXTRA_EXERCISES = EXTRAS.map((e) => ({
  id: e.id,
  n: e.name,
  eq: e.equipment,
  cat: 'strength',
  lvl: e.level,
  m: e.m as MuscleMap,
  img: e.images,
  ins: e.steps.en,
}))

export const EXTRA_CURATED: Record<string, Curated> = Object.fromEntries(
  EXTRAS.map((e) => [e.id, { fr: e.fr, m: e.m, cues: e.cues, step: e.step, bodyweight: e.bodyweight, video: e.video, aliases: e.aliases }]),
)

export const EXTRA_STEPS_FR: Record<string, string[]> = Object.fromEntries(EXTRAS.map((e) => [e.id, e.steps.fr]))

/** Dataset exercises that came without photos: frames from a form video instead. */
export const IMAGE_FIXES: Record<string, string[]> = {
  Kettlebell_Halo: ['/ex/Kettlebell_Halo-0.jpg', '/ex/Kettlebell_Halo-1.jpg'],
  Kettlebell_Halo_With_Overhead_Extension: ['/ex/Kettlebell_Halo_With_Overhead_Extension-0.jpg', '/ex/Kettlebell_Halo_With_Overhead_Extension-1.jpg'],
  Kettlebell_Overhead_Triceps_Extension: ['/ex/Kettlebell_Overhead_Triceps_Extension-0.jpg', '/ex/Kettlebell_Overhead_Triceps_Extension-1.jpg'],
}
