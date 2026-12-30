import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getExercise } from '../data/library'
import { ExercisePhoto } from '../components/ExercisePhoto'
import { IconPlus } from '../components/Icons'
import { formatTime, readTarget, timedKind } from '../lib/timed'
import { updateProfile } from '../store'

/** After setup: walk through every routine before the first workout. */
export default function ReviewScreen() {
  const { uid, profile, routines } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const [leaving, setLeaving] = useState(false)
  // Wait until the saved flag is back from the local database, otherwise Today sends her here again
  useEffect(() => { if (leaving && profile.reviewed) navigate('/', { replace: true }) }, [leaving, profile.reviewed, navigate])
  const ordered = profile.rotation.map((id) => routines.find((r) => r.id === id)).filter((r) => r !== undefined)

  return (
    <main className="screen">
      <h1 className="display h-lg" style={{ marginTop: 8 }}>{t('reviewTitle')}</h1>
      <p className="muted">{t('reviewHint')}</p>

      {ordered.map((r) => (
        <section key={r.id} className="card col" style={{ gap: 10 }}>
          <div className="row between">
            <h2 className="display h-md">{r.name}</h2>
            <Link to={`/routines/${r.id}`} className="btn" style={{ height: 40 }}>{t('edit')}</Link>
          </div>
          <ul className="list">
            {r.exercises.map((e, i) => {
              const ex = getExercise(e.exerciseId)
              const timed = timedKind(ex)
              const range = readTarget(ex, e)
              return (
                <li key={`${e.exerciseId}-${i}`} className="row" style={{ gap: 12, padding: '8px 0' }}>
                  <ExercisePhoto exercise={ex} size={56} />
                  <span className="grow">
                    <span style={{ display: 'block', fontWeight: 600 }}>{ex?.name[lang] ?? e.exerciseId}</span>
                    <span className="small muted">{e.sets} × {timed ? `${formatTime(timed, range.repMin)}-${formatTime(timed, range.repMax)} min` : `${e.repMin}-${e.repMax}`} · {t('restShort', { s: e.restSec })}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <Link to="/routines/new" className="btn"><IconPlus size={18} />{t('newRoutine')}</Link>
      <button
        type="button"
        className="btn primary"
        style={{ marginTop: 'auto' }}
        onClick={() => { setLeaving(true); updateProfile(uid, { reviewed: true }) }}
      >
        {t('reviewDone')}
      </button>
    </main>
  )
}
