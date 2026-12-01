import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useT } from '../i18n'

export interface LinePoint { x: number; y: number }

export interface LineChartProps {
  points: LinePoint[]
  /** Total height in px, including the x labels. */
  height?: number
  /** Appended to y labels and the readout, e.g. "kg". */
  unit?: string
  /** Formats the x value for the first and last label and the readout. */
  formatX?: (x: number) => string
  /** Formats y values. Defaults to the app language with up to 2 decimals. */
  formatY?: (y: number) => string
  ariaLabel: string
  /** Shown instead of the chart when there are fewer than 2 points. */
  emptyText?: string
}

const ACCENT = '#C6F24E'
const BG = '#171B19'
const GRID = '#232926'
const LABEL = '#A3ADA8'
const HAIRLINE = '#3A423E'
const FONT = 11
const CHAR_W = 6.6 // rough width of one 11px character, for the label gutter

const EMPTY = { en: 'Not enough data yet', fr: 'Pas encore assez de données' }

function niceStep(raw: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  const f = raw / p
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p
}

/**
 * Y domain around the data (a little padding, and never so zoomed in that tiny
 * wobbles look dramatic) plus two or three round gridline values inside it.
 */
function yScale(min: number, max: number): { lo: number; hi: number; ticks: number[] } {
  const mid = (min + max) / 2
  const span = Math.max((max - min) * 1.24, Math.abs(mid) * 0.03 || 1)
  let lo = mid - span / 2
  let hi = mid + span / 2
  if (min >= 0 && lo < 0) { hi -= lo; lo = 0 }
  let step = niceStep(span / 4)
  let first = Math.ceil(lo / step)
  let last = Math.floor(hi / step)
  while (last - first + 1 > 3) {
    step = niceStep(step * 1.01)
    first = Math.ceil(lo / step)
    last = Math.floor(hi / step)
  }
  if (last - first + 1 < 2) {
    // Only one round value fits: stretch the domain to the next one on the nearer side
    if (lo - (first - 1) * step < (last + 1) * step - hi) { first -= 1; lo = first * step } else { last += 1; hi = last * step }
  }
  const ticks: number[] = []
  for (let i = first; i <= last; i++) ticks.push(Number((i * step).toFixed(10)))
  return { lo, hi, ticks }
}

/** Small single-series SVG line chart. Dependency free, sized to its container width. */
export default function LineChart({ points, height = 160, unit, formatX = String, formatY, ariaLabel, emptyText }: LineChartProps) {
  const { lang } = useT()
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(320)
  const [active, setActive] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const measure = () => { if (el.clientWidth > 0) setWidth(el.clientWidth) }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const pts = useMemo(
    () => points.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x),
    [points],
  )

  const fmtY = formatY ?? ((y: number) => y.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 2 }))
  const withUnit = (y: number) => (unit ? `${fmtY(y)} ${unit}` : fmtY(y))

  if (pts.length < 2) {
    return (
      <div ref={wrap} className="small muted center" style={{ minHeight: Math.min(height, 96), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {emptyText ?? EMPTY[lang]}
      </div>
    )
  }

  const ys = pts.map((p) => p.y)
  const { lo: yLo, hi: yHi, ticks: yTicks } = yScale(Math.min(...ys), Math.max(...ys))
  const xLo = pts[0].x
  const xSpan = pts[pts.length - 1].x - xLo || 1

  const tickLabels = yTicks.map(withUnit)
  const gutter = Math.ceil(Math.max(...tickLabels.map((s) => s.length)) * CHAR_W) + 8
  const padTop = 8
  const padRight = 8
  const padBottom = 26
  const plotW = Math.max(1, width - gutter - padRight)
  const plotH = Math.max(1, height - padTop - padBottom)
  const sx = (x: number) => gutter + ((x - xLo) / xSpan) * plotW
  const sy = (y: number) => padTop + (1 - (y - yLo) / (yHi - yLo)) * plotH

  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]
  const a = active !== null && active < pts.length ? active : null
  const ap = a !== null ? pts[a] : null

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / (rect.width || 1)) * width
    let best = 0
    for (let i = 1; i < pts.length; i++) if (Math.abs(sx(pts[i].x) - px) < Math.abs(sx(pts[best].x) - px)) best = i
    setActive(best)
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const cur = a ?? pts.length
    const next = e.key === 'ArrowLeft' ? Math.max(0, cur - 1)
      : e.key === 'ArrowRight' ? Math.min(pts.length - 1, a === null ? pts.length - 1 : cur + 1)
        : e.key === 'Home' ? 0
          : e.key === 'End' ? pts.length - 1
            : null
    if (e.key === 'Escape') { setActive(null); return }
    if (next === null) return
    e.preventDefault()
    setActive(next)
  }

  return (
    <div ref={wrap} style={{ position: 'relative', width: '100%' }}>
      <svg
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: 'block', touchAction: 'pan-y', borderRadius: 8 }}
        onPointerDown={pick}
        onPointerMove={pick}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null) }}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        {yTicks.map((v, i) => (
          <g key={v}>
            <line x1={gutter} x2={width - padRight} y1={sy(v)} y2={sy(v)} stroke={GRID} strokeWidth={1} shapeRendering="crispEdges" />
            <text x={gutter - 8} y={sy(v)} dy="0.35em" textAnchor="end" fill={LABEL} fontSize={FONT} style={{ fontVariantNumeric: 'tabular-nums' }}>{tickLabels[i]}</text>
          </g>
        ))}
        <text x={sx(pts[0].x)} y={height - 6} textAnchor="start" fill={LABEL} fontSize={FONT}>{formatX(pts[0].x)}</text>
        <text x={sx(last.x)} y={height - 6} textAnchor="end" fill={LABEL} fontSize={FONT}>{formatX(last.x)}</text>
        <path d={d} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {ap && <line x1={sx(ap.x)} x2={sx(ap.x)} y1={padTop} y2={padTop + plotH} stroke={HAIRLINE} strokeWidth={1} />}
        <circle cx={sx(last.x)} cy={sy(last.y)} r={4.5} fill={ACCENT} stroke={BG} strokeWidth={2} />
        {ap && ap !== last && <circle cx={sx(ap.x)} cy={sy(ap.y)} r={4.5} fill={ACCENT} stroke={BG} strokeWidth={2} />}
      </svg>
      <div
        aria-live="polite"
        style={ap ? {
          position: 'absolute', top: 0, left: Math.min(Math.max(sx(ap.x), gutter + 44), width - 52), transform: 'translate(-50%, -100%)',
          background: GRID, color: 'var(--text)', borderRadius: 8, padding: '4px 8px', fontSize: 12, whiteSpace: 'nowrap', pointerEvents: 'none',
        } : { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}
      >
        {ap && <><strong>{withUnit(ap.y)}</strong> <span style={{ color: LABEL }}>{formatX(ap.x)}</span></>}
      </div>
    </div>
  )
}
