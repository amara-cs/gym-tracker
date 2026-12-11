import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getExercise } from '../data/library'
import { DEFAULT_REST_SEC, type RoutineExercise } from '../data/programs'
import { Sheet } from '../components/ui'
import { ExercisePhoto } from '../components/ExercisePhoto'
import { ExerciseFilters, exerciseSubtitle, ShowMoreButton, useExerciseFilter } from '../components/ExerciseFilters'
import { IconCheck, IconChevronDown, IconChevronLeft, IconPlus, IconTrash } from '../components/Icons'
import { deleteRoutine, saveRoutine } from '../store'

function NumField({ label, value, onChange, min = 1, max = 600 }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number }) {
  // While she types, keep her text as is (it may be empty or below the minimum for a moment);
  // pass on any valid number right away, and settle the final value when she leaves the field
  const [text, setText] = useState<string | null>(null)
  const settle = () => {
    const n = parseInt(text ?? '', 10)
    if (!Number.isNaN(n)) onChange(Math.max(min, Math.min(max, n)))
    setText(null)
  }
  return (
    <label className="field" style={{ flex: 1, minWidth: 0 }}>
      <span className="small muted">{label}</span>
      <input
        className="input"
        style={{ height: 44, padding: '0 8px', textAlign: 'center' }}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        enterKeyHint="done"
        value={text ?? String(value)}
        onFocus={(e) => { const el = e.target; setText(String(value)); requestAnimationFrame(() => el.select()) }}
        onChange={(e) => {
          const t = e.target.value.replace(/[^0-9]/g, '')
          setText(t)
          const n = parseInt(t, 10)
          if (!Number.isNaN(n) && n >= min && n <= max) onChange(n)
        }}
        onBlur={settle}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
      />
    </label>
  )
}

export default function RoutineEditScreen() {
  const { id } = useParams()
  const { uid, profile, routines, library } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const existing = id && id !== 'new' ? routines.find((r) => r.id === id) : undefined
  const [name, setName] = useState(existing?.name ?? '')
  const [items, setItems] = useState<RoutineExercise[]>(existing?.exercises ?? [])
  const [picking, setPicking] = useState(false)
  // Filters live here so the chosen muscle stays selected the next time she adds an exercise
  const f = useExerciseFilter(library)
  const inRoutine = new Set(items.map((it) => it.exerciseId))

  const update = (i: number, patch: Partial<RoutineExercise>) => setItems(items.map((it, j) => (j === i ? { ...it, ...patch } : it)))
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    setItems(next)
  }
  const save = () => {
    saveRoutine(uid, { id: existing?.id, name: name.trim() || t('newRoutine'), exercises: items, createdAt: existing?.createdAt ?? Date.now() }, profile)
    navigate(-1)
  }
  const remove = () => {
    if (!existing || !window.confirm(`${t('deleteRoutine')}?`)) return
    deleteRoutine(uid, existing.id, profile)
    navigate(-1)
  }

  return (
    <main className="screen">
      <div className="row between">
        <button type="button" className="btn icon round" aria-label={t('cancel')} onClick={() => navigate(-1)}><IconChevronLeft /></button>
        <button type="button" className="btn" style={{ background: 'var(--accent)', color: 'var(--on-accent)', border: 0 }} onClick={save}>{t('save')}</button>
      </div>
      <div className="field">
        <label htmlFor="rname">{t('routineName')}</label>
        <input id="rname" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('newRoutine')} />
      </div>

      <ul className="col" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 10 }}>
        {items.map((it, i) => (
          <li key={`${it.exerciseId}-${i}`} className="card col" style={{ gap: 10 }}>
            <div className="row between">
              <ExercisePhoto exercise={getExercise(it.exerciseId)} size={56} />
              <span style={{ fontWeight: 700 }} className="grow">{getExercise(it.exerciseId)?.name[lang] ?? it.exerciseId}</span>
              <button type="button" className="btn icon ghost" style={{ border: 0 }} aria-label={t('moveUp')} disabled={i === 0} onClick={() => move(i, -1)}><IconChevronDown size={18} style={{ transform: 'rotate(180deg)' }} /></button>
              <button type="button" className="btn icon ghost" style={{ border: 0 }} aria-label={t('moveDown')} disabled={i === items.length - 1} onClick={() => move(i, 1)}><IconChevronDown size={18} /></button>
              <button type="button" className="btn icon ghost" style={{ border: 0, color: 'var(--danger)' }} aria-label={t('remove')} onClick={() => setItems(items.filter((_, j) => j !== i))}><IconTrash size={18} /></button>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <NumField label={t('sets')} value={it.sets} max={10} onChange={(n) => update(i, { sets: n })} />
              <NumField label={`${t('repRange')} min`} value={it.repMin} max={100} onChange={(n) => update(i, { repMin: n, repMax: Math.max(n, it.repMax) })} />
              <NumField label="max" value={it.repMax} max={100} onChange={(n) => update(i, { repMax: Math.max(n, it.repMin) })} />
              <NumField label={t('restSec')} value={it.restSec} min={15} max={600} onChange={(n) => update(i, { restSec: n })} />
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="btn" onClick={() => setPicking(true)}><IconPlus size={18} />{t('addExercise')}</button>
      {existing && <button type="button" className="link-btn" style={{ color: 'var(--danger)', alignSelf: 'center' }} onClick={remove}>{t('deleteRoutine')}</button>}

      {picking && (
        <Sheet title={t('addExercise')} onClose={() => setPicking(false)}>
          <div className="sheet-sticky">
            <ExerciseFilters f={f} searchId="pick-q" />
            <p className="small muted">{t('results', { n: f.results.length })}</p>
          </div>
          <ul className="list">
            {f.shown.map((e) => (
              <li key={e.id}>
                <button type="button" className="list-item" onClick={() => {
                  setItems([...items, { exerciseId: e.id, sets: 3, repMin: 8, repMax: 12, restSec: DEFAULT_REST_SEC }])
                  setPicking(false)
                  f.setQ('')
                }}>
                  <ExercisePhoto exercise={e} size={56} />
                  <span className="grow">
                    <span style={{ display: 'block', fontWeight: 600 }}>{e.name[lang]}</span>
                    <span className="small muted">{exerciseSubtitle(e, lang)}</span>
                  </span>
                  {inRoutine.has(e.id)
                    ? <IconCheck size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} aria-label={lang === 'fr' ? 'Déjà dans la séance' : 'Already in this routine'} />
                    : <IconPlus size={18} style={{ flexShrink: 0 }} />}
                </button>
              </li>
            ))}
          </ul>
          <ShowMoreButton f={f} />
        </Sheet>
      )}
    </main>
  )
}
