import { useMemo, useState } from 'react'
import { useT, type StringKey } from '../i18n'
import { equipmentName, searchExercises, type EquipmentFilter, type Exercise } from '../data/library'
import { capitalize, MUSCLE_GROUPS, MUSCLE_NAMES, splitByLevel, type MuscleKey } from '../lib/muscles'

const EQUIPMENT: { key: EquipmentFilter; label: StringKey }[] = [
  { key: 'all', label: 'allEquipment' },
  { key: 'machine', label: 'eqMachine' },
  { key: 'cable', label: 'eqCable' },
  { key: 'dumbbell', label: 'eqDumbbell' },
  { key: 'barbell', label: 'eqBarbell' },
  { key: 'bodyweight', label: 'eqBodyweight' },
  { key: 'other', label: 'eqOther' },
]

const PAGE = 50

/** Search text, muscle group, muscle and equipment filters, shared by the Library and the routine picker. */
export function useExerciseFilter(library: Exercise[]) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState('all')
  const [sub, setSub] = useState('all')
  const [equipment, setEquipment] = useState<EquipmentFilter>('all')

  const activeGroup = MUSCLE_GROUPS.find((g) => g.key === group)
  const muscles = useMemo((): MuscleKey[] | undefined => {
    const g = MUSCLE_GROUPS.find((x) => x.key === group)
    if (!g) return undefined
    return sub === 'all' ? g.muscles.flatMap((m) => m.keys) : g.muscles.find((m) => m.key === sub)?.keys
  }, [group, sub])
  const results = useMemo(() => searchExercises(library, q, { muscles, equipment }), [library, q, muscles, equipment])

  // Show results a page at a time; start over when the filters change
  const [limit, setLimit] = useState(PAGE)
  const [prevResults, setPrevResults] = useState(results)
  if (prevResults !== results) {
    setPrevResults(results)
    setLimit(PAGE)
  }

  return {
    q, setQ, group, sub, equipment, setEquipment, activeGroup, results,
    shown: results.slice(0, limit),
    remaining: Math.max(0, results.length - limit),
    showMore: () => setLimit((n) => n + PAGE),
    pickGroup: (key: string) => { setGroup(key); setSub('all') },
    setSub,
    filtering: q.trim() !== '' || group !== 'all' || equipment !== 'all',
  }
}

export type ExerciseFilter = ReturnType<typeof useExerciseFilter>

export function ExerciseFilters({ f, searchId }: { f: ExerciseFilter; searchId: string }) {
  const { t, lang } = useT()
  const { activeGroup } = f
  return (
    <>
      <div className="field">
        <label htmlFor={searchId} className="sr-only">{t('search')}</label>
        <input id={searchId} className="input" type="search" placeholder={t('search')} value={f.q} onChange={(e) => f.setQ(e.target.value)} />
      </div>
      <div className="chip-row" role="group" aria-label={t('allMuscles')}>
        <button type="button" className="chip-btn" aria-pressed={f.group === 'all'} onClick={() => f.pickGroup('all')}>{t('allMuscles')}</button>
        {MUSCLE_GROUPS.map((g) => (
          <button key={g.key} type="button" className="chip-btn" aria-pressed={f.group === g.key} onClick={() => f.pickGroup(g.key)}>{g.name[lang]}</button>
        ))}
      </div>
      {activeGroup && activeGroup.muscles.length > 1 && (
        <div className="chip-row" role="group" aria-label={activeGroup.name[lang]}>
          <button type="button" className="chip-btn sub" aria-pressed={f.sub === 'all'} onClick={() => f.setSub('all')}>{t('allOf', { name: activeGroup.name[lang].toLowerCase() })}</button>
          {activeGroup.muscles.map((m) => (
            <button key={m.key} type="button" className="chip-btn sub" aria-pressed={f.sub === m.key} onClick={() => f.setSub(m.key)}>{m.name[lang]}</button>
          ))}
        </div>
      )}
      <div className="chip-row" role="group" aria-label={t('equipment')}>
        {EQUIPMENT.map((e) => (
          <button key={e.key} type="button" className="chip-btn sub" aria-pressed={f.equipment === e.key} onClick={() => f.setEquipment(e.key)}>{t(e.label)}</button>
        ))}
      </div>
    </>
  )
}

/** Equipment and main muscles, for the second line of a result row. */
export function exerciseSubtitle(e: Exercise, lang: 'en' | 'fr'): string {
  const { main } = splitByLevel(e.muscles)
  const muscles = main.length > 0 ? ` · ${capitalize(main.slice(0, 3).map((k) => MUSCLE_NAMES[lang][k]).join(', '))}` : ''
  return equipmentName(e.equipment, lang) + muscles
}

export function ShowMoreButton({ f }: { f: ExerciseFilter }) {
  const { lang } = useT()
  if (f.remaining === 0) return null
  const n = Math.min(PAGE, f.remaining)
  return (
    <button type="button" className="btn" onClick={f.showMore}>
      {lang === 'fr' ? `Afficher ${n} de plus (${f.remaining} restants)` : `Show ${n} more (${f.remaining} left)`}
    </button>
  )
}
