import { useId } from 'react'
import { MUSCLE_KEYS, MUSCLE_NAMES, type MuscleMap } from '../lib/muscles'
import type { Lang } from '../i18n'

type View = 'both' | 'front' | 'back'

const toRgb = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16))
const mix = (a: string, b: string, t: number) => {
  const x = toRgb(a)
  const y = toRgb(b)
  return '#' + x.map((v, k) => Math.round(v * (1 - t) + y[k] * t).toString(16).padStart(2, '0')).join('')
}
const BASE = '#77777C'

/** Legend color for "helping" muscles, matching the gorilla's dim level. */
export const helpColor = (accent: string) => mix(BASE, accent, 0.4)
export const levelColor = (accent: string, level: number) =>
  level <= 0 ? '#808085' : level === 1 ? mix(BASE, accent, 0.4) : level === 2 ? mix(BASE, accent, 0.7) : accent

interface Props {
  muscles: MuscleMap
  /** Height in px; width follows the view */
  size?: number
  view?: View
  accent?: string
  lang?: Lang
}

export default function GorillaBody({ muscles, size = 312, view = 'both', accent = '#C6F24E', lang = 'en' }: Props) {
  const p = useId().replace(/[^a-zA-Z0-9]/g, '')
  const fills = [`url(#${p}gbM)`, `url(#${p}gbL1)`, `url(#${p}gbL2)`, `url(#${p}gbL3)`]
  const f = {} as Record<(typeof MUSCLE_KEYS)[number], string>
  const g = {} as Record<(typeof MUSCLE_KEYS)[number], string>
  const main: string[] = []
  const helping: string[] = []
  for (const k of MUSCLE_KEYS) {
    const lv = Math.max(0, Math.min(3, muscles[k] ?? 0))
    f[k] = fills[lv]
    g[k] = lv === 3 ? `url(#${p}gbGlow)` : 'none'
    if (lv === 3) main.push(MUSCLE_NAMES[lang][k])
    else if (lv > 0) helping.push(MUSCLE_NAMES[lang][k])
  }
  const c = {
    l1a: mix(BASE, accent, 0.5),
    l1b: mix(BASE, accent, 0.25),
    l2a: mix(BASE, accent, 0.82),
    l2b: mix(BASE, accent, 0.6),
    l3a: mix(accent, '#FFFFFF', 0.35),
    l3b: mix(accent, '#000000', 0.22),
  }
  const vbW = view === 'both' ? 340 : 160
  const vb = view === 'front' ? '0 0 160 312' : view === 'back' ? '180 0 160 312' : '0 0 340 312'
  const frontLabel = lang === 'fr' ? 'FACE' : 'FRONT'
  const backLabel = lang === 'fr' ? 'DOS' : 'BACK'
  const label =
    (lang === 'fr' ? 'Gorille musculaire, face et dos. Principal : ' : 'Muscle gorilla, front and back. Main: ') +
    (main.join(', ') || '-') +
    (lang === 'fr' ? '. En soutien : ' : '. Helping: ') +
    (helping.join(', ') || '-')
  return (
    <svg viewBox={vb} width={Math.round((size * vbW) / 312)} height={size} role="img" aria-label={label} style={{ display: 'block' }}>
      <defs>
      <radialGradient id={`${p}gbFur`} cx="35%" cy="25%" r="90%"><stop offset="0%" stopColor="#ABABB0" /><stop offset="55%" stopColor="#77777C" /><stop offset="100%" stopColor="#45454A" /></radialGradient>
      <radialGradient id={`${p}gbM`} cx="35%" cy="28%" r="85%"><stop offset="0%" stopColor="#B3B3B8" /><stop offset="60%" stopColor="#808085" /><stop offset="100%" stopColor="#55555A" /></radialGradient>
      <radialGradient id={`${p}gbHead`} cx="38%" cy="30%" r="80%"><stop offset="0%" stopColor="#A9A9AE" /><stop offset="55%" stopColor="#76767B" /><stop offset="100%" stopColor="#46464B" /></radialGradient>
      <linearGradient id={`${p}gbCrest`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7E604B" /><stop offset="22%" stopColor="#6B513F" /><stop offset="38%" stopColor="#6B513F" stopOpacity="0" /></linearGradient>
      <radialGradient id={`${p}gbFace`} cx="50%" cy="35%" r="75%"><stop offset="0%" stopColor="#55555B" /><stop offset="100%" stopColor="#2B2B30" /></radialGradient>
      <radialGradient id={`${p}gbMuzzle`} cx="50%" cy="30%" r="80%"><stop offset="0%" stopColor="#707076" /><stop offset="100%" stopColor="#404045" /></radialGradient>
      <radialGradient id={`${p}gbSkin`} cx="40%" cy="30%" r="85%"><stop offset="0%" stopColor="#6A6A70" /><stop offset="100%" stopColor="#2E2E33" /></radialGradient>
      <radialGradient id={`${p}gbL1`} cx="35%" cy="28%" r="85%"><stop offset="0%" stopColor={c.l1a} /><stop offset="100%" stopColor={c.l1b} /></radialGradient>
      <radialGradient id={`${p}gbL2`} cx="35%" cy="28%" r="85%"><stop offset="0%" stopColor={c.l2a} /><stop offset="100%" stopColor={c.l2b} /></radialGradient>
      <radialGradient id={`${p}gbL3`} cx="35%" cy="28%" r="85%"><stop offset="0%" stopColor={c.l3a} /><stop offset="55%" stopColor={accent} /><stop offset="100%" stopColor={c.l3b} /></radialGradient>
      <filter id={`${p}gbGlow`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.6" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      <radialGradient id={`${p}gbChest`} cx="45%" cy="25%" r="85%"><stop offset="0%" stopColor="#626268" /><stop offset="100%" stopColor="#36363B" /></radialGradient><radialGradient id={`${p}gbSaddle`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#E4E4E8" stopOpacity="0.32" /><stop offset="100%" stopColor="#E4E4E8" stopOpacity="0" /></radialGradient><linearGradient id={`${p}gbCrestB`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7E604B" /><stop offset="40%" stopColor="#6B513F" /><stop offset="62%" stopColor="#6B513F" stopOpacity="0" /></linearGradient></defs>
      <ellipse cx="80" cy="287" rx="46" ry="4" fill="#000000" opacity="0.45" />
      <g id={`${p}gbFL`}>
      <path d="M80 44 C72 44 64 46 56 49 C46 53 38 58 34 64 C38 74 42 88 44 100 C46 112 46 126 44 140 C42 152 44 164 47 174 C43 186 41 200 43 214 C44 222 46 228 47 234 C45 246 46 258 50 268 L71 268 C72 258 72 248 71 238 C73 228 75 218 76 208 C77 204 78 200 80 198 Z" fill={`url(#${p}gbFur)`} />
      <path d="M44 66 C56 60 70 58 80 58 L80 177 C70 178 58 177 49 172 C46 160 45 140 46 124 C46 104 46 84 44 66 Z" fill={`url(#${p}gbChest)`} />
      <g stroke="#2A2A2E" strokeOpacity="0.45" strokeWidth="0.7" strokeLinejoin="round">
      <path d="M53 110 C60 112 66 112 70 110 C69 130 70 150 72 168 C64 168 56 170 49 174 C47 162 46 150 46 140 C48 130 50 120 53 110 Z" fill={f.obliques} filter={g.obliques} />
      <path d="M70 110 L80 110 L80 170 L72 170 C70 152 69 130 70 110 Z" fill={f.abs} filter={g.abs} />
      <path d="M43 98 C44 108 45 118 46 128 L49 124 C49 114 48 104 47 98 Z" fill={f.lats} filter={g.lats} />
      <path d="M47 106 L55 108 L50 112 L56 115 L50 119 L56 122 L50 126 L48 123 C47 117 47 111 47 106 Z" fill={f.serratus} filter={g.serratus} />
      <path d="M45 88 C56 81 68 77 80 76 L80 100 C72 107 60 109 52 106 C48 100 46 94 45 88 Z" fill={f.pecLower} filter={g.pecLower} />
      <path d="M41 66 C52 61 66 59 80 59 L80 76 C68 77 56 81 45 88 C45 80 44 72 41 66 Z" fill={f.pecUpper} filter={g.pecUpper} />
      <path d="M80 44 C72 44 64 46 56 49 C48 52 41 57 36 62 C46 64 58 62 68 56 C74 52 78 48 80 46 Z" fill={f.trapsUpper} filter={g.trapsUpper} />
      <path d="M72 186 C76 189 79 193 80 198 L76 210 C74 204 72 196 72 186 Z" fill={f.adductors} filter={g.adductors} />
      <path d="M48 178 C44 192 43 208 46 222 C50 230 62 231 68 225 C71 212 72 198 72 188 C64 180 55 178 48 178 Z" fill={f.quads} filter={g.quads} />
      <path d="M66 208 C71 212 72 220 69 226 C67 223 66 216 66 208 Z" fill={f.quads} filter={g.quads} />
      <path d="M53 240 C52 250 53 258 55 264 L60 264 C60 256 60 248 59 240 Z" fill={f.shins} filter={g.shins} />
      </g>
      <path d="M30 60 C18 62 11 74 10 90 C9 108 11 126 15 144 C10 158 7 178 9 200 C10 210 14 215 21 216 C29 217 34 212 35 205 C37 186 39 166 40 150 C44 132 46 114 46 98 C46 80 42 64 30 60 Z" fill={`url(#${p}gbFur)`} />
      <g stroke="#2A2A2E" strokeOpacity="0.45" strokeWidth="0.7" strokeLinejoin="round">
      <path d="M22 104 C23 96 30 94 35 98 C40 106 40 124 36 140 C32 145 26 143 24 136 C21 126 21 112 22 104 Z" fill={f.biceps} filter={g.biceps} />
      <path d="M14 118 C12 128 12 138 14 146 L19 145 C17 136 16 128 17 120 Z" fill={f.brachialis} filter={g.brachialis} />
      <path d="M14 152 C10 166 8 184 10 202 L32 206 C34 188 36 170 38 152 Z" fill={f.forearmFlex} filter={g.forearmFlex} />
      <path d="M36 62 C27 74 22 90 21 106 C29 106 38 100 44 92 C46 82 45 72 41 66 C39 63 38 62 36 62 Z" fill={f.deltFront} filter={g.deltFront} />
      <path d="M30 60 C20 62 12 72 11 86 C11 96 15 104 20 108 C21 94 25 76 36 62 Z" fill={f.deltSide} filter={g.deltSide} />
      </g>
      <ellipse cx="20" cy="74" rx="6" ry="2.8" fill="#FFFFFF" opacity="0.25" transform="rotate(-40 20 74)" />
      <ellipse cx="60" cy="67" rx="10" ry="2.2" fill="#FFFFFF" opacity="0.15" transform="rotate(-10 60 67)" />
      <ellipse cx="25" cy="112" rx="2.4" ry="8" fill="#FFFFFF" opacity="0.15" />
      <ellipse cx="52" cy="198" rx="2.6" ry="9" fill="#FFFFFF" opacity="0.14" />
      <ellipse cx="57" cy="231" rx="7" ry="3.2" fill="#5E5E63" opacity="0.55" />
      <path d="M9 208 C5 218 7 232 15 238 C23 243 34 239 36 229 C37 220 35 212 33 208 Z" fill={`url(#${p}gbSkin)`} />
      <path d="M14 222 L14 229 M20 224 L20 232 M27 224 L27 231" stroke="#1A1A1D" strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
      <path d="M44 266 C37 270 35 280 40 285 L76 285 C78 279 76 270 72 266 Z" fill={`url(#${p}gbSkin)`} />
      </g>
      <use href={`#${p}gbFL`} transform="translate(160 0) scale(-1 1)" />
      <path d="M80 62 L80 170 M70 124 L90 124 M70 138 L90 138 M71 152 L89 152" stroke="#2A2A2E" strokeWidth="0.6" opacity="0.35" />
      <g transform="translate(80 4) scale(1.12) translate(-80 0)">
      <circle cx="53.5" cy="40" r="4.6" fill={`url(#${p}gbSkin)`} />
      <circle cx="106.5" cy="40" r="4.6" fill={`url(#${p}gbSkin)`} />
      <path d="M80 1 C88 1 95 6 99 13 C104 19 108 28 108 38 C108 50 103 58 95 62 C89 65.5 71 65.5 65 62 C57 58 52 50 52 38 C52 28 56 19 61 13 C65 6 72 1 80 1 Z" fill={`url(#${p}gbHead)`} />
      <path d="M80 1 C88 1 95 6 99 13 C104 19 108 28 108 38 C108 50 103 58 95 62 C89 65.5 71 65.5 65 62 C57 58 52 50 52 38 C52 28 56 19 61 13 C65 6 72 1 80 1 Z" fill={`url(#${p}gbCrest)`} />
      <ellipse cx="71" cy="10" rx="6.5" ry="2.2" fill="#FFFFFF" opacity="0.2" transform="rotate(-24 71 10)" />
      <path d="M80 22 C89 22 96 25 97.5 31 C98.5 35 97 38 95 40 C97 44 97 50 94 55 C91 60 86 62.5 80 62.5 C74 62.5 69 60 66 55 C63 50 63 44 65 40 C63 38 61.5 35 62.5 31 C64 25 71 22 80 22 Z" fill={`url(#${p}gbFace)`} />
      <ellipse cx="80" cy="53" rx="13" ry="9" fill={`url(#${p}gbMuzzle)`} />
      <ellipse cx="71" cy="43.2" rx="4.2" ry="1.6" fill="#6A6A70" opacity="0.55" />
      <ellipse cx="89" cy="43.2" rx="4.2" ry="1.6" fill="#6A6A70" opacity="0.55" />
      <ellipse cx="71" cy="38.6" rx="3.1" ry="2.5" fill="#2A1A12" />
      <ellipse cx="89" cy="38.6" rx="3.1" ry="2.5" fill="#2A1A12" />
      <circle cx="71.2" cy="38.8" r="1.5" fill="#0B0807" />
      <circle cx="88.8" cy="38.8" r="1.5" fill="#0B0807" />
      <circle cx="72.1" cy="37.8" r="0.75" fill="#FFFFFF" />
      <circle cx="89.7" cy="37.8" r="0.75" fill="#FFFFFF" />
      <path d="M67.6 40.6 Q71 42.4 74.4 40.6 M85.6 40.6 Q89 42.4 92.4 40.6" stroke="#5E5E64" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      <path d="M61.5 31 C65 26 73 25.5 79 29.5 C79.5 30 80.5 30 81 29.5 C87 25.5 95 26 98.5 31 C97.5 34 94 35 90 34.5 C86 34 83 35 80 36.5 C77 35 74 34 70 34.5 C66 35 62.5 34 61.5 31 Z" fill="#1E1E22" />
      <path d="M63.5 29.5 C67 27 73 27 77 29.6 M83 29.6 C87 27 93 27 96.5 29.5" stroke="#8C8C92" strokeWidth="0.7" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M73.5 46 C73.5 42 76.5 41 80 42.2 C83.5 41 86.5 42 86.5 46 C87 49.5 84.5 51 82 50.4 C81 51.3 79 51.3 78 50.4 C75.5 51 73 49.5 73.5 46 Z" fill="#2C2C31" />
      <ellipse cx="80" cy="43.6" rx="3.5" ry="0.9" fill="#FFFFFF" opacity="0.2" />
      <ellipse cx="76.8" cy="48" rx="1.9" ry="1.3" fill="#0D0D0F" transform="rotate(20 76.8 48)" />
      <ellipse cx="83.2" cy="48" rx="1.9" ry="1.3" fill="#0D0D0F" transform="rotate(-20 83.2 48)" />
      <path d="M70 55 Q80 61.5 90 55" stroke="#101012" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M68.8 53.8 Q69.3 55.4 70.6 56.1 M91.2 53.8 Q90.7 55.4 89.4 56.1" stroke="#101012" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      <path d="M74 59 Q80 61.2 86 59" stroke="#77777D" strokeWidth="0.8" fill="none" strokeLinecap="round" opacity="0.6" />
      </g>
      <text x="80" y="304" textAnchor="middle" fill="#A3ADA8" fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700" letterSpacing="1.5">{frontLabel}</text>
      <g transform="translate(180 0)">
      <ellipse cx="80" cy="287" rx="46" ry="4" fill="#000000" opacity="0.45" />
      <g id={`${p}gbBL`}>
      <path d="M80 44 C72 44 64 46 56 49 C46 53 38 58 34 64 C38 74 42 88 44 100 C46 112 46 126 44 140 C42 152 44 164 47 174 C43 186 41 200 43 214 C44 222 46 228 47 234 C45 246 46 258 50 268 L71 268 C72 258 72 248 71 238 C73 228 75 218 76 208 C77 204 78 200 80 198 Z" fill={`url(#${p}gbFur)`} />
      <ellipse cx="80" cy="148" rx="34" ry="32" fill={`url(#${p}gbSaddle)`} />
      <g stroke="#2A2A2E" strokeOpacity="0.45" strokeWidth="0.7" strokeLinejoin="round">
      <path d="M80 83 C70 83 64 85 62 89 C64 97 70 105 80 111 Z" fill={f.rhomboids} filter={g.rhomboids} />
      <path d="M46 78 C53 80 60 84 62 90 C62 97 60 103 56 107 C51 107 47 103 45 97 C44 90 44 83 46 78 Z" fill={f.infraspinatus} filter={g.infraspinatus} />
      <path d="M44 104 C49 108 55 110 59 111 C57 117 51 119 45 117 C44 113 44 108 44 104 Z" fill={f.teresMajor} filter={g.teresMajor} />
      <path d="M64 97 C70 103 76 107 80 109 L80 135 C74 123 68 111 64 97 Z" fill={f.trapsLower} filter={g.trapsLower} />
      <path d="M80 64 C66 66 52 68 42 72 C50 78 62 81 80 83 Z" fill={f.trapsMid} filter={g.trapsMid} />
      <path d="M80 42 C72 43 62 46 52 50 C44 54 38 58 34 62 C48 66 64 66 80 64 Z" fill={f.trapsUpper} filter={g.trapsUpper} />
      <path d="M45 116 C53 118 62 122 70 131 L72 137 L72 162 C66 165 58 166 51 166 C48 154 46 142 45 130 C45 124 45 120 45 116 Z" fill={f.lats} filter={g.lats} />
      <path d="M72 133 L80 135 L80 174 L72 174 C71 160 71 147 72 133 Z" fill={f.lowerBack} filter={g.lowerBack} />
      <path d="M48 166 C54 162 63 162 70 166 C66 172 59 175 50 177 C48 173 48 169 48 166 Z" fill={f.glutesMed} filter={g.glutesMed} />
      <path d="M48 176 C57 172 70 171 80 173 L80 200 C72 205 60 205 52 199 C46 192 46 183 48 176 Z" fill={f.glutes} filter={g.glutes} />
      <path d="M46 204 C45 214 46 222 49 230 L58 230 C56 221 56 212 57 204 Z" fill={f.hamstrings} filter={g.hamstrings} />
      <path d="M59 204 C59 213 60 222 61 230 L69 230 C71 221 72 212 72 204 Z" fill={f.hamstrings} filter={g.hamstrings} />
      <path d="M48 236 C45 244 46 254 50 262 C54 256 56 246 56 236 Z" fill={f.calves} filter={g.calves} />
      <path d="M58 236 C58 246 60 256 64 262 C69 256 70 246 68 236 Z" fill={f.calves} filter={g.calves} />
      </g>
      <path d="M30 60 C18 62 11 74 10 90 C9 108 11 126 15 144 C10 158 7 178 9 200 C10 210 14 215 21 216 C29 217 34 212 35 205 C37 186 39 166 40 150 C44 132 46 114 46 98 C46 80 42 64 30 60 Z" fill={`url(#${p}gbFur)`} />
      <g stroke="#2A2A2E" strokeOpacity="0.45" strokeWidth="0.7" strokeLinejoin="round">
      <path d="M12 98 C10 112 11 128 15 144 L36 146 C40 132 43 114 41 100 C37 92 18 90 12 98 Z" fill={f.triceps} filter={g.triceps} />
      <path d="M14 152 C10 166 8 184 10 202 L32 206 C34 188 36 170 38 152 Z" fill={f.forearmExt} filter={g.forearmExt} />
      <path d="M36 62 C43 68 46 80 44 92 C40 98 32 101 24 102 C24 88 28 74 36 62 Z" fill={f.deltRear} filter={g.deltRear} />
      <path d="M30 60 C20 62 12 72 11 86 C11 96 15 104 20 108 C21 94 25 76 36 62 Z" fill={f.deltSide} filter={g.deltSide} />
      </g>
      <ellipse cx="20" cy="74" rx="6" ry="2.8" fill="#FFFFFF" opacity="0.25" transform="rotate(-40 20 74)" />
      <ellipse cx="56" cy="58" rx="9" ry="2.2" fill="#FFFFFF" opacity="0.15" transform="rotate(-22 56 58)" />
      <ellipse cx="60" cy="183" rx="7" ry="3" fill="#FFFFFF" opacity="0.14" />
      <path d="M9 208 C5 218 7 232 15 238 C23 243 34 239 36 229 C37 220 35 212 33 208 Z" fill={`url(#${p}gbSkin)`} />
      <path d="M14 222 L14 229 M20 224 L20 232 M27 224 L27 231" stroke="#1A1A1D" strokeWidth="0.9" strokeLinecap="round" opacity="0.6" />
      <path d="M44 266 C37 270 35 280 40 285 L76 285 C78 279 76 270 72 266 Z" fill={`url(#${p}gbSkin)`} />
      </g>
      <use href={`#${p}gbBL`} transform="translate(160 0) scale(-1 1)" />
      <path d="M80 60 L80 174" stroke="#2A2A2E" strokeWidth="0.6" opacity="0.4" />
      <g transform="translate(80 4) scale(1.12) translate(-80 0)">
      <circle cx="53.5" cy="40" r="4.6" fill={`url(#${p}gbSkin)`} />
      <circle cx="106.5" cy="40" r="4.6" fill={`url(#${p}gbSkin)`} />
      <path d="M80 1 C88 1 95 6 99 13 C104 19 108 28 108 38 C108 50 103 58 95 62 C89 65.5 71 65.5 65 62 C57 58 52 50 52 38 C52 28 56 19 61 13 C65 6 72 1 80 1 Z" fill={`url(#${p}gbHead)`} />
      <path d="M80 1 C88 1 95 6 99 13 C104 19 108 28 108 38 C108 50 103 58 95 62 C89 65.5 71 65.5 65 62 C57 58 52 50 52 38 C52 28 56 19 61 13 C65 6 72 1 80 1 Z" fill={`url(#${p}gbCrestB)`} />
      <ellipse cx="71" cy="10" rx="6.5" ry="2.2" fill="#FFFFFF" opacity="0.2" transform="rotate(-24 71 10)" />
      <path d="M80 3 C81.4 12 81.4 22 80 32" stroke="#9A7C66" strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.55" />
      <path d="M66 44 L68 49 M94 44 L92 49 M72 52 L73 57 M88 52 L87 57" stroke="#C4C4C8" strokeWidth="0.8" strokeLinecap="round" opacity="0.3" />
      </g>
      <text x="80" y="304" textAnchor="middle" fill="#A3ADA8" fontSize="8" fontFamily="Inter, sans-serif" fontWeight="700" letterSpacing="1.5">{backLabel}</text>
      </g>
    </svg>
  )
}
