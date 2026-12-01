import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { exerciseName, getExercise } from '../data/library'
import GorillaBody from '../components/GorillaBody'
import { Loading } from '../components/ui'
import { mergeMuscles, type MuscleMap } from '../lib/muscles'
import { formatKg, LEVEL_NAMES, levelFor, suggest } from '../lib/progression'
import { recordsIn } from '../lib/stats'
import { useFinishedWorkouts, useWorkout } from '../store'

export default function DoneScreen() {
  const { uid, profile } = useApp()
  const { id } = useParams()
  const { t, lang } = useT()
  const w = useWorkout(uid, id)
  const finished = useFinishedWorkouts(uid, 500)
  const [showMessage, setShowMessage] = useState(false)
  if (w === undefined || finished === undefined) return <Loading />

  const exercises = w?.exercises ?? []
  const trained = exercises.filter((e) => e.done.length > 0)
  const sets = trained.reduce((n, e) => n + e.done.length, 0)
  const kg = trained.reduce((n, e) => n + e.done.reduce((m, s) => m + s.w * s.r, 0), 0)
  const muscles: MuscleMap = mergeMuscles(trained.map((e) => getExercise(e.exerciseId)?.muscles ?? {}))
  const minutes = w?.finishedAt ? Math.round((w.finishedAt - w.startedAt) / 60000) : null

  const records = w && w.finishedAt ? recordsIn(w, finished) : []
  // Exercises where she earned a heavier weight for next time (double progression)
  const nextTime = trained
    .map((e) => {
      const ex = getExercise(e.exerciseId)
      const step = profile.steps?.[e.exerciseId] ?? ex?.step ?? 2.5
      const s = suggest(e.done, e.sets, e.repMin, e.repMax, ex?.bodyweight ? 0 : step)
      return s.kind === 'add-weight' ? { id: e.exerciseId, weight: s.weight } : null
    })
    .filter((x) => x !== null)
  // Level reached with this workout, counting it in its place in her history
  const countIncl = w?.finishedAt ? finished.filter((f) => (f.finishedAt ?? 0) <= (w.finishedAt ?? 0)).length : 0
  const before = levelFor(Math.max(0, countIncl - 1)).level
  const after = levelFor(countIncl).level
  const leveledUp = w?.finishedAt != null && after > before
  const message = leveledUp ? profile.messages?.[String(after)] : undefined

  return (
    <main className="screen">
      <p className="label accent" style={{ marginTop: 12 }}>{w?.routineName}</p>
      <h1 className="display h-lg">{t('workoutDone')}</h1>

      {leveledUp && (
        <section className="card col" style={{ border: '1.5px solid var(--accent)', gap: 8 }}>
          <p className="label accent">{t('levelUp')}</p>
          <p className="display" style={{ fontSize: 44 }}>{t('levelShort', { n: after })} · {LEVEL_NAMES[after - 1]?.[lang]}</p>
          {message && !showMessage && (
            <button type="button" className="btn primary small-text" onClick={() => setShowMessage(true)}>{t('openMessage')}</button>
          )}
          {message && showMessage && <p style={{ fontSize: 18, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{message}</p>}
        </section>
      )}

      <div className="card stage">
        <GorillaBody muscles={muscles} size={250} lang={lang} />
      </div>

      {records.length > 0 && (
        <section className="card col" style={{ gap: 8 }}>
          <p className="label accent">{t('newRecords')}</p>
          <ul className="list">
            {records.map((r) => (
              <li key={r.exerciseId} className="row between" style={{ padding: '8px 0', gap: 10 }}>
                <span className="grow" style={{ fontWeight: 600 }}>{exerciseName(getExercise(r.exerciseId), lang, r.exerciseId)}</span>
                <span className="small" style={{ textAlign: 'right' }}>
                  <strong>{r.set.w > 0 ? `${formatKg(r.set.w)} kg × ${r.set.r}` : `${r.set.r}`}</strong>
                  {r.set.w > 0 && <span className="muted"><br />{t('estMax')} {formatKg(r.value)} · {t('recordLine', { prev: formatKg(r.previous) })}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {nextTime.length > 0 && (
        <section className="card col" style={{ gap: 6 }}>
          <p className="label accent">{lang === 'fr' ? 'La prochaine fois' : 'Next time'}</p>
          <p className="small muted">{lang === 'fr' ? 'Tu as atteint le haut de la fourchette sur toutes les séries. Monte d’un palier :' : 'You hit the top of the rep range on every set. Go up one step:'}</p>
          <ul className="list">
            {nextTime.map((n) => (
              <li key={n.id} className="row between small" style={{ padding: '8px 0' }}>
                <span style={{ fontWeight: 600 }}>{exerciseName(getExercise(n.id), lang, n.id)}</span>
                <strong style={{ color: 'var(--accent)' }}>{formatKg(n.weight)} kg</strong>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="row" style={{ gap: 8, margin: 0 }}>
        <div className="card grow center"><dt className="small muted">{t('sets')}</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{sets}</dd></div>
        <div className="card grow center"><dt className="small muted">kg</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{formatKg(Math.round(kg))}</dd></div>
        {minutes !== null && <div className="card grow center"><dt className="small muted">min</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{minutes}</dd></div>}
      </dl>
      <Link to="/" className="btn primary small-text" style={{ marginTop: 'auto' }}>{t('backHome')}</Link>
    </main>
  )
}
