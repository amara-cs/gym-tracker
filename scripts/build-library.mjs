// Builds src/data/library.json from the open free-exercise-db dataset (Unlicense).
// Usage: node scripts/build-library.mjs [path-to-exercises.json]
// Without a path it downloads the dataset from GitHub.
import { readFile, writeFile } from 'node:fs/promises';

const SOURCE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';

async function load() {
  const path = process.argv[2];
  if (path) return JSON.parse(await readFile(path, 'utf8'));
  const res = await fetch(SOURCE);
  if (!res.ok) throw new Error(`Download failed: ${res.status}`);
  return res.json();
}

const has = (name, ...words) => words.some((w) => name.includes(w));

// Maps one of the dataset's broad muscle groups to our fine-grained muscle keys,
// using the exercise name to pick the right part (e.g. which delt head).
export function fineMuscles(group, rawName, force) {
  const name = rawName.toLowerCase();
  switch (group) {
    case 'abdominals':
      return has(name, 'oblique', 'twist', 'russian', 'side bend', 'woodchop', 'wood chop', 'windmill') ? ['obliques', 'abs'] : ['abs'];
    case 'abductors':
      return ['glutesMed'];
    case 'adductors':
      return ['adductors'];
    case 'biceps':
      return has(name, 'hammer', 'reverse') ? ['brachialis', 'biceps'] : ['biceps'];
    case 'calves':
      return ['calves'];
    case 'chest':
      if (has(name, 'incline')) return ['pecUpper'];
      if (has(name, 'decline', 'dip')) return ['pecLower'];
      return ['pecUpper', 'pecLower'];
    case 'forearms':
      return has(name, 'reverse', 'extension', 'extensor') ? ['forearmExt'] : ['forearmFlex'];
    case 'glutes':
      return ['glutes'];
    case 'hamstrings':
      return ['hamstrings'];
    case 'lats':
      return ['lats', 'teresMajor'];
    case 'lower back':
      return ['lowerBack'];
    case 'middle back':
      return ['rhomboids', 'trapsMid'];
    case 'neck':
      return ['trapsUpper'];
    case 'quadriceps':
      return ['quads'];
    case 'shoulders':
      if (has(name, 'rear', 'reverse fly', 'reverse flye', 'face pull', 'bent over low-pulley', 'bent-over lateral')) return ['deltRear'];
      if (has(name, 'lateral', 'side raise', 'upright')) return ['deltSide'];
      if (has(name, 'front raise', 'front plate', 'front dumbbell raise', 'front cable raise')) return ['deltFront'];
      if (has(name, 'press', 'push', 'arnold', 'military', 'jerk', 'handstand')) return ['deltFront', 'deltSide'];
      if (force === 'pull') return ['deltRear'];
      return ['deltFront', 'deltSide'];
    case 'traps':
      return has(name, 'row', 'face pull', 'retraction') ? ['trapsMid', 'trapsUpper'] : ['trapsUpper'];
    case 'triceps':
      return ['triceps'];
    default:
      return [];
  }
}

function mapExercise(e) {
  const muscles = {};
  for (const g of e.secondaryMuscles ?? []) for (const k of fineMuscles(g, e.name, e.force)) muscles[k] = Math.max(muscles[k] ?? 0, 1);
  for (const g of e.primaryMuscles ?? []) for (const k of fineMuscles(g, e.name, e.force)) muscles[k] = 3;
  return {
    id: e.id,
    n: e.name,
    eq: e.equipment ?? 'other',
    cat: e.category,
    lvl: e.level,
    m: muscles,
    img: e.images ?? [],
    ins: e.instructions ?? [],
  };
}

const data = await load();
const out = data.map(mapExercise).sort((a, b) => a.n.localeCompare(b.n));
await writeFile(new URL('../src/data/library.json', import.meta.url), JSON.stringify(out));
console.log(`Wrote ${out.length} exercises`);
