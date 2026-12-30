import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { exerciseName, getExercise } from '../data/library'
import LineChart from '../components/LineChart'
import { ExercisePhoto } from '../components/ExercisePhoto'
import { Loading } from '../components/ui'
import { IconChevronLeft } from '../components/Icons'
import { formatKg, formatSets } from '../lib/progression'
import { exerciseHistory } from '../lib/stats'
import { formatTime, timedKind } from '../lib/timed'
import { useFinishedWorkouts } from '../store'

export default function ExerciseStatsScreen() {
  const { id = '' } = useParams()
  const { uid } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const finished = useFinishedWorkouts(uid, 500)
  const history = useMemo(() => exerciseHistory(finished ?? [], id), [finished, id])
  if (!finished) return <Loading />

  const ex = getExercise(id)
  const timed = timedKind(ex)
  const bodyweight = timed !== null || (ex?.bodyweight ?? false)
  const scoreName = timed ? t('minutes') : bodyweight ? t('reps') : t('estMax')
  const fmtDate = (ms: number) => new Date(ms).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' })
  const best = history.reduce<(typeof history)[number] | null>((b, s) => (!b || s.bestE1rm > b.bestE1rm ? s : b), null)

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <div className="row" style={{ gap: 12 }}>
        <ExercisePhoto exercise={ex} size={64} />
        <h1 className="display grow" style={{ fontSize: 32 }}>{exerciseName(ex, lang, id)}</h1>
      </div>

      {history.length === 0 ? (
        <p className="banner">{t('noData')}</p>
      ) : (
        <>
          {best && (
            <div className="row" style={{ gap: 8 }}>
              <div className="card grow">
                <p className="small muted">{scoreName}</p>
                <p className="display" style={{ fontSize: 34 }}>{timed ? formatTime(timed, best.bestE1rm) : formatKg(best.bestE1rm)}{bodyweight ? '' : ' kg'}</p>
              </div>
              {!timed && <div className="card grow">
                <p className="small muted">{t('bestSet')}</p>
                <p className="display" style={{ fontSize: 34 }}>{bodyweight ? best.best.r : `${formatKg(best.best.w)}×${best.best.r}`}</p>
              </div>}
            </div>
          )}
          <div className="card">
            <p className="small muted" style={{ marginBottom: 6 }}>{scoreName}</p>
            <LineChart
              points={history.map((s) => ({ x: s.at, y: s.bestE1rm }))}
              unit={timed ? 'min' : bodyweight ? '' : 'kg'}
              formatX={fmtDate}
              ariaLabel={`${exerciseName(ex, lang, id)}: ${history.map((s) => formatKg(s.bestE1rm)).join(', ')}`}
            />
          </div>
          <section className="col">
            <h2 className="label">{t('history')}</h2>
            <ul className="list">
              {[...history].reverse().map((s) => (
                <li key={s.workoutId}>
                  <Link to={`/done/${s.workoutId}`} className="list-item">
                    <span className="grow">
                      <span style={{ display: 'block', fontWeight: 600 }}>{fmtDate(s.at)}</span>
                      <span className="small muted">{timed ? `${s.sets.map((x) => formatTime(timed, x.r)).join(', ')} min` : formatSets(s.sets, bodyweight)}</span>
                    </span>
                    {!bodyweight && <span className="small muted">{formatKg(s.bestE1rm)} kg</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  )
}
