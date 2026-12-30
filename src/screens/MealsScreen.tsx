import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useBodyEntries } from '../bodyStore'
import FoodPicker from '../components/FoodPicker'
import MealEditor from '../components/MealEditor'
import MealInput from '../components/MealInput'
import MonthCalendar from '../components/MonthCalendar'
import { Bar, Loading, Sheet } from '../components/ui'
import { IconCheck, IconChevronLeft, IconChevronRight, IconX } from '../components/Icons'
import { useT, type Lang } from '../i18n'
import { allFoods, getFood, useFoodLibrary, type Food } from '../lib/foods'
import { average, DEFAULT_WEIGHT_KG, formatAmount, gapsFor, NUTRIENTS, swapsFor, targetsFor, totals, type Gap } from '../lib/meals'
import { capitalize } from '../lib/muscles'
import { dayKey, lastDays } from '../lib/water'
import { addFood, removeMeal, updateMeal, useMealDays } from '../mealStore'
import { updateProfile } from '../store'

const S = {
  title: { en: 'My meals', fr: 'Mes repas' },
  browse: { en: 'Or pick from {n} foods', fr: 'Ou choisis parmi {n} aliments' },
  pick: { en: 'All foods', fr: 'Tous les aliments' },
  calendar: { en: 'Calendar', fr: 'Calendrier' },
  add: { en: 'What to add', fr: 'À ajouter' },
  cheap: { en: 'Cheaper', fr: 'Moins cher' },
  today: { en: 'Today', fr: 'Aujourd’hui' },
  week: { en: 'Last 7 days', fr: '7 derniers jours' },
  nothing: { en: 'Nothing written for this day.', fr: 'Rien de noté ce jour-là.' },
  first: { en: 'Write what you ate above, and the foods that would complete it show up here.', fr: 'Écris ce que tu as mangé au-dessus : les aliments qui complètent apparaissent ici.' },
  soFar: { en: 'So far today', fr: 'Pour l’instant aujourd’hui' },
  avg: { en: 'Average per day ({n} days with meals, before today)', fr: 'Moyenne par jour ({n} jours notés, avant aujourd’hui)' },
  avg1: { en: 'Per day (1 day with meals)', fr: 'Par jour (1 jour noté)' },
  goodToAdd: { en: 'Good to add', fr: 'Bien à ajouter' },
  left: { en: '{n} to go', fr: 'encore {n}' },
  allGood: { en: 'You’re at 90% or more of every daily amount.', fr: 'Tu es à 90 % ou plus de chaque apport du jour.' },
  hide: { en: 'I don’t eat {f}', fr: 'Je ne mange pas {f}' },
  hidden: { en: 'Never suggested: {f}', fr: 'Jamais proposés : {f}' },
  unhide: { en: 'Show them again', fr: 'Les proposer à nouveau' },
  weight: { en: 'Protein is based on {w} kg because no weight is saved.', fr: 'Protéines calculées pour {w} kg car aucun poids n’est enregistré.' },
  addWeight: { en: 'Add your weight', fr: 'Ajouter ton poids' },
  swaps: { en: 'Swap for something cheaper', fr: 'Remplacer par moins cher' },
  swapsEx: { en: 'Examples; your own foods show up here once you write meals.', fr: 'Exemples ; tes propres aliments apparaissent ici dès que tu notes des repas.' },
  insteadOf: { en: 'Instead of', fr: 'Au lieu de' },
  noSwaps: { en: 'Nothing you ate in the last 7 days has a cheaper swap in the list.', fr: 'Rien de ce que tu as mangé ces 7 derniers jours n’a d’alternative moins chère dans la liste.' },
  cheapFor: { en: 'Low-cost foods for what’s missing (last 7 days)', fr: 'Aliments peu chers pour ce qui manque (7 derniers jours)' },
  notes: { en: 'How this works and sources', fr: 'Comment ça marche et sources' },
  how: {
    en: 'The app looks up your words in a built-in list of about 3,800 foods and counts a typical portion unless you write an amount ("200 g rice", "2 eggs"). Pasta, rice and legumes are counted cooked. Tap a meal in the calendar to correct it. The totals are estimates: brand products are counted as the generic food of the same type, and a value missing in the Ciqual table is filled with the median of similar foods.',
    fr: 'L’app cherche tes mots dans une liste intégrée d’environ 3 800 aliments et compte une portion courante, sauf si tu écris une quantité (« 200 g de riz », « 2 œufs »). Pâtes, riz et légumes secs sont comptés cuits. Touche un repas dans le calendrier pour le corriger. Les totaux sont des estimations : un produit de marque est compté comme l’aliment générique du même type, et une valeur absente de la table Ciqual est remplacée par la médiane d’aliments proches.',
  },
  refs: {
    en: 'Daily amounts are EFSA references for adult women: fiber 25 g, iron 16 mg, calcium 950 mg, magnesium 300 mg, vitamin C 95 mg, omega-3 (EPA + DHA) 250 mg. Carbs (225 g) and fats (44 g) are the low end of EFSA’s ranges for 2,000 kcal. Protein is 1.4 g per kg of body weight, the low end for people who train. Omega-3 only shows over 7 days because oily fish once or twice a week covers it. For a medical question such as low iron, ask a doctor or dietitian.',
    fr: 'Les apports par jour sont les références de l’EFSA pour les femmes adultes : fibres 25 g, fer 16 mg, calcium 950 mg, magnésium 300 mg, vitamine C 95 mg, oméga-3 (EPA + DHA) 250 mg. Glucides (225 g) et lipides (44 g) sont le bas des fourchettes de l’EFSA pour 2 000 kcal. Protéines : 1,4 g par kg de poids, le bas de la fourchette pour les personnes qui s’entraînent. Les oméga-3 n’apparaissent que sur 7 jours, car un poisson gras une à deux fois par semaine suffit. Pour une question médicale comme un manque de fer, demande à un médecin ou à un diététicien.',
  },
  prices: {
    en: 'The app has no live prices. The cheaper options follow typical French supermarket prices and general shopping sense, so compare the price per kg on the shelf label.',
    fr: 'L’app n’a pas les prix en direct. Les options moins chères suivent des prix courants en supermarché en France et le bon sens : compare le prix au kilo sur l’étiquette.',
  },
} satisfies Record<string, Record<Lang, string>>

const SOURCES = [
  { label: 'Ciqual 2025 (Anses)', url: 'https://ciqual.anses.fr' },
  { label: 'USDA FoodData Central', url: 'https://fdc.nal.usda.gov' },
  { label: 'EFSA: carbs, fiber', url: 'https://www.efsa.europa.eu/en/press/news/nda100326' },
  { label: 'EFSA: fats', url: 'https://www.efsa.europa.eu/en/press/news/nda090805' },
  { label: 'EFSA: iron', url: 'https://www.efsa.europa.eu/en/efsajournal/pub/4254' },
  { label: 'EFSA: calcium', url: 'https://www.efsa.europa.eu/sites/default/files/consultation/150114.pdf' },
  { label: 'EFSA: magnesium', url: 'https://www.efsa.europa.eu/en/press/news/150728' },
  { label: 'EFSA: vitamin C', url: 'https://core.ac.uk/download/18494392.pdf' },
  { label: 'EFSA: omega-3', url: 'https://www.efsa.europa.eu/en/press/news/120727' },
  { label: 'ISSN: protein', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5477153/' },
  { label: 'Prix: protéines', url: 'https://www.lefrugalisme.com/proteines-pas-cheres-petit-budget/' },
  { label: 'Prix: FranceAgriMer via crompa.fr', url: 'https://crompa.fr/prix' },
]

/** Shown before she has written anything */
const EXAMPLE_SWAPS = ['salmon', 'chicken-breast', 'almonds', 'berries', 'skyr']
type Tab = 'calendar' | 'add' | 'cheap'

/** "2 (100 g)" for things she counts, "150 g" otherwise */
function portion(f: Food, g = f.p): string {
  const n = f.u ? g / f.u : 0
  return n >= 1 && Number.isInteger(n) && f.u !== f.p ? `${n} (${g}\u00a0g)` : `${g}\u00a0g`
}

export default function MealsScreen() {
  const { uid, profile } = useApp()
  const { lang } = useT()
  const navigate = useNavigate()
  const today = dayKey()
  const weekKeys = lastDays(7)
  const [tab, setTab] = useState<Tab>('calendar')
  const [span, setSpan] = useState<'today' | 'week'>('today')
  const [selected, setSelected] = useState(today)
  const [month, setMonth] = useState(`${today.slice(0, 8)}01`)
  const [editing, setEditing] = useState<string | null>(null)
  const days = useMealDays(uid, month < weekKeys[0] ? month : weekKeys[0])
  const body = useBodyEntries(uid)
  const [browsing, setBrowsing] = useState(false)
  useFoodLibrary()

  if (!days) return <Loading />

  const tr = (k: keyof typeof S, v: Record<string, string | number> = {}) =>
    Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, String(b)), S[k][lang] as string)
  const itemsOn = (d: string) => (days.get(d)?.meals ?? []).flatMap((m) => m.items)
  const dayName = (d: string) => (d === today ? tr('today') : capitalize(new Date(`${d}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })))

  const count = allFoods().length.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')
  const weight = body?.find((b) => b.weight)?.weight
  const targets = targetsFor(weight)
  const hidden = profile.hiddenFoods ?? []
  const nameOf = (k: string) => getFood(k)?.[lang] ?? k
  const hide = (k: string) => updateProfile(uid, { hiddenFoods: [...hidden, k] })

  // Today is still going, so the 7-day average only uses finished days when there are any
  const before = weekKeys.filter((d) => d !== today && itemsOn(d).length)
  const weekDays = (before.length ? before : [today]).map(itemsOn)
  const weekHave = average(weekDays)
  const weekFoods = [...weekKeys].reverse().flatMap((d) => itemsOn(d).map((i) => i.food))
  const hasToday = itemsOn(today).length > 0
  const hasWeek = weekFoods.length > 0

  const inputDay = tab === 'calendar' ? selected : today
  const meals = days.get(selected)?.meals ?? []
  const open = meals.find((m) => m.id === editing)

  const isWeek = span === 'week'
  const have = isWeek ? weekHave : totals(itemsOn(today))
  const gaps = gapsFor(have, targets, { week: isWeek, eaten: isWeek ? [] : itemsOn(today).map((i) => i.food), hidden })
  const swaps = swapsFor(hasWeek ? weekFoods : EXAMPLE_SWAPS, hidden).slice(0, 6)
  const cheapGaps = hasWeek ? gapsFor(weekHave, targets, { week: true, hidden, cheapOnly: true, count: 4 }) : []

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label={lang === 'fr' ? 'Retour' : 'Back'} onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <h1 className="display h-lg">{tr('title')}</h1>

      <div className="col" style={{ gap: 6 }}>
        <p className="label">{dayName(inputDay)}</p>
        <MealInput key={inputDay} day={inputDay} />
        <button type="button" className="link-btn small" style={{ alignSelf: 'flex-start', color: 'var(--accent)' }} onClick={() => setBrowsing(true)}>{tr('browse', { n: count })}</button>
      </div>

      <div className="seg" role="group" aria-label={tr('title')}>
        {(['calendar', 'add', 'cheap'] as const).map((k) => (
          <button key={k} type="button" aria-pressed={tab === k} style={{ padding: '0 4px', fontSize: 14 }} onClick={() => setTab(k)}>{tr(k)}</button>
        ))}
      </div>

      {tab === 'calendar' && (
        <>
          <MonthCalendar marked={new Set(days.keys())} lang={lang} selected={selected} onSelect={setSelected} onMonth={setMonth} />
          <section className="col" style={{ gap: 6 }}>
            <h2 className="label">{dayName(selected)}</h2>
            {meals.length === 0 && <p className="small muted">{tr('nothing')}</p>}
            <ul className="list">
              {meals.map((m) => (
                <li key={m.id}>
                  <button type="button" className="list-item" onClick={() => setEditing(m.id)}>
                    <span className="grow">
                      <span style={{ display: 'block', fontWeight: 600, overflowWrap: 'anywhere' }}>{m.text}</span>
                      <span className="small muted">
                        {m.items.map((i) => { const f = getFood(i.food); return f && `${f[lang]} ${portion(f, i.g)}` }).filter(Boolean).join(', ')}
                        {m.unknown && <span style={{ color: '#FFB547' }}>{m.items.length > 0 && ' · '}{lang === 'fr' ? 'Pas reconnu : ' : 'Not recognized: '}{m.unknown.join(', ')}</span>}
                      </span>
                    </span>
                    <IconChevronRight size={18} style={{ color: 'var(--text-2)', flexShrink: 0 }} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {tab === 'add' && (
        <>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="chip-btn" aria-pressed={!isWeek} onClick={() => setSpan('today')}>{tr('today')}</button>
            <button type="button" className="chip-btn" aria-pressed={isWeek} onClick={() => setSpan('week')}>{tr('week')}</button>
          </div>
          {!(isWeek ? hasWeek : hasToday) ? <p className="muted">{tr('first')}</p> : (
            <>
              <section className="col" style={{ gap: 8 }}>
                <h2 className="label">{tr('goodToAdd')}</h2>
                {gaps.length === 0 && <p className="banner">{tr('allGood')}</p>}
                {gaps.map((g) => <GapCard key={g.nutrient.key} gap={g} lang={lang} left={tr('left', { n: formatAmount(g.missing, g.nutrient.unit, lang) })} hideLabel={(f) => tr('hide', { f })} onHide={hide} />)}
              </section>
              <section className="card col" style={{ gap: 12 }}>
                <h2 className="label">{!isWeek ? tr('soFar') : weekDays.length === 1 ? tr('avg1') : tr('avg', { n: weekDays.length })}</h2>
                {NUTRIENTS.map((n, i) => (isWeek || !n.weekly) && (
                  <div key={n.key} className="col" style={{ gap: 5 }}>
                    <div className="row between small">
                      <span className="row" style={{ gap: 5, fontWeight: 600 }}>{n.name[lang]}{have[i] >= targets[i] * 0.9 && <IconCheck size={14} style={{ color: 'var(--accent)' }} />}</span>
                      <span className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{formatAmount(have[i], n.unit, lang)} / {formatAmount(targets[i], n.unit, lang)}</span>
                    </div>
                    <Bar value={have[i] / targets[i]} />
                  </div>
                ))}
                {body && !weight && (
                  <p className="small muted">{tr('weight', { w: DEFAULT_WEIGHT_KG })} <Link to="/body">{tr('addWeight')}</Link></p>
                )}
              </section>
            </>
          )}
        </>
      )}

      {tab === 'cheap' && (
        <>
          <section className="col" style={{ gap: 8 }}>
            <h2 className="label">{tr('swaps')}</h2>
            {!hasWeek && <p className="small muted">{tr('swapsEx')}</p>}
            {swaps.length === 0 && <p className="small muted">{tr('noSwaps')}</p>}
            {swaps.map((s) => (
              <div key={s.from.k} className="card col" style={{ gap: 6 }}>
                <p className="row between small muted" style={{ gap: 8 }}>
                  <span>{tr('insteadOf')} {s.from[lang]} ({portion(s.from)})</span>
                  <span style={{ flexShrink: 0 }}>{s.nutrient.name[lang]} {formatAmount(s.fromGives, s.nutrient.unit, lang)}</span>
                </p>
                {s.to.map((x) => (
                  <p key={x.food.k} className="row between" style={{ gap: 8 }}>
                    <span style={{ fontWeight: 700 }}>{x.food[lang]} <span className="small muted" style={{ fontWeight: 400 }}>{portion(x.food)}</span></span>
                    <span className="small" style={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>{formatAmount(x.adds, s.nutrient.unit, lang)}</span>
                  </p>
                ))}
              </div>
            ))}
          </section>
          {cheapGaps.length > 0 && (
            <section className="col" style={{ gap: 8 }}>
              <h2 className="label">{tr('cheapFor')}</h2>
              {cheapGaps.map((g) => <GapCard key={g.nutrient.key} gap={g} lang={lang} left={tr('left', { n: formatAmount(g.missing, g.nutrient.unit, lang) })} hideLabel={(f) => tr('hide', { f })} onHide={hide} />)}
            </section>
          )}
        </>
      )}

      {tab !== 'calendar' && hidden.length > 0 && (
        <p className="small muted">
          {tr('hidden', { f: hidden.map(nameOf).join(', ') })}{' '}
          <button type="button" className="link-btn small" style={{ minHeight: 0, color: 'var(--accent)' }} onClick={() => updateProfile(uid, { hiddenFoods: [] })}>{tr('unhide')}</button>
        </p>
      )}

      <details className="small muted" style={{ lineHeight: 1.5 }}>
        <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', cursor: 'pointer', textDecoration: 'underline' }}>{tr('notes')}</summary>
        <div className="col" style={{ gap: 8 }}>
          <p>{tr('how')}</p>
          <p>{tr('refs')}</p>
          <p>{tr('prices')}</p>
          <p>
            {SOURCES.map((src, i) => (
              <span key={src.url}>{i > 0 && ' · '}<a href={src.url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{src.label}</a></span>
            ))}
          </p>
        </div>
      </details>

      {browsing && (
        <Sheet title={tr('pick')} onClose={() => setBrowsing(false)}>
          <FoodPicker onPick={(f) => { addFood(uid, inputDay, f[lang], { food: f.k, g: f.p }); setBrowsing(false) }} />
        </Sheet>
      )}

      {open && (
        <MealEditor
          meal={open}
          onChange={(m) => updateMeal(uid, selected, m)}
          onRemove={() => { setEditing(null); removeMeal(uid, selected, open.id) }}
          onClose={() => setEditing(null)}
        />
      )}
    </main>
  )
}

function GapCard({ gap, lang, left, hideLabel, onHide }: { gap: Gap; lang: Lang; left: string; hideLabel: (food: string) => string; onHide: (key: string) => void }) {
  return (
    <div className="card col" style={{ gap: 4, padding: '12px 8px 8px 16px' }}>
      <div className="row between" style={{ paddingRight: 8 }}>
        <span style={{ fontWeight: 700 }}>{gap.nutrient.name[lang]}</span>
        <span className="small muted">{left}</span>
      </div>
      {gap.foods.map(({ food, adds }) => (
        <div key={food.k} className="row" style={{ gap: 8 }}>
          <span className="grow">{food[lang]} <span className="small muted">{portion(food)}</span></span>
          <span className="small" style={{ color: 'var(--accent)', fontWeight: 700, flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>+{formatAmount(adds, gap.nutrient.unit, lang)}</span>
          <button type="button" className="btn icon ghost" style={{ width: 36, height: 40, border: 0, color: 'var(--text-2)', flexShrink: 0 }} aria-label={hideLabel(food[lang])} onClick={() => onHide(food.k)}><IconX size={15} /></button>
        </div>
      ))}
    </div>
  )
}
