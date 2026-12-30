import { useEffect, useState } from 'react'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getFood, useFoodLibrary } from '../lib/foods'
import type { Meal } from '../lib/meals'
import { addMeal } from '../mealStore'
import { IconPlus } from './Icons'

/** One line to type a meal in, like "chicken and pasta". Says what it understood right after saving. */
export default function MealInput({ day, label }: { day: string; label?: string }) {
  const { uid } = useApp()
  const { lang } = useT()
  const fr = lang === 'fr'
  const [text, setText] = useState('')
  const [saved, setSaved] = useState<Meal | null>(null)
  useFoodLibrary()

  useEffect(() => {
    if (!saved) return
    const id = setTimeout(() => setSaved(null), 6000)
    return () => clearTimeout(id)
  }, [saved])

  const add = () => {
    if (!text.trim()) return
    addMeal(uid, day, text, lang).then(setSaved)
    setText('')
  }
  const names = saved?.items.map((i) => getFood(i.food)?.[lang]).filter(Boolean).join(', ')
  const placeholder = fr ? 'ex. poulet et pâtes' : 'e.g. chicken and pasta'

  return (
    <div className="col" style={{ gap: 6 }}>
      <form className="row" style={{ gap: 8 }} onSubmit={(e) => { e.preventDefault(); add() }}>
        <input
          className="input grow"
          style={{ width: '100%', background: 'var(--surface-2)' }}
          value={text}
          placeholder={placeholder}
          aria-label={label ?? (fr ? 'Ce que tu as mangé' : 'What you ate')}
          enterKeyHint="done"
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn icon" style={{ width: 48, height: 48, flexShrink: 0, background: text.trim() ? 'var(--accent)' : 'var(--surface-2)', color: text.trim() ? 'var(--on-accent)' : 'var(--text-2)', border: 0 }} aria-label={fr ? 'Ajouter ce repas' : 'Add this meal'}>
          <IconPlus size={20} />
        </button>
      </form>
      {saved && (
        <p className="small" role="status">
          {names && <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{fr ? 'Noté : ' : 'Saved: '}{names}. </span>}
          {saved.unknown && <span className="muted">{fr ? 'Pas reconnu : ' : 'Not recognized: '}{saved.unknown.join(', ')}.</span>}
          {!names && !saved.unknown && <span className="muted">{fr ? 'Noté, rien à compter.' : 'Saved, nothing to count.'}</span>}
        </p>
      )}
    </div>
  )
}
