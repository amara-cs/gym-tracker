/**
 * Draws the app icon (gorilla head in front of a spider web) and renders public/icon-512.png, icon-192.png and
 * apple-touch-icon.png. Needs Playwright with Chromium:  NODE_PATH=$(npm root -g) node scripts/build-icons.mjs
 * The head is the same drawing as the front view in src/components/GorillaBody.tsx.
 */
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const root = fileURLToPath(new URL('..', import.meta.url))
const ACCENT = '#C6F24E'
const DARK = '#0E1110'

/** Spokes from the center plus rings that sag inward between them, like a real web. */
function web({ cx = 256, cy = 256, spokes = 12, rings = [214, 270, 334], reach = 380, stroke, width = 7, sag = 0.86 }) {
  const angle = (i) => (Math.PI * 2 * i) / spokes + Math.PI / spokes
  const at = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`
  let d = ''
  for (let i = 0; i < spokes; i++) d += `M${cx} ${cy}L${at(reach, angle(i))}`
  for (const r of rings) {
    d += `M${at(r, angle(0))}`
    for (let i = 0; i < spokes; i++) d += `Q${at(r * sag * Math.cos(Math.PI / spokes), (angle(i) + angle(i + 1)) / 2)} ${at(r, angle(i + 1))}`
  }
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
}

/** The head group and its gradients, taken from the component so the icon always matches the app. */
function head() {
  const src = readFileSync(`${root}src/components/GorillaBody.tsx`, 'utf8')
  const clean = (s) => s.replace(/\{`url\(#\$\{p\}(\w+)\)`\}/g, '"url(#$1)"').replace(/id=\{`\$\{p\}(\w+)`\}/g, 'id="$1"')
    .replace(/\b(strokeWidth|strokeLinecap|strokeLinejoin|stopColor|stopOpacity|strokeOpacity)=/g, (_, k) => `${k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}=`)
  const gradients = [...src.matchAll(/<(linear|radial)Gradient id=\{`\$\{p\}gb(Head|Crest|Face|Muzzle|Skin)`\}[\s\S]*?<\/\1Gradient>/g)].map((m) => clean(m[0])).join('')
  const start = src.indexOf('<circle cx="53.5" cy="40"')
  return { gradients, body: clean(src.slice(start, src.indexOf('</g>', start))) }
}

function icon() {
  const { gradients, body } = head()
  // A dark edge around the head keeps the web from touching it
  const edge = body.match(/<path d="M80 1 [^"]+"/)[0]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${gradients}</defs>
<rect width="512" height="512" fill="${DARK}"/>${web({ stroke: ACCENT })}
<g transform="translate(256 258) scale(5.6) translate(-80 -33)"><g fill="${DARK}" stroke="${DARK}" stroke-width="1.6">${edge}/><circle cx="53.5" cy="40" r="4.6"/><circle cx="106.5" cy="40" r="4.6"/></g>${body}</g></svg>`
}

async function render(svg, sizes) {
  const { chromium } = require('playwright')
  const b = await chromium.launch()
  const p = await b.newPage()
  const out = []
  for (const size of sizes) {
    await p.setViewportSize({ width: size, height: size })
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`)
    out.push(await p.screenshot())
  }
  await b.close()
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = { 'icon-512.png': 512, 'icon-192.png': 192, 'apple-touch-icon.png': 180 }
  const shots = await render(icon(), Object.values(files))
  Object.keys(files).forEach((f, i) => writeFileSync(`${root}public/${f}`, shots[i]))
  console.log(`Wrote ${Object.keys(files).join(', ')}`)
}
