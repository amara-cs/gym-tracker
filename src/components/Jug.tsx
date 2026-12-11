import { useId } from 'react'

const WATER = '#4FB3FF'
// Inside of the jug runs from y=24 (rim) to y=124 (bottom)
const TOP = 24
const BOTTOM = 124
const BODY = 'M24 22 H70 Q75 22 75.4 27 L79 113 Q79.6 124 68 124 H30 Q18.4 124 19 113 L21.6 36 Q21.8 29.5 14 26 Q14 21.5 24 22 Z'

/** A water jug that fills up to `level` (0 to 1). */
export default function Jug({ level, size = 120, label }: { level: number; size?: number; label?: string }) {
  const id = useId().replace(/:/g, '')
  const l = Math.max(0, Math.min(1, level))
  const drop = (1 - l) * (BOTTOM - TOP + 6)
  const full = l >= 1
  return (
    <svg viewBox="0 0 100 130" width={size * (100 / 130)} height={size} role="img" aria-label={label} style={{ flexShrink: 0, overflow: 'visible' }}>
      <defs>
        <clipPath id={`${id}-body`}><path d={BODY} /></clipPath>
        <linearGradient id={`${id}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ED0FF" />
          <stop offset="1" stopColor={WATER} />
        </linearGradient>
      </defs>
      {/* handle */}
      <path d="M76 40 Q95 41 93.5 63 Q92 85 77.5 88" fill="none" stroke="var(--line-strong)" strokeWidth="7" strokeLinecap="round" />
      {/* glass */}
      <path d={BODY} fill="rgba(255,255,255,0.04)" />
      <g clipPath={`url(#${id}-body)`}>
        <g style={{ transform: `translateY(${drop}px)`, transition: 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}>
          <path d={`M0 ${TOP - 2} Q 12 ${TOP - 6} 25 ${TOP - 2} T 50 ${TOP - 2} T 75 ${TOP - 2} T 100 ${TOP - 2} V 140 H 0 Z`} fill={`url(#${id}-water)`} opacity="0.92" />
        </g>
        {/* level marks */}
        {[0.25, 0.5, 0.75].map((m) => (
          <line key={m} x1="24" x2="33" y1={BOTTOM - m * (BOTTOM - TOP)} y2={BOTTOM - m * (BOTTOM - TOP)} stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" strokeLinecap="round" />
        ))}
        <rect x="62" y="30" width="5" height="78" rx="2.5" fill="rgba(255,255,255,0.12)" />
      </g>
      <path d={BODY} fill="none" stroke={full ? 'var(--accent)' : 'var(--line-strong)'} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}
