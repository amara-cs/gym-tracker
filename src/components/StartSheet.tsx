import { useState } from 'react'
import { getExercise } from '../data/library'
import { useT, type Lang } from '../i18n'
import { ABS_BLOCK, cardioBlock, type Block } from '../lib/session'
import { timedKind } from '../lib/timed'
import type { Routine } from '../store'
import { IconPlay } from './Icons'
import { Sheet } from './ui'

const CARDIO: [id: string, name: Record<Lang, string>][] = [
  ['Walking_Treadmill', { en: 'Treadmill walk', fr: 'Marche sur tapis' }],
  ['Running_Treadmill', { en: 'Treadmill run', fr: 'Course sur tapis' }],
  ['Stairmaster', { en: 'Stairs', fr: 'Escalier' }],
  ['Bicycling_Stationary', { en: 'Bike', fr: 'Vélo' }],
  ['Elliptical_Trainer', { en: 'Elliptical', fr: 'Elliptique' }],
  ['Rowing_Stationary', { en: 'Rower', fr: 'Rameur' }],
]
const CARDIO_KEY = 'gg-cardio'
const lastCardio = () => { try { return localStorage.getItem(CARDIO_KEY) ?? CARDIO[0][0] } catch { return CARDIO[0][0] } }

const isAbs = (r: Routine) => r.exercises.length > 0 && r.exercises.every((e) => { const m = getExercise(e.exerciseId)?.muscles; return m && ((m.abs ?? 0) >= 3 || (m.obliques ?? 0) >= 3) })
const isCardio = (r: Routine) => r.exercises.length > 0 && r.exercises.every((e) => timedKind(getExercise(e.exerciseId)) === 'cardio')

/** Choose today's workout: one program, or several together like legs + abs. */
export default function StartSheet({ routines, nextId, onStart, onClose }: { routines: Routine[]; nextId?: string; onStart: (blocks: Block[]) => void; onClose: () => void }) {
  const { t, lang } = useT()
  const fr = lang === 'fr'
  // In the order she tapped them, which is the order they're done in
  const [picked, setPicked] = useState<string[]>([])
  const [cardio, setCardio] = useState(lastCardio)

  const names = (r: { exercises: Routine['exercises'] }) => {
    const all = r.exercises.map((e) => getExercise(e.exerciseId)?.name[lang] ?? e.exerciseId)
    return all.slice(0, 3).join(', ') + (all.length > 3 ? ` +${all.length - 3}` : '')
  }
  const mine: Block[] = routines.filter((r) => r.exercises.length)
  const extras: Block[] = [
    ...(routines.some(isAbs) ? [] : [{ id: 'abs', name: fr ? 'Abdos' : 'Abs', exercises: ABS_BLOCK }]),
    ...(routines.some(isCardio) ? [] : [{ id: 'cardio', name: 'Cardio', exercises: cardioBlock(cardio) }]),
  ]
  const blocks = picked.map((id) => [...mine, ...extras].find((b) => b.id === id)).filter((b) => b !== undefined)
  const toggle = (id: string) => setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  const chooseCardio = (id: string) => { setCardio(id); try { localStorage.setItem(CARDIO_KEY, id) } catch { /* private mode */ } }

  const row = (b: Block, detail: string) => {
    const n = picked.indexOf(b.id)
    return (
      <button type="button" className="list-item" role="checkbox" aria-checked={n >= 0} aria-label={b.name} onClick={() => toggle(b.id)}>
        <span className="tick" data-on={n >= 0 || undefined} aria-hidden="true">{n >= 0 ? n + 1 : ''}</span>
        <span className="grow" style={{ minWidth: 0 }}>
          <span className="row" style={{ gap: 8, fontWeight: 700, overflowWrap: 'anywhere' }}>
            {b.name}
            {b.id === nextId && <span className="label accent" style={{ flexShrink: 0 }}>{t('upNext')}</span>}
          </span>
          <span className="small muted" style={{ display: 'block', marginTop: 2 }}>{detail}</span>
        </span>
      </button>
    )
  }

  return (
    <Sheet title={t('chooseWorkout')} onClose={onClose}>
      <p className="small muted">{t('chooseWorkoutHint')}</p>
      <ul className="list">{mine.map((b) => <li key={b.id}>{row(b, names(b))}</li>)}</ul>
      {extras.length > 0 && (
        <>
          <h3 className="label">{t('addOn')}</h3>
          <ul className="list">
            {extras.map((b) => (
              <li key={b.id}>
                {row(b, b.id === 'cardio' ? `${CARDIO.find(([id]) => id === cardio)?.[1][lang] ?? ''}, 10-20 min` : names(b))}
                {b.id === 'cardio' && picked.includes('cardio') && (
                  <div className="chip-row" role="group" aria-label="Cardio" style={{ paddingBottom: 12 }}>
                    {CARDIO.map(([id, name]) => <button key={id} type="button" className="chip-btn sub" aria-pressed={cardio === id} onClick={() => chooseCardio(id)}>{name[lang]}</button>)}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="sheet-foot">
        {blocks.length > 0 && <p className="small center" role="status" style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{blocks.map((b) => b.name).join(' + ')}</p>}
        <button type="button" className="btn primary" disabled={!blocks.length} onClick={() => onStart(blocks)}><IconPlay size={20} />{t('start')}</button>
      </div>
    </Sheet>
  )
}
