export interface Tip {
  id: string
  icon: 'progress' | 'reps' | 'rest' | 'warmup' | 'deload' | 'recovery' | 'technique' | 'nutrition' | 'split' | 'mind'
  title: { en: string; fr: string }
  body: { en: string[]; fr: string[] } // 2-4 short paragraphs or bullet-like sentences each
  sources?: { label: string; url: string }[]
}

export const TIPS: Tip[] = [
  {
    id: 'double-progression',
    icon: 'progress',
    title: { en: 'Progressive overload, the simple way', fr: 'La surcharge progressive, simplement' },
    body: {
      en: [
        'Muscles grow when you ask a little more of them over time. That can mean more reps, more weight, or cleaner reps at the same weight.',
        'The app uses double progression. You stay at the same weight until every working set reaches the top of the rep range, then you add the smallest step and start again at the bottom of the range.',
        'Example: 3 sets of 8-12 reps at 20 kg. Once you hit 12, 12, 12, move up one step (say to 22.5 kg) and build back up from 8.',
        'Earning reps first makes each jump in weight manageable. It also shows you real progress, even on weeks when the weight stays the same.',
      ],
      fr: [
        'Un muscle grossit quand tu lui en demandes un peu plus au fil du temps. Ça peut être plus de répétitions, plus de charge, ou des répétitions plus propres à la même charge.',
        'L’app utilise la double progression. Tu gardes la même charge jusqu’à ce que toutes tes séries de travail atteignent le haut de la fourchette, puis tu ajoutes le plus petit palier et tu repars du bas de la fourchette.',
        'Exemple : 3 séries de 8 à 12 répétitions à 20 kg. Quand tu fais 12, 12, 12, monte d’un palier (par exemple 22,5 kg) et repars de 8.',
        'Gagner des répétitions d’abord rend chaque hausse de charge plus facile à encaisser. Ça te montre aussi une vraie progression, même les semaines où la charge ne bouge pas.',
      ],
    },
    sources: [
      {
        label: 'ACSM 2009 position stand, progression models in resistance training (Med Sci Sports Exerc)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=American+College+of+Sports+Medicine+position+stand+progression+models+in+resistance+training+for+healthy+adults',
      },
    ],
  },
  {
    id: 'weekly-volume',
    icon: 'split',
    title: { en: 'How many sets per week', fr: 'Combien de séries par semaine' },
    body: {
      en: [
        'For most muscles, about 10 to 20 hard sets per week is a solid target. More sets tend to bring more growth, up to the point where you can no longer recover well.',
        'A set counts as hard when it ends within a few reps of failure. Warm-up sets do not count.',
        'Start near the low end, around 10 sets per muscle, and add a couple of sets when progress stalls and you feel well recovered.',
        'Smaller muscles that already work in big lifts, like biceps in rows or triceps in presses, often need fewer direct sets.',
      ],
      fr: [
        'Pour la plupart des muscles, environ 10 à 20 séries difficiles par semaine, c’est une bonne cible. Plus de séries donne en général plus de muscle, jusqu’au point où tu ne récupères plus bien.',
        'Une série compte comme difficile quand tu la finis à quelques répétitions de l’échec. Les séries d’échauffement ne comptent pas.',
        'Commence vers le bas, autour de 10 séries par muscle, et ajoutes-en deux quand tu stagnes et que tu récupères bien.',
        'Les petits muscles déjà sollicités dans les gros mouvements, comme les biceps au rowing ou les triceps au développé, ont souvent besoin de moins de séries directes.',
      ],
    },
    sources: [
      {
        label: 'Schoenfeld, Ogborn & Krieger 2017, weekly volume and muscle growth meta-analysis (J Sports Sci)',
        url: 'https://doi.org/10.1080/02640414.2016.1210197',
      },
      {
        label: 'Baz-Valle et al. 2022, systematic review of training volumes and hypertrophy (J Hum Kinet)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Baz-Valle+systematic+review+different+resistance+training+volumes+muscle+hypertrophy',
      },
    ],
  },
  {
    id: 'reps-and-effort',
    icon: 'reps',
    title: { en: 'Rep ranges and how close to failure', fr: 'Fourchettes de répétitions et proximité de l’échec' },
    body: {
      en: [
        'Muscle grows across a wide range of reps, roughly 5 to 30, as long as the sets are hard. In practice, 6-12 reps on big lifts and 10-15 on smaller ones work very well.',
        'Effort is what matters most. Aim to finish most sets with 0 to 3 reps in reserve, meaning you could only have done 0-3 more clean reps.',
        'Save true failure for the last set of safer exercises, like machines and curls. On heavy squats or presses, stopping 1-2 reps short keeps you safe and leaves energy for the next set.',
        'Not sure how many reps you had left? Take one set on a machine all the way to failure to calibrate your sense of effort.',
      ],
      fr: [
        'Le muscle se développe sur une large plage de répétitions, environ 5 à 30, tant que les séries sont difficiles. En pratique, 6 à 12 répétitions sur les gros mouvements et 10 à 15 sur les plus petits, ça marche très bien.',
        'Le plus important, c’est l’effort. Vise à finir la plupart de tes séries à 0 à 3 répétitions en réserve, c’est-à-dire que tu n’aurais pu en faire que 0 à 3 de plus, proprement.',
        'Garde l’échec total pour la dernière série d’exercices sans risque, comme les machines ou les curls. Sur un squat ou un développé lourd, t’arrêter 1 ou 2 répétitions avant te protège et te laisse de l’énergie pour la série suivante.',
        'Tu ne sais pas combien il t’en restait ? Pousse une série jusqu’à l’échec sur une machine pour calibrer ton ressenti.',
      ],
    },
    sources: [
      {
        label: 'Schoenfeld, Grgic et al. 2017, low vs high load training and hypertrophy meta-analysis (J Strength Cond Res)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+Grgic+strength+and+hypertrophy+adaptations+between+low+high+load+resistance+training',
      },
      {
        label: 'Refalo et al. 2023, proximity to failure and hypertrophy meta-analysis (Sports Med)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Refalo+influence+of+resistance+training+proximity-to-failure+on+skeletal+muscle+hypertrophy',
      },
    ],
  },
  {
    id: 'rest-times',
    icon: 'rest',
    title: { en: 'Rest long enough between sets', fr: 'Prends assez de repos entre les séries' },
    body: {
      en: [
        'Rest about 60-90 seconds on isolation and machine exercises. On heavy compound lifts like squats, deadlifts, presses and rows, rest 2-3 minutes.',
        'Longer rest lets you do more reps on the next set, and more good reps means more growth. Cutting rest too short mostly makes the next set worse.',
        'The app’s timer defaults to 60 seconds. Extend it for your big lifts, and if you are still out of breath or losing several reps on the next set, rest longer.',
      ],
      fr: [
        'Repose-toi environ 60 à 90 secondes sur les exercices d’isolation et les machines. Sur les gros mouvements polyarticulaires lourds comme le squat, le soulevé de terre, le développé ou le rowing, prends 2 à 3 minutes.',
        'Un repos plus long te permet de faire plus de répétitions à la série suivante, et plus de bonnes répétitions, c’est plus de muscle. Couper le repos trop court rend surtout la série suivante moins bonne.',
        'Le minuteur de l’app est réglé sur 60 secondes par défaut. Allonge-le pour tes gros mouvements, et si tu as encore le souffle court ou que tu perds plusieurs répétitions à la série suivante, repose-toi plus longtemps.',
      ],
    },
    sources: [
      {
        label: 'Schoenfeld et al. 2016, longer rest periods and hypertrophy in trained men (J Strength Cond Res)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+longer+interset+rest+periods+enhance+muscle+strength+and+hypertrophy+in+resistance-trained+men',
      },
      {
        label: 'Grgic et al. 2017, short vs long rest intervals and hypertrophy, systematic review (Eur J Sport Sci)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Grgic+effects+of+short+versus+long+inter-set+rest+intervals+muscle+hypertrophy',
      },
    ],
  },
  {
    id: 'warm-up',
    icon: 'warmup',
    title: { en: 'Warm up in two steps', fr: 'Échauffe-toi en deux temps' },
    body: {
      en: [
        'Start with about 5 minutes of light cardio, like the bike or rower. It raises your body temperature and gets your joints moving.',
        'Then do 2-3 ramp-up sets before your first heavy exercise. For a 60 kg working weight, that could be 10 reps at 30 kg, 5 at 45 kg, then 2-3 at 52.5 kg.',
        'Keep ramp-up sets easy and short. They are practice, not work, and later exercises for the same muscles usually need one light set or none.',
      ],
      fr: [
        'Commence par environ 5 minutes de cardio léger, vélo ou rameur. Ça fait monter ta température et ça mobilise tes articulations.',
        'Ensuite, fais 2 ou 3 séries de montée en charge avant ton premier exercice lourd. Pour une charge de travail de 60 kg, ça peut donner 10 répétitions à 30 kg, 5 à 45 kg, puis 2 ou 3 à 52,5 kg.',
        'Ces séries doivent rester faciles et courtes. C’est de la répétition du geste, pas du travail, et les exercices suivants sur les mêmes muscles demandent en général une série légère, voire aucune.',
      ],
    },
    sources: [
      {
        label: 'Fradkin, Zazryn & Smoliga 2010, warm-up and performance meta-analysis (J Strength Cond Res)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Fradkin+effects+of+warming-up+on+physical+performance+systematic+review+meta-analysis',
      },
    ],
  },
  {
    id: 'frequency',
    icon: 'split',
    title: { en: 'Train each muscle about twice a week', fr: 'Chaque muscle environ deux fois par semaine' },
    body: {
      en: [
        'Training each muscle about twice a week tends to work better than once. Most of the benefit comes from spreading your sets, so each session stays shorter and you do every set with more energy.',
        'Upper/lower or full-body plans make this easy. On 4 days, upper, lower, upper, lower trains every muscle twice.',
        'If you can only get to the gym 2 or 3 times a week, full-body sessions are a great fit.',
      ],
      fr: [
        'Travailler chaque muscle environ deux fois par semaine marche en général mieux qu’une seule fois. Le gain vient surtout de la répartition des séries, donc chaque séance reste plus courte et tu abordes chaque série avec plus d’énergie.',
        'Les programmes haut du corps / bas du corps ou full body rendent ça simple. Sur 4 jours, haut, bas, haut, bas, chaque muscle est travaillé deux fois.',
        'Si tu ne peux venir que 2 ou 3 fois par semaine, le full body est parfait.',
      ],
    },
    sources: [
      {
        label: 'Schoenfeld, Ogborn & Krieger 2016, training frequency and hypertrophy meta-analysis (Sports Med)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+Ogborn+Krieger+effects+of+resistance+training+frequency+on+measures+of+muscle+hypertrophy',
      },
      {
        label: 'Schoenfeld, Grgic & Krieger 2019, how many times per week to train a muscle (J Sports Sci)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=How+many+times+per+week+should+a+muscle+be+trained+to+maximize+muscle+hypertrophy',
      },
    ],
  },
  {
    id: 'exercise-variety',
    icon: 'technique',
    title: { en: 'Cover every angle', fr: 'Travaille tous les angles' },
    body: {
      en: [
        'Many muscles have several parts or jobs, and one exercise rarely trains them all equally. A little variety fills the gaps.',
        'Chest: pair an incline press for the upper chest with a flat or decline press. Shoulders: presses mostly hit the front delts, so add lateral raises for the side delts and reverse flyes or face pulls for the rear delts.',
        'Back: include a vertical pull like the lat pulldown and a horizontal pull like the row. Hamstrings: combine a leg curl with a hip hinge like the Romanian deadlift, since each one loads the muscle differently.',
        'Triceps: keep at least one overhead extension. It loads the long head in a stretched position, and one study found it grew the triceps more than the same amount of pushdowns.',
      ],
      fr: [
        'Beaucoup de muscles ont plusieurs parties ou fonctions, et un seul exercice les travaille rarement toutes de la même façon. Un peu de variété comble les manques.',
        'Pectoraux : associe un développé incliné pour le haut des pecs à un développé couché ou décliné. Épaules : les développés sollicitent surtout le deltoïde antérieur, alors ajoute des élévations latérales pour le moyen et des oiseaux ou des face pulls pour le postérieur.',
        'Dos : fais un tirage vertical, comme le tirage poitrine, et un tirage horizontal, comme le rowing. Ischios : combine un leg curl et une charnière de hanche comme le soulevé de terre roumain, car chacun sollicite le muscle différemment.',
        'Triceps : garde au moins une extension au-dessus de la tête. Elle étire la longue portion sous charge, et une étude a montré qu’elle faisait plus grossir le triceps que le même volume d’extensions à la poulie.',
      ],
    },
    sources: [
      {
        label: 'Maeo et al. 2023, overhead vs neutral arm position for triceps growth (Eur J Sport Sci)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Maeo+triceps+brachii+hypertrophy+overhead+versus+neutral+arm+position',
      },
    ],
  },
  {
    id: 'range-of-motion',
    icon: 'technique',
    title: { en: 'Full range, controlled lowering', fr: 'Amplitude complète, descente contrôlée' },
    body: {
      en: [
        'Use the full range of motion you can control. Full ranges generally build more muscle than short partial reps that skip the stretch.',
        'The stretched part of the movement matters most. Lowering into a deep stretch under load, like the bottom of a Romanian deadlift or an incline curl, is a strong signal for growth.',
        'Lower the weight under control instead of letting it drop, then lift with intent. If you have to bounce, swing or cut the range to finish a rep, the weight is too heavy for now.',
      ],
      fr: [
        'Utilise toute l’amplitude que tu contrôles. Les amplitudes complètes développent en général plus le muscle que les demi-répétitions qui évitent l’étirement.',
        'La partie étirée du mouvement compte le plus. Descendre dans un bon étirement sous charge, comme en bas d’un soulevé de terre roumain ou d’un curl incliné, est un signal fort pour la prise de muscle.',
        'Contrôle la descente au lieu de laisser tomber la charge, puis remonte avec intention. Si tu dois rebondir, balancer ou raccourcir le mouvement pour finir une répétition, la charge est trop lourde pour l’instant.',
      ],
    },
    sources: [
      {
        label: 'Pallarés et al. 2021, range of motion and training adaptations meta-analysis (Scand J Med Sci Sports)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Pallares+effects+of+range+of+motion+on+resistance+training+adaptations+meta-analysis',
      },
      {
        label: 'Maeo et al. 2021, hamstring growth at long vs short muscle lengths (Med Sci Sports Exerc)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Maeo+greater+hamstrings+muscle+hypertrophy+long+versus+short+muscle+lengths',
      },
    ],
  },
  {
    id: 'machine-setup',
    icon: 'technique',
    title: { en: 'Set up machines properly', fr: 'Bien régler les machines' },
    body: {
      en: [
        'Take ten seconds to set the seat and pads before each machine. A good setup makes the movement smoother and puts the load on the right muscle.',
        'Line up the joint that moves with the machine’s pivot point, often marked with a colored dot. That means your knees on leg extensions and leg curls, and your elbows on a preacher curl machine.',
        'Set the seat height so the handles line up correctly, for example around mid-chest on a chest press. Note your settings so you can repeat them next time.',
        'Machines build muscle about as well as free weights. They are stable, easy to push close to failure, and safe to use without a spotter.',
      ],
      fr: [
        'Prends dix secondes pour régler le siège et les appuis avant chaque machine. Un bon réglage rend le mouvement plus fluide et met la charge sur le bon muscle.',
        'Aligne l’articulation qui bouge avec l’axe de rotation de la machine, souvent signalé par un point de couleur. Ce sont les genoux sur le leg extension et le leg curl, et les coudes sur le pupitre à biceps.',
        'Règle la hauteur du siège pour que les poignées arrivent au bon niveau, par exemple vers le milieu de la poitrine sur la presse pectorale. Note tes réglages pour les retrouver la prochaine fois.',
        'Les machines font prendre du muscle à peu près aussi bien que les poids libres. Elles sont stables, faciles à pousser près de l’échec, et sûres même sans personne pour t’assister.',
      ],
    },
    sources: [
      {
        label: 'Haugen et al. 2023, free weights vs machines meta-analysis (BMC Sports Sci Med Rehabil)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Haugen+free-weight+machine-based+strength+training+hypertrophy+systematic+review+meta-analysis',
      },
    ],
  },
  {
    id: 'deloads',
    icon: 'deload',
    title: { en: 'Plan easier weeks', fr: 'Prévois des semaines de décharge' },
    body: {
      en: [
        'A deload is a planned easier week. Cut your sets roughly in half and keep the weights moderate, stopping well short of failure.',
        'Many lifters deload every 4-8 weeks, or simply when joints ache, sleep gets worse and everything feels heavy for a week or two in a row.',
        'A week like this will not cost you muscle, and most people come back feeling fresher.',
      ],
      fr: [
        'Une décharge, c’est une semaine plus légère prévue à l’avance. Réduis tes séries environ de moitié et garde des charges modérées, loin de l’échec.',
        'Beaucoup de pratiquants en font une toutes les 4 à 8 semaines, ou simplement quand les articulations tirent, que le sommeil se dégrade et que tout paraît lourd une ou deux semaines de suite.',
        'Une semaine comme ça ne te fait pas perdre de muscle, et on en revient souvent en meilleure forme.',
      ],
    },
    sources: [
      {
        label: 'Bell et al. 2023, deloading in strength and physique sports, Delphi consensus (Sports Med Open)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Bell+integrating+deloading+into+strength+and+physique+sports+training+programmes+Delphi+consensus',
      },
      {
        label: 'Coleman et al. 2024, effects of a one-week deload during resistance training (PeerJ)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Coleman+gaining+more+from+doing+less+one-week+deload+period+resistance+training',
      },
    ],
  },
  {
    id: 'sleep',
    icon: 'recovery',
    title: { en: 'Sleep is part of training', fr: 'Le sommeil fait partie de l’entraînement' },
    body: {
      en: [
        'Your muscles adapt between sessions, not during them. Much of that repair happens while you sleep.',
        'Aim for at least 7 hours a night, the amount recommended for adults. Short sleep can lower your performance and slow your recovery.',
        'Keep a fairly regular schedule. After a bad night, a lighter session beats skipping, and one night will not ruin anything.',
      ],
      fr: [
        'Tes muscles progressent entre les séances, pas pendant. Une bonne partie de la réparation se fait pendant que tu dors.',
        'Vise au moins 7 heures par nuit, la durée recommandée pour les adultes. Le manque de sommeil peut faire baisser tes performances et ralentir ta récupération.',
        'Garde des horaires assez réguliers. Après une mauvaise nuit, une séance plus légère vaut mieux que pas de séance du tout, et une nuit ne gâche rien.',
      ],
    },
    sources: [
      {
        label: 'Watson et al. 2015, AASM and SRS consensus on sleep for adults (Sleep)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Recommended+amount+of+sleep+for+a+healthy+adult+joint+consensus+statement+American+Academy+of+Sleep+Medicine',
      },
      {
        label: 'Lamon et al. 2021, sleep deprivation and muscle protein synthesis (Physiol Rep)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Lamon+effect+of+acute+sleep+deprivation+on+skeletal+muscle+protein+synthesis',
      },
    ],
  },
  {
    id: 'protein',
    icon: 'nutrition',
    title: { en: 'Eat enough protein', fr: 'Mange assez de protéines' },
    body: {
      en: [
        'A commonly cited target is about 1.6 g of protein per kg of body weight per day. At 70 kg, that is roughly 110 g.',
        'Spread it over 3-4 meals of about 20-40 g each, from foods like Greek yogurt or skyr, eggs, fish, chicken, lentils or tofu.',
        'Protein powder is just convenient food, not a must. Your daily total matters more than perfect timing.',
      ],
      fr: [
        'Une cible souvent citée : environ 1,6 g de protéines par kg de poids de corps et par jour. À 70 kg, ça fait à peu près 110 g.',
        'Répartis-les sur 3 ou 4 repas d’environ 20 à 40 g chacun, avec par exemple du fromage blanc, du skyr, des œufs, du poisson, du poulet, des lentilles ou du tofu.',
        'La whey, c’est juste un aliment pratique, pas une obligation. Le total sur la journée compte plus que le timing parfait.',
      ],
    },
    sources: [
      {
        label: 'Morton et al. 2018, protein supplementation and resistance training meta-analysis (Br J Sports Med)',
        url: 'https://doi.org/10.1136/bjsports-2017-097608',
      },
      {
        label: 'Jäger et al. 2017, ISSN position stand on protein and exercise (J Int Soc Sports Nutr)',
        url: 'https://doi.org/10.1186/s12970-017-0177-8',
      },
    ],
  },
  {
    id: 'consistency',
    icon: 'mind',
    title: { en: 'Consistency beats perfection', fr: 'La régularité avant la perfection' },
    body: {
      en: [
        'The best program is the one you actually follow for months. Showing up week after week matters more than any single perfect session.',
        'On a busy week, a short session with just your main lifts still counts. Missing a few days, or even a full week, will not wipe out your progress.',
        'Judge yourself over months, not days. Small gains in your log add up to changes you can see.',
      ],
      fr: [
        'Le meilleur programme, c’est celui que tu suis vraiment pendant des mois. Venir semaine après semaine compte plus qu’une séance parfaite.',
        'Pendant une semaine chargée, une séance courte avec juste tes exercices principaux compte quand même. Rater quelques jours, ou même une semaine entière, n’efface pas tes progrès.',
        'Juge-toi sur des mois, pas sur des jours. Les petits gains notés dans l’app finissent par faire des changements visibles.',
      ],
    },
    sources: [
      {
        label: 'Ogasawara et al. 2013, continuous vs periodic training over 6 months (Eur J Appl Physiol)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Ogasawara+comparison+of+muscle+hypertrophy+following+6-month+of+continuous+and+periodic+strength+training',
      },
    ],
  },
  {
    id: 'plateaus',
    icon: 'progress',
    title: { en: 'Track it, then adjust', fr: 'Note tout, puis ajuste' },
    body: {
      en: [
        'Log every set so you know exactly what to beat next time. Your history shows where you really stand.',
        'Not every session will be a record, and an off day is normal. A useful rule of thumb: if an exercise has gained neither reps nor weight for 3 sessions in a row, it is time to change something.',
        'First check the basics: sleep, food, stress and rest between sets. If those look fine, change one thing at a time, like adding a set, using a smaller weight step or swapping to a similar exercise.',
        'Give each change a few weeks before you judge it.',
      ],
      fr: [
        'Note chaque série pour savoir exactement quoi battre la prochaine fois. Ton historique te montre où tu en es vraiment.',
        'Toutes les séances ne seront pas des records, et un jour sans, c’est normal. Petite règle pratique : si un exercice ne gagne ni répétition ni charge sur 3 séances de suite, il est temps de changer quelque chose.',
        'Vérifie d’abord les bases : sommeil, alimentation, stress et repos entre les séries. Si tout va bien, change une seule chose à la fois, par exemple ajouter une série, prendre un palier plus petit ou passer à un exercice proche.',
        'Laisse quelques semaines à chaque changement avant de juger.',
      ],
    },
  },
]
