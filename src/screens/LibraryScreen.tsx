import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT, type StringKey } from '../i18n'
import { equipmentName, searchExercises, type EquipmentFilter, type Exercise } from '../data/library'
import { ExercisePhoto } from '../components/ExercisePhoto'
import { TabBar } from '../components/ui'
import { IconChevronRight } from '../components/Icons'
import { capitalize, MUSCLE_GROUPS, MUSCLE_NAMES, splitByLevel, type MuscleKey } from '../lib/muscles'
import { tryNew, usedExerciseIds } from '../lib/suggest'
import { useLastSets } from '../store'

const EQUIPMENT: { key: EquipmentFilter; label: StringKey }[] = [
  { key: 'all', label: 'allEquipment' },
  { key: 'machine', label: 'eqMachine' },
  { key: 'cable', label: 'eqCable' },
  { key: 'dumbbell', label: 'eqDumbbell' },
  { key: 'barbell', label: 'eqBarbell' },
  { key: 'bodyweight', label: 'eqBodyweight' },
  { key: 'other', label: 'eqOther' },
]

export default function LibraryScreen() {
  const { uid, library, routines } = useApp()
  const { t, lang } = useT()
  const last = useLastSets(uid)
  const [q, setQ] = useState('')
  const [group, setGroup] = useState<string>('all')
  const [sub, setSub] = useState<string>('all')
  const [equipment, setEquipment] = useState<EquipmentFilter>('all')

  const activeGroup = MUSCLE_GROUPS.find((g) => g.key === group)
  const muscles: MuscleKey[] | undefined = !activeGroup
    ? undefined
    : sub === 'all'
      ? activeGroup.muscles.flatMap((m) => m.keys)
      : activeGroup.muscles.find((m) => m.key === sub)?.keys

  const results = useMemo(() => searchExercises(library, q, { muscles, equipment }), [library, q, muscles, equipment])
  const shown = results.slice(0, 80)
  const suggestions = useMemo(
    () => (last ? tryNew(library, usedExerciseIds(routines, last)) : []),
    [library, routines, last],
  )
  const filtering = q.trim() !== '' || group !== 'all' || equipment !== 'all'

  return (
    <>
      <main className="screen with-tabs">
        <h1 className="display h-lg">{t('library')}</h1>
        <div className="field">
          <label htmlFor="q" className="sr-only">{t('search')}</label>
          <input id="q" className="input" type="search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="chip-row" role="group" aria-label={t('allMuscles')}>
          <button type="button" className="chip-btn" aria-pressed={group === 'all'} onClick={() => { setGroup('all'); setSub('all') }}>{t('allMuscles')}</button>
          {MUSCLE_GROUPS.map((g) => (
            <button key={g.key} type="button" className="chip-btn" aria-pressed={group === g.key} onClick={() => { setGroup(g.key); setSub('all') }}>{g.name[lang]}</button>
          ))}
        </div>
        {activeGroup && activeGroup.muscles.length > 1 && (
          <div className="chip-row" role="group" aria-label={activeGroup.name[lang]}>
            <button type="button" className="chip-btn sub" aria-pressed={sub === 'all'} onClick={() => setSub('all')}>{t('allOf', { name: activeGroup.name[lang].toLowerCase() })}</button>
            {activeGroup.muscles.map((m) => (
              <button key={m.key} type="button" className="chip-btn sub" aria-pressed={sub === m.key} onClick={() => setSub(m.key)}>{m.name[lang]}</button>
            ))}
          </div>
        )}
        <div className="chip-row" role="group" aria-label={t('equipment')}>
          {EQUIPMENT.map((e) => (
            <button key={e.key} type="button" className="chip-btn sub" aria-pressed={equipment === e.key} onClick={() => setEquipment(e.key)}>{t(e.label)}</button>
          ))}
        </div>

        {!filtering && suggestions.length > 0 && (
          <section className="col" style={{ gap: 8 }}>
            <h2 className="label accent">{t('tryNew')}</h2>
            <p className="small muted">{t('tryNewHint')}</p>
            <div className="hscroll">
              {suggestions.map((e) => (
                <Link key={e.id} to={`/exercise/${e.id}`} className="card" style={{ width: 150, flexShrink: 0, padding: 8, textDecoration: 'none', color: 'inherit' }}>
                  <ExercisePhoto exercise={e} size="100%" style={{ height: 120 }} />
                  <p className="small" style={{ fontWeight: 700, marginTop: 8, lineHeight: 1.3 }}>{e.name[lang]}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="small muted">{t('results', { n: results.length })}</p>
        <ul className="list">
          {shown.map((e) => <LibraryRow key={e.id} e={e} lang={lang} />)}
        </ul>
      </main>
      <TabBar />
    </>
  )
}

function LibraryRow({ e, lang }: { e: Exercise; lang: 'en' | 'fr' }) {
  const { main } = splitByLevel(e.muscles)
  return (
    <li>
      <Link to={`/exercise/${e.id}`} className="list-item">
        <ExercisePhoto exercise={e} size={56} />
        <span className="grow">
          <span style={{ display: 'block', fontWeight: 600 }}>{e.name[lang]}</span>
          <span className="small muted">
            {equipmentName(e.equipment, lang)}
            {main.length > 0 && ` · ${capitalize(main.slice(0, 3).map((k) => MUSCLE_NAMES[lang][k]).join(', '))}`}
          </span>
        </span>
        <IconChevronRight size={18} style={{ color: 'var(--text-2)', flexShrink: 0 }} />
      </Link>
    </li>
  )
}
