import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT, type StringKey } from '../i18n'
import { exerciseName, getExercise } from '../data/library'
import GorillaBody, { levelColor } from '../components/GorillaBody'
import { ExercisePhoto } from '../components/ExercisePhoto'
import MonthCalendar from '../components/MonthCalendar'
import { Bar, Loading, Sheet, TabBar } from '../components/ui'
import { IconChevronRight } from '../components/Icons'
import { UNITS } from '../lib/analysis'
import { levelForSets, type MuscleKey, type MuscleMap } from '../lib/muscles'
import { formatKg, LEVEL_NAMES, levelFor, startOfWeek } from '../lib/progression'
import { streakFor, xpFor } from '../lib/recap'
import { loggedLifts, setsPerMuscle } from '../lib/stats'
import { formatTime, timedKind } from '../lib/timed'
import { dayKey } from '../lib/water'
import { useFinishedWorkouts } from '../store'

const ACCENT = '#C6F24E'

export default function ProgressScreen() {
  const { uid, profile } = useApp()
  const { t, lang } = useT()
  const finished = useFinishedWorkouts(uid, 500)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const weekStart = startOfWeek().getTime()

  const week = useMemo(() => {
    const thisWeek = (finished ?? []).filter((w) => (w.finishedAt ?? 0) >= weekStart)
    const sets = setsPerMuscle(thisWeek, getExercise)
    const map: MuscleMap = {}
    for (const [k, v] of Object.entries(sets) as [MuscleKey, number][]) map[k] = levelForSets(v)
    const needs = UNITS.filter((u) => !u.optional)
      .map((u) => ({ u, sets: Math.max(...u.keys.map((k) => sets[k] ?? 0)) }))
      .filter((x) => x.sets < x.u.min)
      .sort((a, b) => a.sets / a.u.min - b.sets / b.u.min)
    return { map, needs }
  }, [finished, weekStart])

  const lifts = useMemo(() => loggedLifts(finished ?? []), [finished])
  if (!finished) return <Loading />

  const lvl = levelFor(finished.length)
  const xp = xpFor(finished.length)
  const streak = streakFor(finished.map((f) => f.finishedAt ?? 0))
  const unlocked = Object.entries(profile.messages ?? {})
    .filter(([level, text]) => Number(level) <= lvl.level && text.trim())
    .sort((a, b) => Number(a[0]) - Number(b[0]))
  const fmt = (ms: number) => new Date(ms).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' })

  return (
    <>
      <main className="screen with-tabs">
        <h1 className="display h-lg">{t('progress')}</h1>

        <section className="card col" style={{ gap: 8 }}>
          <div className="row between">
            <span style={{ fontWeight: 700 }}>{t('levelShort', { n: lvl.level })} · {LEVEL_NAMES[lvl.level - 1]?.[lang]}</span>
            <span className="small muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{xp.span === null ? `${xp.total} XP` : `${xp.xp} / ${xp.span} XP`}</span>
          </div>
          <Bar value={lvl.progress} />
          {streak.best > 0 && (
            <p className="small muted">
              <span aria-hidden="true">🔥 </span>
              {lang === 'fr'
                ? `Série : ${streak.current} jour${streak.current > 1 ? 's' : ''} · record ${streak.best}`
                : `Streak: ${streak.current} day${streak.current === 1 ? '' : 's'} · best ${streak.best}`}
            </p>
          )}
          {unlocked.length > 0 && (
            <button type="button" className="link-btn small" style={{ color: 'var(--accent)' }} onClick={() => setMessagesOpen(true)}>
              {t('messagesUnlocked')} ({unlocked.length})
            </button>
          )}
        </section>

        <div className="col" style={{ gap: 8 }}>
          <HubLink to="/analyze" title="analyzeTitle" text="analyzeCard" />
          <HubLink to="/body" title="body" text="bodyCard" />
        </div>

        <section className="col">
          <h2 className="label">{t('weekGorilla')}</h2>
          <div className="card stage" style={{ flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <GorillaBody muscles={week.map} size={230} lang={lang} accent={ACCENT} />
            <div className="row small muted" style={{ gap: 12 }}>
              {[['1-5', 1], ['6-9', 2], ['10+', 3]].map(([label, lv]) => (
                <span key={label} className="row" style={{ gap: 4 }}><span className="dot" style={{ background: levelColor(ACCENT, lv as number) }} />{label}</span>
              ))}
            </div>
          </div>
          {week.needs.length === 0 ? (
            <p className="banner">{t('weekAllGood')}</p>
          ) : (
            <div className="card">
              <p className="label" style={{ marginBottom: 6 }}>{t('needsMore')}</p>
              <ul className="list">
                {week.needs.slice(0, 5).map(({ u, sets }) => (
                  <li key={u.key} className="row between small" style={{ padding: '8px 0' }}>
                    <span style={{ fontWeight: 600 }}>{u.name[lang]}</span>
                    <span className="muted">{formatKg(Math.round(sets * 2) / 2)} / {u.min} · {t('toGo', { n: Math.ceil(u.min - sets) })}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="col">
          <h2 className="label">{t('calendar')}</h2>
          <MonthCalendar marked={new Set(finished.map((w) => dayKey(w.finishedAt ?? w.startedAt)))} lang={lang} />
        </section>

        {lifts.length > 0 && (
          <section className="col">
            <h2 className="label">{t('lifts')}</h2>
            <ul className="list">
              {lifts.slice(0, 30).map((l) => {
                const ex = getExercise(l.exerciseId)
                const timed = timedKind(ex)
                const diff = l.latest.bestE1rm - l.first.bestE1rm
                return (
                  <li key={l.exerciseId}>
                    <Link to={`/stats/${l.exerciseId}`} className="list-item">
                      <ExercisePhoto exercise={ex} size={48} />
                      <span className="grow">
                        <span style={{ display: 'block', fontWeight: 600 }}>{exerciseName(ex, lang, l.exerciseId)}</span>
                        <span className="small muted">
                          {timed ? `${formatTime(timed, l.latest.best.r)} min` : l.latest.best.w > 0 ? `${formatKg(l.latest.best.w)} kg × ${l.latest.best.r}` : `${l.latest.best.r}`}
                          {' · '}{t('sessionsCount', { n: l.sessions })}
                        </span>
                      </span>
                      {l.sessions > 1 && diff !== 0 && (
                        <span className="small" style={{ color: diff > 0 ? ACCENT : 'var(--text-2)', fontWeight: 700 }}>{diff > 0 ? '+' : ''}{timed ? `${diff < 0 ? '-' : ''}${formatTime(timed, Math.abs(diff))} min` : formatKg(Math.round(diff * 10) / 10)}</span>
                      )}
                      <IconChevronRight size={18} style={{ color: 'var(--text-2)' }} />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <section className="col">
          <h2 className="label">{t('history')}</h2>
          {finished.length === 0 && <p className="muted">{t('noHistory')}</p>}
          <ul className="list">
            {finished.slice(0, 40).map((w) => {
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
      {messagesOpen && (
        <Sheet title={t('messagesUnlocked')} onClose={() => setMessagesOpen(false)}>
          {unlocked.map(([level, text]) => (
            <div key={level} className="card col" style={{ gap: 6 }}>
              <p className="label accent">{t('levelShort', { n: level })} · {LEVEL_NAMES[Number(level) - 1]?.[lang]}</p>
              <p style={{ whiteSpace: 'pre-line', lineHeight: 1.5 }}>{text}</p>
            </div>
          ))}
        </Sheet>
      )}
    </>
  )
}

function HubLink({ to, title, text }: { to: string; title: StringKey; text: StringKey }) {
  const { t } = useT()
  return (
    <Link to={to} className="card row" style={{ textDecoration: 'none', color: 'inherit', gap: 12 }}>
      <span className="grow">
        <span style={{ display: 'block', fontWeight: 700 }}>{t(title)}</span>
        <span className="small muted">{t(text)}</span>
      </span>
      <IconChevronRight size={18} style={{ color: 'var(--text-2)' }} />
    </Link>
  )
}
