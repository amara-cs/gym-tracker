import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { Bar, Loading, TabBar } from '../components/ui'
import { IconChevronRight } from '../components/Icons'
import { levelFor } from '../lib/progression'
import { useFinishedWorkouts } from '../store'

export default function ProgressScreen() {
  const { uid } = useApp()
  const { t, lang } = useT()
  const finished = useFinishedWorkouts(uid, 500)
  if (!finished) return <Loading />
  const lvl = levelFor(finished.length)
  const fmt = (ms: number) => new Date(ms).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' })

  return (
    <>
      <main className="screen with-tabs">
        <h1 className="display h-lg">{t('progress')}</h1>
        <section className="card col" style={{ gap: 8 }}>
          <div className="row between">
            <span style={{ fontWeight: 700 }}>{t('levelShort', { n: lvl.level })}</span>
            <span className="small muted">{finished.length} · {lvl.toNext !== null ? `+${lvl.toNext}` : 'max'}</span>
          </div>
          <Bar value={lvl.progress} />
        </section>
        <p className="banner">{t('chartsSoon')}</p>
        <section className="col">
          <h2 className="label">{t('history')}</h2>
          {finished.length === 0 && <p className="muted">{t('noHistory')}</p>}
          <ul className="list">
            {finished.map((w) => {
              const sets = w.exercises.reduce((n, e) => n + e.done.length, 0)
              return (
                <li key={w.id}>
                  <Link to={`/done/${w.id}`} className="list-item">
                    <span className="grow">
                      <span style={{ display: 'block', fontWeight: 600 }}>{w.routineName}</span>
                      <span className="small muted">{fmt(w.finishedAt ?? w.startedAt)} · {t('setsLogged', { n: sets })}</span>
                    </span>
                    <IconChevronRight size={18} style={{ color: 'var(--text-2)' }} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      </main>
      <TabBar />
    </>
  )
}
