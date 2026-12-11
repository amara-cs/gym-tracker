import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import Jug from './Jug'
import { IconCheck, IconPlus } from './Icons'
import { dayKey, formatL, goalMl, totalMl, waterSettings } from '../lib/water'
import { addWater, setCreatineTaken, useWaterDay } from '../waterStore'

/** Compact water jug for the Today screen: one tap adds her usual bottle. */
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

  return (
    <section className="card row" style={{ gap: 12, padding: '10px 12px' }}>
      <Link to="/water" className="row grow" style={{ gap: 12, color: 'inherit', textDecoration: 'none', minWidth: 0 }} aria-label={fr ? 'Eau et créatine' : 'Water and creatine'}>
        <Jug level={level} size={60} />
        <span className="col grow" style={{ gap: 4, minWidth: 0 }}>
          <span className="label accent">{fr ? 'Eau' : 'Water'}</span>
          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            {formatL(drunk, lang)} <span className="muted" style={{ fontWeight: 500 }}>/ {formatL(goal, lang)}</span>
          </span>
          <span className="bar" style={{ height: 5 }}><span style={{ width: `${Math.min(1, level) * 100}%`, background: '#4FB3FF' }} /></span>
        </span>
      </Link>
      <span className="col" style={{ gap: 6, flexShrink: 0 }}>
        <button type="button" className="btn small-text" style={{ height: 38, padding: '0 12px', gap: 4 }} onClick={() => addWater(uid, today, s.servingMl, goal)} aria-label={fr ? `Ajouter ${formatL(s.servingMl, lang)}` : `Add ${formatL(s.servingMl, lang)}`}>
          <IconPlus size={16} />{formatL(s.servingMl, lang)}
        </button>
        {s.creatineG > 0 && (
          <button
            type="button"
            className="btn small-text"
            aria-pressed={day?.creatine === true}
            onClick={() => setCreatineTaken(uid, today, !day?.creatine, goal)}
            style={{ height: 30, padding: '0 10px', gap: 4, fontSize: 12, ...(day?.creatine ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : {}) }}
          >
            {day?.creatine && <IconCheck size={12} />}{fr ? 'Créatine' : 'Creatine'}
          </button>
        )}
      </span>
    </section>
  )
}
