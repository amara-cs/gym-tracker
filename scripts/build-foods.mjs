/**
 * Builds src/data/foods.json from scripts/foods-source.txt and the Ciqual 2025 food composition table
 * (Anses, open license Etalab 2.0, https://ciqual.anses.fr, doi:10.57745/RDMHWY).
 *
 * node scripts/build-foods.mjs path/to/ciqual.json
 * ciqual.json: { nutriments: string[], aliments: [code, name, ...groups, values[]][] }, values per 100 g.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const table = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const byCode = new Map(table.aliments.map((a) => [String(a[0]), a]))
const col = (k) => table.nutriments.indexOf(k)
/** "<0.5" and "tr" (traces) count as 0 */
const num = (v) => (v === null || v === undefined ? null : typeof v === 'number' ? v : 0)
const round = (n) => Number(n.toPrecision(3))

// Order must match NUTRIENTS in src/lib/meals.ts
const COLS = ['prot', 'gluc', 'fibres', 'lip', 'fer', 'calcium', 'magnesium', 'vitc']

const foods = []
const dishes = []
const gaps = []
for (const raw of readFileSync(new URL('./foods-source.txt', import.meta.url), 'utf8').split('\n')) {
  const line = raw.trim()
  if (!line || line.startsWith('#')) continue
  if (line.startsWith('@')) {
    const [names, parts] = line.slice(1).split('=').map((s) => s.trim())
    dishes.push({ a: names.split(',').map((s) => s.trim()), parts: parts.split(' ').map((p) => { const [k, g] = p.split(':'); return [k, Number(g)] }) })
    continue
  }
  const [k, code, en, fr, group, portion, unit, flags, names] = line.split('|')
  let n
  if (code.startsWith('MANUAL')) n = code.split(' ').slice(1).map(Number)
  else {
    const row = byCode.get(code)
    if (!row) throw new Error(`${k}: no Ciqual entry ${code}`)
    const v = row[6]
    n = COLS.map((c) => { const x = num(v[col(c)]); if (x === null) gaps.push(`${k} (${row[1]}): ${c}`); return round(x ?? 0) })
    // Long-chain omega-3 (EPA + DHA) in mg; plants have none and are often left blank
    n.push(Math.round(((num(v[col('epa')]) ?? 0) + (num(v[col('dha')]) ?? 0)) * 1000))
    if (process.argv.includes('--list')) console.log(k.padEnd(20), code, row[1], n.join(' '))
  }
  foods.push({ k, en, fr, c: group, p: Number(portion), ...(unit ? { u: Number(unit) } : {}), ...(flags ? { f: flags } : {}), a: names ? names.split(',').map((s) => s.trim()).filter(Boolean) : [], n })
}
const keys = new Set(foods.map((f) => f.k))
for (const d of dishes) for (const [k] of d.parts) if (!keys.has(k)) throw new Error(`Dish uses unknown food ${k}`)
if (keys.size !== foods.length) throw new Error('Duplicate food key')
writeFileSync(new URL('../src/data/foods.json', import.meta.url), `{"foods":[\n${foods.map((f) => JSON.stringify(f)).join(',\n')}\n],"dishes":[\n${dishes.map((d) => JSON.stringify(d)).join(',\n')}\n]}\n`)
console.log(`${foods.length} foods, ${dishes.length} dishes`)
if (gaps.length) console.log(`Missing in Ciqual, counted as 0:\n  ${gaps.join('\n  ')}`)
