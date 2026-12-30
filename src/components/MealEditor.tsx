import { useState } from 'react'
import { useT } from '../i18n'
import { getFood, useFoodLibrary, type Food } from '../lib/foods'
import { parseMeal, type Meal } from '../lib/meals'
import FoodPicker from './FoodPicker'
import { IconMinus, IconPlus, IconTrash, IconX } from './Icons'
import { Sheet } from './ui'

/** One piece at a time for small things like eggs, otherwise a sensible number of grams */
const stepOf = (f: Food) => (f.u && f.u >= 5 && f.u < 80 ? f.u : f.p >= 100 ? 25 : f.p >= 30 ? 10 : 5)

/** Fix what the app understood: amounts, missing foods, or remove the meal. Every change saves right away. */
export default function MealEditor({ meal, onChange, onRemove, onClose }: {
  meal: Meal
  onChange: (m: Meal) => void
  onRemove: () => void
  onClose: () => void
}) {
  const { lang } = useT()
  const fr = lang === 'fr'
  useFoodLibrary()
  // Meals from before the list grew: some of the missing words may be known now
  const known = meal.unknown ? parseMeal(meal.unknown.join(', '), lang).items : []
  const set = (food: string, g: number) => onChange({ ...meal, items: meal.items.map((i) => (i.food === food ? { ...i, g } : i)) })
  const add = (more: Meal['items']) => {
    const items = [...meal.items]
    for (const { food, g } of more) {
      const at = items.findIndex((i) => i.food === food)
      if (at < 0) items.push({ food, g })
      else items[at] = { food, g: items[at].g + g }
    }
    onChange({ ...meal, items, unknown: undefined })
  }

  return (
    <Sheet title={fr ? 'Ce repas' : 'This meal'} onClose={onClose}>
      <p style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{meal.text}</p>
      {meal.unknown && (
        <div className="banner row between" style={{ gap: 8 }}>
          <span>{fr ? `Pas reconnu : ${meal.unknown.join(', ')}. Cherche un aliment proche plus bas.` : `Not recognized: ${meal.unknown.join(', ')}. Search for something close below.`}</span>
          <button type="button" className="btn icon ghost" style={{ border: 0, flexShrink: 0 }} aria-label={fr ? 'Ignorer' : 'Ignore'} onClick={() => onChange({ ...meal, unknown: undefined })}><IconX size={18} /></button>
        </div>
      )}
      {known.length > 0 && (
        <button type="button" className="btn" onClick={() => add(known)}><IconPlus size={16} />{fr ? 'Ajouter ' : 'Add '}{known.map((i) => getFood(i.food)?.[lang]).join(', ')}</button>
      )}
      <ul className="list">
        {meal.items.map((it) => {
          const f = getFood(it.food)
          if (!f) return null
          const step = stepOf(f)
          return (
            <li key={it.food} className="row wrap" style={{ gap: 6, padding: '8px 0' }}>
              <span style={{ flex: '1 1 130px', fontWeight: 600, fontSize: 14, overflowWrap: 'anywhere' }}>{f[lang]}</span>
              <span className="row" style={{ gap: 6, marginLeft: 'auto' }}>
                <button type="button" className="btn icon round" style={{ width: 40, height: 40 }} aria-label={`${f[lang]} -${step} g`} disabled={it.g <= step} onClick={() => set(it.food, it.g - step)}><IconMinus size={16} /></button>
                <GramsField value={it.g} label={`${f[lang]} (g)`} onSet={(g) => set(it.food, g)} />
                <button type="button" className="btn icon round" style={{ width: 40, height: 40 }} aria-label={`${f[lang]} +${step} g`} onClick={() => set(it.food, it.g + step)}><IconPlus size={16} /></button>
                <button type="button" className="btn icon ghost" style={{ width: 36, border: 0, color: 'var(--text-2)' }} aria-label={fr ? `Retirer ${f[lang]}` : `Remove ${f[lang]}`} onClick={() => onChange({ ...meal, items: meal.items.filter((i) => i.food !== it.food) })}><IconX size={18} /></button>
              </span>
            </li>
          )
        })}
      </ul>
      <h3 className="label">{fr ? 'Ajouter un aliment' : 'Add a food'}</h3>
      <FoodPicker onPick={(f) => add([{ food: f.k, g: f.p }])} />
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
