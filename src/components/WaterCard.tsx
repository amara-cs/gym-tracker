import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import Jug from './Jug'
import { IconCheck, IconChevronRight, IconPlus } from './Icons'
import { dayKey, formatL, goalMl, totalMl, waterSettings } from '../lib/water'
import { addWater, setCreatineTaken, useWaterDay } from '../waterStore'

const SECOND_ML = 500

/** Compact water jug for the Today screen: one tap adds her usual bottle (0.75 L) or 0.5 L. */
export default function WaterCard() {
  const { uid, profile } = useApp()
  const { lang } = useT()
  const fr = lang === 'fr'
  const today = dayKey()
  const day = useWaterDay(uid, today)
  const s = waterSettings(profile.water)
  const goal = goalMl(s)
  const drunk = totalMl(day?.entries ?? [])
  const level = goal ? drunk / goal : 0

  // Her usual bottle plus one other common size, so both are one tap away
  const sizes = [s.servingMl, s.servingMl === SECOND_ML ? 750 : SECOND_ML]

  return (
    <section className="card col" style={{ gap: 10, padding: '10px 12px 12px' }}>
      <Link to="/water" className="row" style={{ gap: 12, color: 'inherit', textDecoration: 'none', minWidth: 0 }} aria-label={fr ? 'Eau et créatine' : 'Water and creatine'}>
        <Jug level={level} size={60} />
        <span className="col grow" style={{ gap: 4, minWidth: 0 }}>
          <span className="label accent">{fr ? 'Eau' : 'Water'}</span>
          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {formatL(drunk, lang)} <span className="muted" style={{ fontWeight: 500 }}>/ {formatL(goal, lang)}</span>
          </span>
          <span className="bar" style={{ height: 5 }}><span style={{ width: `${Math.min(1, level) * 100}%`, background: '#4FB3FF' }} /></span>
        </span>
        <IconChevronRight size={18} style={{ color: 'var(--text-2)', flexShrink: 0 }} />
      </Link>
      <div className="row" style={{ gap: 8 }}>
        {sizes.map((ml) => (
          <button key={ml} type="button" className="btn grow" style={{ padding: '0 6px', gap: 4, background: 'var(--surface-2)' }} onClick={() => addWater(uid, today, ml, goal)} aria-label={fr ? `Ajouter ${formatL(ml, lang)}` : `Add ${formatL(ml, lang)}`}>
            <IconPlus size={16} />{formatL(ml, lang)}
          </button>
        ))}
        {s.creatineG > 0 && (
          <button
            type="button"
            className="btn grow"
            aria-pressed={day?.creatine === true}
            onClick={() => setCreatineTaken(uid, today, !day?.creatine, goal)}
            style={{ padding: '0 6px', gap: 4, ...(day?.creatine ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : {}) }}
          >
            {day?.creatine && <IconCheck size={14} />}{fr ? 'Créatine' : 'Creatine'}
          </button>
        )}
      </div>
    </section>
  )
}
