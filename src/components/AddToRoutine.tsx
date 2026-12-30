import { useState } from 'react'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { DEFAULT_REST_SEC } from '../data/programs'
import type { Exercise } from '../data/library'
import { DEFAULT_TARGET, timedKind } from '../lib/timed'
import { saveRoutine } from '../store'
import { Sheet } from './ui'
import { IconPlus } from './Icons'

/** Button + sheet to append an exercise to one of her routines. */
export default function AddToRoutine({ exercise, label, className = 'btn' }: { exercise: Exercise; label?: string; className?: string }) {
  const { uid, profile, routines } = useApp()
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const ordered = profile.rotation.map((id) => routines.find((r) => r.id === id)).filter((r) => r !== undefined)

  const add = (routineId: string) => {
    const r = routines.find((x) => x.id === routineId)
    if (!r) return
    const repMin = exercise.equipment === 'machine' || exercise.equipment === 'cable' ? 10 : 8
    const timed = timedKind(exercise)
    const target = timed ? DEFAULT_TARGET[timed] : { sets: 3, repMin, repMax: repMin + 4 }
    saveRoutine(uid, { ...r, exercises: [...r.exercises, { exerciseId: exercise.id, ...target, restSec: DEFAULT_REST_SEC }] }, profile)
    setOpen(false)
    setToast(t('addedTo', { name: r.name }))
    setTimeout(() => setToast(''), 2200)
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}><IconPlus size={18} />{label ?? t('addToRoutine')}</button>
      {open && (
        <Sheet title={t('addToRoutine')} onClose={() => setOpen(false)}>
          <ul className="list">
            {ordered.map((r) => (
              <li key={r.id}>
                <button type="button" className="list-item" onClick={() => add(r.id)}>
                  <span className="grow" style={{ fontWeight: 700 }}>{r.name}</span>
                  <span className="small muted">{r.exercises.length}</span>
                  <IconPlus size={18} />
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  )
}
