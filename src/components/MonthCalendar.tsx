import { useState } from 'react'
import type { Lang } from '../i18n'
import { dayKey } from '../lib/water'

/** One month at a time, with marked days filled in. With `onSelect`, past days and today can be tapped. */
export default function MonthCalendar({ marked, lang, selected, onSelect, onMonth }: {
  /** Day keys (YYYY-MM-DD) to fill in */
  marked: Set<string>
  lang: Lang
  selected?: string
  onSelect?: (day: string) => void
  /** Called with the first day of the month being shown */
  onMonth?: (firstDay: string) => void
}) {
  const [offset, setOffset] = useState(0)
  const now = new Date()
  const today = dayKey()
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const lead = (month.getDay() + 6) % 7
  const prefix = dayKey(month.getTime()).slice(0, 8)
  const count = [...marked].filter((d) => d.startsWith(prefix)).length
  const weekdays = lang === 'fr' ? ['L', 'M', 'M', 'J', 'V', 'S', 'D'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const title = month.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { month: 'long', year: 'numeric' })
  const move = (by: number) => {
    setOffset(offset + by)
    onMonth?.(dayKey(new Date(now.getFullYear(), now.getMonth() + offset + by, 1).getTime()))
  }

  return (
    <div className="card col" style={{ gap: 8 }}>
      <div className="row between">
        <button type="button" className="btn icon ghost" style={{ border: 0 }} aria-label={lang === 'fr' ? 'Mois précédent' : 'Previous month'} onClick={() => move(-1)}>‹</button>
        <span style={{ fontWeight: 700, textTransform: 'capitalize' }}>{title} · {count}</span>
        <button type="button" className="btn icon ghost" style={{ border: 0 }} aria-label={lang === 'fr' ? 'Mois suivant' : 'Next month'} disabled={offset >= 0} onClick={() => move(1)}>›</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4, textAlign: 'center' }}>
        {weekdays.map((d, i) => <span key={i} className="small muted">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = i + 1
          const key = `${prefix}${String(d).padStart(2, '0')}`
          const on = marked.has(key)
          const isToday = key === today
          const style = {
            height: onSelect ? 40 : 34, padding: 0, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13,
            background: on ? 'var(--accent)' : 'transparent', color: on ? 'var(--on-accent)' : isToday ? 'var(--text)' : 'var(--text-2)',
            fontWeight: on || isToday ? 700 : 400, border: isToday && !on ? '1.5px solid var(--line-strong)' : '0',
            ...(key === selected ? { outline: '2px solid var(--text)', outlineOffset: 1 } : {}),
          }
          return onSelect ? (
            <button key={d} type="button" style={{ ...style, opacity: key > today ? 0.35 : 1 }} disabled={key > today} aria-pressed={key === selected} aria-label={new Date(`${key}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })} onClick={() => onSelect(key)}>{d}</button>
          ) : (
            <span key={d} style={style}>{d}</span>
          )
        })}
      </div>
    </div>
  )
}
