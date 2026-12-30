import { useState } from 'react'
import { useT } from '../i18n'
import { getFood, searchFoods, type Food, type Meal } from '../lib/meals'
import { IconMinus, IconPlus, IconTrash, IconX } from './Icons'
import { Sheet } from './ui'

/** One piece at a time for small things like eggs, otherwise a sensible number of grams */
const stepOf = (f: Food) => (f.u && f.u < 80 ? f.u : f.p >= 100 ? 25 : f.p >= 30 ? 10 : 5)

/** Fix what the app understood: amounts, missing foods, or remove the meal. Every change saves right away. */
export default function MealEditor({ meal, onChange, onRemove, onClose }: {
  meal: Meal
  onChange: (m: Meal) => void
  onRemove: () => void
  onClose: () => void
}) {
  const { lang } = useT()
  const fr = lang === 'fr'
  const [q, setQ] = useState('')
  const set = (food: string, g: number) => onChange({ ...meal, items: meal.items.map((i) => (i.food === food ? { ...i, g } : i)) })
  const add = (f: Food) => {
    const items = meal.items.some((i) => i.food === f.k)
      ? meal.items.map((i) => (i.food === f.k ? { ...i, g: i.g + f.p } : i))
      : [...meal.items, { food: f.k, g: f.p }]
    onChange({ ...meal, items, unknown: undefined })
    setQ('')
  }
  const results = q.trim() ? searchFoods(q, lang).slice(0, 8) : []

  return (
    <Sheet title={fr ? 'Ce repas' : 'This meal'} onClose={onClose}>
      <p style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{meal.text}</p>
      {meal.unknown && (
        <div className="banner row between" style={{ gap: 8 }}>
          <span>{fr ? `Pas reconnu : ${meal.unknown.join(', ')}. Cherche un aliment proche plus bas.` : `Not recognized: ${meal.unknown.join(', ')}. Search for something close below.`}</span>
          <button type="button" className="btn icon ghost" style={{ border: 0, flexShrink: 0 }} aria-label={fr ? 'Ignorer' : 'Ignore'} onClick={() => onChange({ ...meal, unknown: undefined })}><IconX size={18} /></button>
        </div>
      )}
      <ul className="list">
        {meal.items.map((it) => {
          const f = getFood(it.food)
          if (!f) return null
          const step = stepOf(f)
          return (
            <li key={it.food} className="row" style={{ gap: 6, padding: '8px 0' }}>
              <span className="grow" style={{ fontWeight: 600, fontSize: 14 }}>{f[lang]}</span>
              <button type="button" className="btn icon round" style={{ width: 40, height: 40 }} aria-label={`${f[lang]} -${step} g`} disabled={it.g <= step} onClick={() => set(it.food, it.g - step)}><IconMinus size={16} /></button>
              <GramsField value={it.g} label={`${f[lang]} (g)`} onSet={(g) => set(it.food, g)} />
              <button type="button" className="btn icon round" style={{ width: 40, height: 40 }} aria-label={`${f[lang]} +${step} g`} onClick={() => set(it.food, it.g + step)}><IconPlus size={16} /></button>
              <button type="button" className="btn icon ghost" style={{ width: 36, border: 0, color: 'var(--text-2)' }} aria-label={fr ? `Retirer ${f[lang]}` : `Remove ${f[lang]}`} onClick={() => onChange({ ...meal, items: meal.items.filter((i) => i.food !== it.food) })}><IconX size={18} /></button>
            </li>
          )
        })}
      </ul>
      <input className="input" value={q} placeholder={fr ? 'Ajouter un aliment' : 'Add a food'} aria-label={fr ? 'Ajouter un aliment' : 'Add a food'} autoComplete="off" onChange={(e) => setQ(e.target.value)} />
      {q.trim() && (
        <ul className="list">
          {results.map((f) => (
            <li key={f.k}>
              <button type="button" className="list-item" style={{ minHeight: 48 }} onClick={() => add(f)}>
                <span className="grow">{f[lang]}</span><span className="small muted">{f.p} g</span><IconPlus size={16} />
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="small muted" style={{ padding: '10px 0' }}>{fr ? 'Rien trouvé. Essaie un mot plus simple.' : 'Nothing found. Try a simpler word.'}</li>}
        </ul>
      )}
      <button type="button" className="btn danger" onClick={onRemove}><IconTrash size={18} />{fr ? 'Supprimer ce repas' : 'Delete this meal'}</button>
    </Sheet>
  )
}

function GramsField({ value, label, onSet }: { value: number; label: string; onSet: (g: number) => void }) {
  const [text, setText] = useState<string | null>(null)
  const commit = () => {
    const n = Math.round(parseFloat((text ?? '').replace(',', '.')))
    if (n > 0) onSet(Math.min(3000, n))
    setText(null)
  }
  return (
    <span className="row" style={{ gap: 2 }}>
      <input
        className="input"
        style={{ width: 52, height: 40, padding: 0, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}
        inputMode="numeric"
        enterKeyHint="done"
        aria-label={label}
        value={text ?? String(value)}
        onFocus={(e) => { const el = e.target; setText(String(value)); requestAnimationFrame(() => el.select()) }}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
      />
      <span className="small muted">g</span>
    </span>
  )
}
