/**
 * Builds src/data/food-library.json: every food the app knows besides the hand-picked ones in foods-source.txt.
 * Sources: the whole Ciqual 2025 table (Anses, Etalab 2.0, https://ciqual.anses.fr, doi:10.57745/RDMHWY) and
 * selected USDA FNDDS 2019-2020 foods for what a French table lacks (public domain, https://fdc.nal.usda.gov).
 *
 * node scripts/build-food-library.mjs ciqual.json ciqual_2025_complete.json portions.json fndds.json [--report]
 * Hand-written parts: foods-usda.txt (USDA foods, French names), foods-ciqual.txt (everyday words and brands for Ciqual codes).
 */
import { readFileSync, writeFileSync } from 'node:fs'

const [ciqualPath, englishPath, portionsPath, fnddsPath] = process.argv.slice(2)
const report = process.argv.includes('--report')
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const lines = (name) => readFileSync(new URL(name, import.meta.url), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))

const table = read(ciqualPath)
const english = new Map(read(englishPath).map((f) => [String(f.alim_code), f.alim_nom_eng]))
const portions = read(portionsPath).portions
const col = (k) => table.nutriments.indexOf(k)
const num = (v) => (v === null || v === undefined ? null : typeof v === 'number' ? v : 0)
const round = (n) => Number(n.toPrecision(3))
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : null }
// Order must match NUTRIENTS in src/lib/meals.ts; the last one is EPA + DHA in mg
const COLS = ['prot', 'gluc', 'fibres', 'lip', 'fer', 'calcium', 'magnesium', 'vitc']

const curated = lines('./foods-source.txt').filter((l) => !l.startsWith('@')).map((l) => l.split('|'))
const curatedKeys = new Set(curated.map((c) => c[0]))
const curatedCodes = new Set(curated.map((c) => c[1]))

// code | portion g or blank | g per piece or blank | everyday words | English / French name. "code | -" leaves the food out.
const extra = new Map()
for (const l of lines('./foods-ciqual.txt')) {
  const [code, p, u, names, shown] = l.split('|').map((s) => s.trim())
  if (extra.has(code)) throw new Error(`foods-ciqual.txt: ${code} twice`)
  if (curatedCodes.has(code)) throw new Error(`foods-ciqual.txt: ${code} is already in foods-source.txt`)
  extra.set(code, p === '-' ? null : { p: Number(p) || 0, u: Number(u) || 0, a: (names ?? '').split(',').map((s) => s.trim()).filter(Boolean), names: shown?.split(' / ') })
}

// ---- Groups ----
const GROUPS = {
  '0000': 'sweet', '0101': 'dish', '0102': 'dish', '0104': 'dish', '0105': 'dish', '0106': 'dish', '0103': 'dish',
  '0202': 'starch', '0205': 'fat', '0303': 'snack', '0304': 'starch', '0305': 'starch',
  '0401': 'protein', '0402': 'protein', '0403': 'protein', '0404': 'protein', '0410': 'protein', '0405': 'fish', '0406': 'fish', '0407': 'fish', '0408': 'fish', '0409': 'fish',
  '0501': 'dairy', '0502': 'dairy', '0503': 'dairy', '0504': 'dairy', '0601': 'drink', '0602': 'drink', '0603': 'drink',
  '0701': 'sweet', '0702': 'sweet', '0703': 'sweet', '0704': 'sweet', '0705': 'sweet', '0706': 'sweet', '0707': 'starch', '0708': 'snack', '0709': 'sweet',
  '0801': 'sweet', '0802': 'sweet', '0803': 'sweet', '0901': 'fat', '0902': 'fat', '0903': 'fat', '0904': 'fat', '0905': 'fat',
  '1001': 'sauce', '1002': 'sauce', '1003': 'sauce', '1004': 'sauce', '1005': 'sauce', '1006': 'sauce', '1007': 'veg', '1008': 'protein', '1009': 'protein', '1010': 'sauce',
  '0201': 'veg', '0203': 'legume', '0204': 'fruit', '0301': 'starch', '0302': 'starch',
}
const SUB_GROUPS = { '050203': 'sweet', '050204': 'sweet', '050205': 'sweet', '100103': 'sweet', '010309': 'protein' }
const FISHY = /^(0405|0406|0407|0408|0409|0904|010304|010305)/

function groupOf(sub, fr) {
  if (sub.startsWith('0204') && /^(Jus|Nectar)/.test(fr)) return 'drink'
  if (/^Olives?\b/.test(fr) || /^(Lait de coco)/.test(fr)) return 'fat'
  if (/^(Marron|Châtaigne|Purée de marrons)/.test(fr)) return 'starch'
  if (/^Chips/.test(fr)) return 'snack'
  if (/^Galette de (riz|maïs|céréale)/.test(fr)) return 'starch'
  return SUB_GROUPS[sub] ?? GROUPS[sub.slice(0, 4)]
}

// ---- Which hand-picked food it is closest to, for cheaper swaps and "already eaten" ----
const LIKE = [
  [/^(Saumon|Truite|Omble)/, 'salmon'], [/^(Sardine|Pilchard|Sprat)/, 'sardines'], [/^(Maquereau|Hareng|Chinchard)/, 'mackerel'], [/^Thon/, 'tuna-can'],
  [/^(Crevette|Langoustine|Homard|Langouste|Crabe|Écrevisse|Ecrevisse|Gambas|Araignée)/, 'shrimp'], [/^Moule/, 'mussels'], [/^(Calmar|Poulpe|Seiche)/, 'squid'],
  [/^Boeuf/, 'beef-steak'], [/^Veau/, 'veal'], [/^(Agneau|Mouton)/, 'lamb'], [/^(Canard|Oie|Confit de canard)/, 'duck'], [/^Porc/, 'pork'],
  [/^Poulet, cuisse|^Poulet.*cuisse/, 'chicken-thigh'], [/^Poulet/, 'chicken-breast'], [/^Dinde/, 'turkey'], [/^Jambon (sec|cru|de Bayonne)/, 'dried-ham'], [/^Saucisson sec/, 'saucisson'],
  [/^Lentille/, 'lentils'], [/^Pois chiche/, 'chickpeas'], [/^Haricot rouge/, 'red-beans'], [/^(Haricot blanc|Haricot flageolet|Haricot coco)/, 'white-beans'], [/^Pois cassé/, 'split-peas'],
  [/^Quinoa/, 'quinoa'], [/^Riz (complet|semi|rouge|sauvage)/, 'brown-rice'], [/^Riz (blanc|thaï|basmati|étuvé)|^Riz,/, 'rice'], [/^Pâtes/, 'pasta'], [/^Pomme de terre/, 'potato'], [/^Patate douce/, 'sweet-potato'],
  [/^(Muesli)/, 'muesli'], [/^(Céréales pour|Pétales|Boules de maïs|Riz soufflé|Grains de blé)/, 'cereal'], [/^Barre céréalière/, 'cereal-bar'], [/^Flocons d'avoine/, 'oats'],
  [/^Amande/, 'almonds'], [/^Noix de cajou/, 'cashews'], [/^(Noix de pécan|Noix de macadamia|Noix du Brésil|Noix,)/, 'walnuts'], [/^Noisette/, 'hazelnuts'], [/^Pistache/, 'pistachios'], [/^Cacahuète/, 'peanuts'],
  [/^Fraise/, 'strawberries'], [/^Framboise/, 'raspberries'], [/^Myrtille/, 'blueberries'], [/^(Mûre|Cassis|Groseille)/, 'berries'], [/^Mang(ue|o)/, 'mango'], [/^Ananas/, 'pineapple'],
  [/^(Beaufort|Comté|Abondance|Gruyère|Cantal|Salers|Ossau|Morbier|Saint-Nectaire|Tomme|Tome|Reblochon|Pecorino|Grana)/, 'comte'], [/^(Roquefort|Gorgonzola|Fourme|Fromage bleu|Bleu)/, 'goat-cheese'], [/^(Fromage de chèvre|Crottin|Chabichou|Sainte-Maure|Selles|Valençay|Picodon|Pélardon|Rocamadour|Pouligny)/, 'goat-cheese'],
  [/^(Burrata|Mozzarella)/, 'mozzarella'], [/feta/, 'feta'], [/^Raclette/, 'raclette'],
  [/^Yaourt à la grecque/, 'greek-yogurt'], [/^Spécialité laitière riche en protéines/, 'skyr'], [/^Boisson à l'(amande|avoine)|^Boisson au riz/, 'almond-milk'], [/^Boisson au soja/, 'soy-milk'],
  [/^(Asperge)/, 'asparagus'], [/^Artichaut/, 'artichoke'], [/^Chou de Bruxelles/, 'brussels-sprouts'], [/^Poivron/, 'bell-pepper'],
  [/^(Jus d'orange)/, 'orange-juice'],
]
const LIKE_DISH = [
  [/^(Sandwich|Pan bagnat|Focaccia|Croissant au jambon)/, 'sandwich'], [/^Wrap/, 'wrap'], [/^Pizza/, 'pizza'], [/^(Hamburger|Double cheeseburger|Burger)/, 'burger'], [/^Couscous/, 'couscous-meat'],
  [/^Lasagnes/, 'lasagna'], [/^Risotto/, 'risotto'], [/^Omelette/, 'omelette'], [/^(Quiche|Tarte|Tourte)/, 'quiche'], [/^(Pâtes fraîches farcies|Ravioli)/, 'ravioli'], [/^Nouilles/, 'asian-noodles'], [/^Tajine/, 'tagine'],
  [/^Crêpe ou galette/, 'croque'], [/^Sushi/, 'sushi'],
]
/** USDA dishes, by English name */
const LIKE_USDA = [
  [/burrito|taco|quesadilla|nachos|empanada|enchilada/i, 'burrito'], [/fajita/i, 'fajita'], [/fried rice|biryani|paella|bibimbap/i, 'fried-rice'], [/noodles|pad thai|pho/i, 'asian-noodles'], [/curry/i, 'curry'],
  [/burger|big mac|whopper|quarter/i, 'burger'], [/wrap/i, 'wrap'], [/sandwich|bagel$|muffin$|gyros/i, 'sandwich'], [/maki|california/i, 'sushi'], [/^(almond|cashew) butter|^macadamia|^pecans|^mixed nuts/i, 'almonds'],
]
const likeOf = (fr, sub) => {
  for (const [re, k] of LIKE_DISH) if (sub.startsWith('01') && re.test(fr)) return k
  if (/^(0401|0402|0405|0406|0407|0408|0409|02|03|05|06)/.test(sub)) {
    for (const [re, k] of LIKE) if (re.test(fr)) return k
    if (/^040[56]/.test(sub)) return 'white-fish'
  }
  return ''
}

// ---- Readable names ----
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
function tidy(s) {
  return cap(s.replace(/\s+/g, ' ').replace(/\s+([,)])/g, '$1').replace(/\(\s+/g, '(').replace(/(,\s*)+$/g, '').replace(/,(\s*,)+/g, ',').replace(/'/g, '’').trim())
}
function frenchName(s) {
  s = s
    .replace(/\s*\((aliment moyen|spécialité fromagère fondue|viennoiserie)\)/g, '')
    .replace(/\s*\((ne convient pas|équivalent|teneur en fruits|en taux)[^)]*\)/g, '').replace(/\s*\(par ex\.? ?:[^)]*\)/g, '').replace(/ingrédient\)$/, '')
    .replace(/,? sans précision( (sur|de) [^,(]*)?/g, '')
    .replace(/,? préemballée?s?(?![a-zà-ÿ])/g, '').replace(/, (embouteill?ée?|rayon frais|frais ou appertisé|tranches|tout type|conditionnement sans précision)(?![a-zà-ÿ])/g, '')
    .replace(/,? ?(non enrichie?s?|enrichie?s?) en (vitamines?|minéraux)[^,(]*/g, '')
    .replace(/, prélevée?s? à (la|l') ?(Martinique|Réunion)/g, ' (Martinique)').replace(/\(Martinique\)(.*Réunion)/, '(Réunion)$1')
    .replace(/rôtie?s?\/cuite?s? au four/g, 'au four').replace(/bouillie?s?\/cuite?s? à l'eau/g, 'à l’eau').replace(/sauté(e?s?)\/poêlée?s?(\/rissolée?s?)?/g, 'poêlé$1').replace(/grillé(e?s?)\/poêlée?s?/g, 'grillé$1')
    .replace(/,? ?à réchauffer(?! )/g, '').replace(/, déshydratée?s? reconstituée?s?/g, ' (en sachet)').replace(/appertisé(e?s?)(, égouttée?s?)?/g, 'en conserve').replace(/, semi-conserve(, égouttée?s?)?/g, '')
    .replace(/(cuite?s?|à l’eau|à l'eau), sans sel ajouté/g, '$1').replace(/, (faite? maison|artisanale?|fabrication artisanale|vente à emporter|rayon ambiant|rayon température ambiante|de restauration rapide)(?![a-zà-ÿ])/g, '').replace(/, non allégée? en matière grasse/g, '').replace(/, tablette$/g, '')
    .replace(/\s*\((extra ou classique|allégé ou non)\)/g, '').replace(/\s*\(sans précision[^)]*\)/g, '').replace(/, préle?vée?s? à[^,]*/g, '').replace(/ \(feuilles vertes ressemblant à des blettes\)/g, '')
    .replace(/, chair( et peau)?( sans peau)?(, sans (peau|noyau|pépins?))*/g, '').replace(/, sans (noyau|pépins)/g, '')
    .replace(/Eau minérale ([A-ZÀ-Ý][^,]*),.*/, 'Eau $1').replace(/ec?oe/g, (m) => m)
    .replace(/oeu/g, 'œu').replace(/Oeu/g, 'Œu').replace(/coeur/g, 'cœur').replace(/Coeur/g, 'Cœur').replace(/ et \/ ou | et\/ou /g, ' ou ')
  return tidy(s)
}
function englishName(s) {
  s = s
    .replace(/-> ?ARCHIVE/g, '').replace(/\s*\(average\)/g, '').replace(/,? prepacked\b/g, '').replace(/, (refrigerated|bottled)\b/g, '')
    .replace(/, from cow'?s milk/g, '').replace(/,? ?(not fortified|fortified) with (vitamins?|chemical)[^,(]*/g, '').replace(/, not fortified\b/g, '')
    .replace(/, sampled in the island of La (Martinique|Réunion)/g, ' ($1)').replace(/\s*\(not vegan\)/g, '')
    .replace(/, to be reheated/g, '').replace(/,? dehydrated and reconstituted/g, ' (from packet)').replace(/, (homemade|from bakery|takeaway)\b/g, '').replace(/canned, drained/g, 'canned').replace(/, semi-preserved(, drained)?/g, '').replace(/, (cooked|boiled), without added salt/g, ', $1').replace(/ or cultivated mushroom/g, '')
    .replace(/, flesh( and skin)?( without skin)?(, (pitted|without skin|seedless))*/g, '').replace(/, pitted/g, '')
    .replace(/roasted\/baked/g, 'baked').replace(/boiled\/cooked in water/g, 'boiled').replace(/sautéed\/pan-fried/g, 'pan-fried').replace(/grilled\/pan-fried/g, 'grilled')
    .replace(/^Mineral (still |sparkling )?water \(([^)]*)\).*/, '$2 water')
    .replace(/flavoured/g, 'flavored').replace(/Flavoured/g, 'Flavored').replace(/avoury/g, 'avory').replace(/ourgette/g, (m) => m).replace(/fibre/g, 'fiber').replace(/cabbageor/g, 'cabbage or').replace(/syrupwith/g, 'syrup, with').replace(/fa minimumt/g, 'fat minimum').replace(/leavesaves/g, 'leaves').replace(/seasonned/g, 'seasoned').replace(/moringaleaves/g, 'moringa leaves').replace(/hazelut/g, 'hazelnut').replace(/buffala/g, 'buffalo').replace(/tradtion/g, 'tradition').replace(/broad bean/gi, 'Fava bean')
  return tidy(s)
}

// ---- Ciqual ----
/** Better default when only the head word is typed: average food, cooked if it is eaten cooked, few qualifiers, values known. */
function rankOf(fr, group, sub, holes) {
  let r = 0
  if (/aliment moyen/.test(fr)) r += 3
  const raw = /\bcrue?s?\b/.test(fr)
  const cooked = /cuite?s?\b|grillée?s?|rôtie?s?|vapeur|braisée?s?|bouillie?s?|poêlée?s?/.test(fr)
  if (['protein', 'fish', 'legume', 'starch'].includes(group)) r += raw ? -2 : cooked ? 1 : 0
  if (group === 'veg') r += cooked ? 0.5 : 0
  if (group === 'fruit') r += raw ? 1 : 0
  if (/appertisé|surgelé/.test(fr)) r -= 1
  if (/déshydraté|en poudre|lyophilisé|à reconstituer|reconstitué|concentré|séché|\bsèches?\b/.test(fr)) r -= 2
  if (/allégé|édulcorant|sans sucres ajoutés|sans matière grasse|sans sel|réduit|sans gluten|enrichi|Martinique|Réunion|0% ?MG|pour bébé/.test(fr)) r -= 1
  if (/non allégé|non enrichi/.test(fr)) r += 0.5
  if (/salé|aromatisé/.test(fr)) r -= 0.4
  r -= 0.2 * fr.split(/[ ,]+/).length / 3
  r -= 0.3 * holes
  return Number(r.toFixed(2))
}

const raw = []
for (const a of table.aliments) {
  const code = String(a[0])
  const sub = a[4] && a[4] !== '000000' ? a[4] : a[3]
  const v = a[6]
  const n = COLS.map((c) => num(v[col(c)]))
  const epa = num(v[col('epa')]); const dha = num(v[col('dha')])
  n.push(epa === null && dha === null ? null : ((epa ?? 0) + (dha ?? 0)) * 1000)
  raw.push({ code, sub, fr: a[1], en: english.get(code) ?? a[1], n, head: a[1].split(/[ ,(]/)[0] })
}
/** A value Ciqual leaves blank: the median of foods starting with the same word in the same sub-group, else of the sub-group. */
let filled = 0
let cells = 0
function complete(f) {
  return f.n.map((x, i) => {
    cells++
    if (x !== null) return x
    // Only fish and seafood hold EPA and DHA worth counting
    if (i === 8 && !FISHY.test(f.sub)) return 0
    filled++
    const pool = raw.filter((o) => o.sub === f.sub && o.n[i] !== null)
    const same = pool.filter((o) => o.head === f.head)
    return median((same.length >= 2 ? same : pool).map((o) => o.n[i])) ?? 0
  })
}

// Portions Ciqual has no survey data for fall back to these, per sub-group or name
const PORTION = [
  [/^Pizza/, 300], [/^(Sandwich|Wrap|Pan bagnat|Burger|Double)/, 200], [/^(Quiche|Tarte|Tourte|Pissaladière|Flammenkueche|Pastilla|Tielle|Ficelle)/, 150], [/^Crêpe ou galette/, 150],
  [/^(Soupe|Bouillon)/, 250], [/^Salade/, 200], [/^(Feuilleté|Friand|Croissant au|Brick|Bouchée à la reine|Cake salé)/, 100], [/^(Nem|Samossa|Samoussa)/, 80],
  [/^Lasagnes|^Gratin|^Couscous|^Tajine|^Paëlla|^Pâtes|^Ravioli|^Nouilles|^Risotto|^Riz/, 250], [/^Farine|^Fécule|^Amidon/, 30], [/^Pâte (brisée|feuilletée|sablée|à pizza|phyllo)/, 60],
  [/^(Biscuit|Goûter|Gaufrette|Cookie|Sablé|Florentin|Spéculoos|Macaron|Meringue|Crêpe dentelle)/, 30], [/^(Boisson|Jus|Nectar|Smoothie)/, 200], [/^Yaourt|^Lait fermenté/, 125],
  [/^(Tartine|Galette de)/, 20], [/^(Chocolat|Barre|Bouchée)/, 30], [/^Sauce/, 30],
]
const byCode = new Map(raw.map((f) => [f.code, f]))
const surveyed = {}
for (const f of raw) { const [g, flag] = portions[f.code] ?? []; if (flag !== 'g' && g) (surveyed[f.sub] ??= []).push(g) }
/** The survey counts shellfish without a shell and splashes of juice as a few grams. As a food of its own that's a portion. */
const TOO_SMALL = [
  [/^(Crevette|Écrevisse|Ecrevisse|Araignée|Bigorneau|Clam|Coque|Grenouille)/, 80], [/^Jus de tomate/, 200], [/^Groseille/, 100], [/^Champignon/, 80], [/^(Petits pois|Printanière)/, 100],
  [/^Légumes pour/, 150], [/^(Cervelas|Rôti de volaille|Haché de volaille|Boudin blanc|Poitrine de porc|Oreille)/, 100], [/^(Gin|Eau de vie|Marsala|Saké)/, 40],
]
function portionOf(f, group) {
  const least = TOO_SMALL.find(([re]) => re.test(f.fr))?.[1]
  const p = usualPortion(f, group)
  if (least && (p < least || least === 40)) return least
  // Grains and beans the table only has dry: a portion weighed before cooking
  if ((group === 'starch' || group === 'legume') && /, (crue?s?|sèche?s?|secs?)(,|$)/.test(f.fr) && !/^(Pâte|Pomme de terre|Patate|Châtaigne|Manioc|Igname|Taro|Banane|Farine|Pain)/.test(f.fr)) return Math.min(p, 60)
  // The survey also counts vegetables that are part of a dish; on their own they're about 100 g
  if (group === 'veg' && p >= 40 && p < 100 && /cuite?s?|à l'eau|vapeur|poêlée?s?/.test(f.fr) && !/Oignon|Échalote|Ail|Piment|séch/.test(f.fr)) return 100
  return p
}
function usualPortion(f, group) {
  const [g, flag] = portions[f.code] ?? [100, 'g']
  // Portions of raw fish and meat in the survey are of the eaten part, so they work for both
  if (flag !== 'g' && g >= 1) return Math.min(g, 400)
  if (g !== 75 && g >= 1) return Math.min(g, 400)
  const own = PORTION.find(([re]) => re.test(f.fr))?.[1]
  return own ?? median(surveyed[f.sub] ?? []) ?? ({ fish: 120, protein: 100, veg: 120, fruit: 120, legume: 120, dish: 250, sauce: 20 }[group] ?? 60)
}

/** Other words for the same food: "Églefin ou haddock", and the cut on its own for meat ("entrecôte"). */
const out = []
let skipped = 0
for (const f of raw) {
  const x = extra.get(f.code)
  const drop = x === null || curatedCodes.has(f.code) || f.sub.startsWith('11') || /bébé|infantile|^Lait 1er|^Lait 2e|supplément|^Alcool pur|^Dessert \(|ingrédient\)$|^Sang\b/.test(f.fr)
  if (drop) { skipped++; continue }
  const group = groupOf(f.sub, f.fr)
  if (!group) throw new Error(`No group for ${f.code} ${f.sub} ${f.fr}`)
  const holes = f.n.slice(0, 4).filter((v) => v === null).length
  // Fruit is raw unless it says otherwise
  const fresh = (name) => (group === 'fruit' ? name.replace(/, (crue?s?|raw)(?=$|,)/, '') : name)
  out.push({
    k: `c${f.code}`, en: x?.names?.[0] ?? fresh(englishName(f.en)), fr: x?.names?.[1] ?? fresh(frenchName(f.fr)), own: Boolean(x), c: group, p: Math.round(x?.p || portionOf(f, group)), u: x?.u ?? 0, l: likeOf(f.fr, f.sub),
    a: x?.a ?? [], n: complete(f).map((v, i) => (i === 8 ? Math.round(v) : round(v))), r: rankOf(f.fr, group, f.sub, holes),
  })
}
for (const code of extra.keys()) if (!byCode.has(code)) throw new Error(`foods-ciqual.txt: unknown code ${code}`)

// Same name after tidying: keep the best one
const best = new Map()
for (const f of out) {
  const id = f.fr.toLowerCase()
  const o = best.get(id)
  if (!o) best.set(id, f)
  else { // One listed in foods-ciqual.txt has a checked portion, so it goes first
    const [win, lose] = (f.own === o.own ? f.r > o.r : f.own) ? [f, o] : [o, f]; win.a = [...new Set([...win.a, ...lose.a])]; best.set(id, win) }
}
const ciqualFoods = [...best.values()]

// ---- USDA ----
const COOKED = ['Protein', 'Carbohydrate, by difference', 'Fiber, total dietary', 'Total lipid (fat)', 'Iron, Fe', 'Calcium, Ca', 'Magnesium, Mg', 'Vitamin C, total ascorbic acid', 'PUFA 20:5 n-3 (EPA)', 'PUFA 22:6 n-3 (DHA)']
const survey = new Map(read(fnddsPath).SurveyFoods.map((f) => [f.description, f]))
const NOT_A_PIECE = /cup|fl oz|\boz\b|ounce|cubic|slice|bottle|\bcan\b|tablespoon|teaspoon|container|packet|scoop|quantity|bowl|order|serving|package|pound|surface/i
const usdaFoods = lines('./foods-usda.txt').map((l) => {
  const [name, en, fr, group, names, size] = l.split('|')
  const f = survey.get(name)
  if (!f) throw new Error(`Not in FNDDS: ${name}`)
  const get = (k) => {
    const hit = f.foodNutrients.find((x) => x.nutrient.name === k)
    if (!hit) throw new Error(`${name}: no ${k}`)
    return hit.amount ?? 0
  }
  const [prot, carbs, fiber, fat, iron, ca, mg, vitc, epa, dha] = COOKED.map(get)
  // USDA carbs include fiber, Ciqual's don't
  const n = [prot, Math.max(0, carbs - fiber), fiber, fat, iron, ca, mg, vitc].map(round)
  n.push(Math.round((epa + dha) * 1000))
  const portion = f.foodPortions.find((p) => /Quantity not specified/i.test(p.portionDescription))?.gramWeight ?? f.foodPortions[0]?.gramWeight
  const piece = f.foodPortions.find((p) => /^1 /.test(p.portionDescription) && !NOT_A_PIECE.test(p.portionDescription) && !/miniature|small|mini|large/i.test(p.portionDescription))
  // A piece only counts when the portion is a whole number of them (USDA also lists drumsticks of orange chicken and whole pies)
  const weight = Math.round(portion)
  const fits = piece && Math.abs(weight / piece.gramWeight - Math.max(1, Math.round(weight / piece.gramWeight))) < 0.03
  const auto = fits && ['dish', 'sweet', 'starch', 'snack', 'protein', 'fish'].includes(group) ? Math.round(piece.gramWeight) : 0
  const [p, u] = size ? [Number(size.split(':')[0]), Number(size.split(':')[1] ?? 0)] : [weight, auto]
  if (report) console.log(`${en}: ${p} g${u ? `, piece ${u} g` : ''}${size ? ' (set by hand)' : ''}`)
  return { k: `u${f.foodCode}`, en, fr: fr.replace(/'/g, '’'), c: group, p, u, l: LIKE_USDA.find(([re]) => re.test(en))?.[1] ?? '', a: names.split(',').map((s) => s.trim()).filter(Boolean), n, r: 1 }
})

// In both tables: Ciqual's values, everybody's names
const sameName = new Map(ciqualFoods.map((f) => [f.fr.toLowerCase(), f]))
const onlyUsda = usdaFoods.filter((f) => {
  const same = sameName.get(f.fr.toLowerCase())
  if (same) same.a = [...new Set([...same.a, ...f.a, f.en])]
  return !same
})
const all = [...ciqualFoods, ...onlyUsda].filter((f) => !curated.some((c) => c[3].toLowerCase() === f.fr.toLowerCase()))
const keys = new Set(all.map((f) => f.k))
if (keys.size !== all.length) throw new Error('Duplicate key')
const shown = new Map(curated.map((c) => [c[3].toLowerCase(), c[0]]))
for (const f of all) {
  const id = f.fr.toLowerCase()
  if (shown.has(id)) throw new Error(`Same French name: ${f.fr} (${shown.get(id)}, ${f.k})`)
  shown.set(id, f.k)
}
for (const f of all) {
  if (f.l && !curatedKeys.has(f.l)) throw new Error(`Unknown like ${f.l}`)
  if (!(f.p > 0) || f.n.length !== 9 || f.n.some((v) => !Number.isFinite(v))) throw new Error(`Bad row ${JSON.stringify(f)}`)
}
// One row per food: key, English, French, group, portion, piece, closest hand-picked food, other names, values, rank
writeFileSync(new URL('../src/data/food-library.json', import.meta.url), `[\n${all.map((f) => JSON.stringify([f.k, f.en, f.fr, f.c, f.p, f.u, f.l, f.a.join(','), f.n, f.r])).join(',\n')}\n]\n`)
console.log(`${all.length} foods: ${ciqualFoods.length} from Ciqual (${skipped} left out or already hand-picked, ${out.length - ciqualFoods.length} same-name duplicates merged), ${onlyUsda.length} from USDA`)
console.log(`${filled} of ${cells} Ciqual values were blank and use the median of similar foods`)
