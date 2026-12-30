import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { dayKey } from '../lib/water'
import { useMealDay } from '../mealStore'
import { IconChevronRight } from './Icons'
import MealInput from './MealInput'

/** "My meals" on the Today screen: one line to write in, and a link to the calendar, advice and cheaper swaps. */
export default function MealCard() {
  const { uid } = useApp()
  const { lang } = useT()
  const fr = lang === 'fr'
  const today = dayKey()
  const day = useMealDay(uid, today)
  const eaten = (day?.meals ?? []).map((m) => m.text).join(' · ')

  return (
    <section className="card col" style={{ gap: 8, padding: '6px 12px 12px' }}>
      <Link to="/meals" className="row between" style={{ color: 'inherit', textDecoration: 'none', minHeight: 44, gap: 8 }} aria-label={fr ? 'Mes repas : calendrier et conseils' : 'My meals: calendar and advice'}>
        <span className="col grow" style={{ gap: 2, minWidth: 0 }}>
          <span className="label accent">{fr ? 'Mes repas' : 'My meals'}</span>
          {eaten && <span className="small muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{eaten}</span>}
        </span>
        <IconChevronRight size={18} style={{ color: 'var(--text-2)', flexShrink: 0 }} />
      </Link>
      <MealInput day={today} />
    </section>
  )
}
