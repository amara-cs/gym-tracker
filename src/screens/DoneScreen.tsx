import { Link, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getExercise } from '../data/library'
import GorillaBody from '../components/GorillaBody'
import { Loading } from '../components/ui'
import { mergeMuscles, type MuscleMap } from '../lib/muscles'
import { formatKg } from '../lib/progression'
import { useWorkout } from '../store'

export default function DoneScreen() {
  const { uid } = useApp()
  const { id } = useParams()
  const { t, lang } = useT()
  const w = useWorkout(uid, id)
  if (w === undefined) return <Loading />

  const exercises = w?.exercises ?? []
  const trained = exercises.filter((e) => e.done.length > 0)
  const sets = trained.reduce((n, e) => n + e.done.length, 0)
  const kg = trained.reduce((n, e) => n + e.done.reduce((m, s) => m + s.w * s.r, 0), 0)
  const muscles: MuscleMap = mergeMuscles(trained.map((e) => getExercise(e.exerciseId)?.muscles ?? {}))
  const minutes = w?.finishedAt ? Math.round((w.finishedAt - w.startedAt) / 60000) : null

  return (
    <main className="screen">
      <p className="label accent" style={{ marginTop: 12 }}>{w?.routineName}</p>
      <h1 className="display h-lg">{t('workoutDone')}</h1>
      <div className="card stage">
        <GorillaBody muscles={muscles} size={268} lang={lang} />
      </div>
      <dl className="row" style={{ gap: 8, margin: 0 }}>
        <div className="card grow center"><dt className="small muted">{t('sets')}</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{sets}</dd></div>
        <div className="card grow center"><dt className="small muted">kg</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{formatKg(Math.round(kg))}</dd></div>
        {minutes !== null && <div className="card grow center"><dt className="small muted">min</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{minutes}</dd></div>}
      </dl>
      <Link to="/" className="btn primary small-text" style={{ marginTop: 'auto' }}>{t('backHome')}</Link>
    </main>
  )
}
