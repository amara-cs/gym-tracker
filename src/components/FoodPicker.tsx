import { useDeferredValue, useMemo, useState } from 'react'
import { useT, type Lang } from '../i18n'
import { searchFoods, useFoodLibrary, type Food } from '../lib/foods'
import { IconPlus } from './Icons'

const GROUPS: [key: string, name: Record<Lang, string>][] = [
  ['protein', { en: 'Meat, eggs, plant protein', fr: 'Viande, œufs, protéines végétales' }],
  ['fish', { en: 'Fish, seafood', fr: 'Poisson, fruits de mer' }],
  ['dish', { en: 'Dishes', fr: 'Plats' }],
  ['starch', { en: 'Bread, pasta, rice, cereal', fr: 'Pain, pâtes, riz, céréales' }],
  ['legume', { en: 'Legumes', fr: 'Légumes secs' }],
  ['veg', { en: 'Vegetables', fr: 'Légumes' }],
  ['fruit', { en: 'Fruit', fr: 'Fruits' }],
  ['dairy', { en: 'Milk, yogurt, cheese', fr: 'Lait, yaourts, fromages' }],
  ['fat', { en: 'Nuts, oils, butter', fr: 'Noix, huiles, beurre' }],
  ['snack', { en: 'Snacks', fr: 'Apéritif' }],
  ['sweet', { en: 'Sweets, cakes', fr: 'Sucré, gâteaux' }],
  ['drink', { en: 'Drinks', fr: 'Boissons' }],
  ['sauce', { en: 'Sauces, spices', fr: 'Sauces, épices' }],
]
const PAGE = 30

/** Search or browse every food by type. Tapping one adds a typical portion. */
export default function FoodPicker({ onPick }: { onPick: (f: Food) => void }) {
  const { lang } = useT()
  const fr = lang === 'fr'
  const loaded = useFoodLibrary()
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('')
  const [shown, setShown] = useState(PAGE)
  const query = useDeferredValue(q.trim())
  const found = useMemo(() => (query || group ? searchFoods(query, lang, group || undefined) : []), [query, group, lang, loaded])
  const reset = () => setShown(PAGE)

  return (
    <div className="col" style={{ gap: 10 }}>
      <input className="input" value={q} placeholder={fr ? 'Chercher un aliment' : 'Search for a food'} aria-label={fr ? 'Chercher un aliment' : 'Search for a food'} autoComplete="off" enterKeyHint="search" onChange={(e) => { setQ(e.target.value); reset() }} />
      <div className="chip-row" role="group" aria-label={fr ? 'Type d’aliment' : 'Type of food'}>
        {GROUPS.map(([k, name]) => (
          <button key={k} type="button" className="chip-btn sub" aria-pressed={group === k} onClick={() => { setGroup(group === k ? '' : k); reset() }}>{name[lang]}</button>
        ))}
      </div>
      {(query || group) && (
        <ul className="list">
          {found.slice(0, shown).map((f) => (
            <li key={f.k}>
              <button type="button" className="list-item" style={{ minHeight: 48 }} onClick={() => { onPick(f); setQ(''); setGroup(''); reset() }}>
                <span className="grow" style={{ overflowWrap: 'anywhere' }}>{f[lang]}</span><span className="small muted" style={{ flexShrink: 0 }}>{f.p}&nbsp;g</span><IconPlus size={16} style={{ flexShrink: 0 }} />
              </button>
            </li>
          ))}
          {found.length === 0 && <li className="small muted" style={{ padding: '10px 0' }}>{fr ? 'Rien trouvé. Essaie un mot plus simple.' : 'Nothing found. Try a simpler word.'}</li>}
        </ul>
      )}
      {found.length > shown && (
        <button type="button" className="btn" onClick={() => setShown(shown + PAGE)}>{fr ? `Voir plus (${found.length - shown})` : `Show more (${found.length - shown})`}</button>
      )}
    </div>
  )
}
