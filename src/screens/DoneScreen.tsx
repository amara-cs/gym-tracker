import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT, type Lang } from '../i18n'
import { exerciseName, getExercise } from '../data/library'
import GorillaBody from '../components/GorillaBody'
import { Loading } from '../components/ui'
import { mergeMuscles, type MuscleMap } from '../lib/muscles'
import { formatKg, LEVEL_NAMES, levelFor, suggest } from '../lib/progression'
import { recordsIn } from '../lib/stats'
import { formatTime, timedKind } from '../lib/timed'
import { localDay, musclesWorked, previousOfRoutine, streakFor, volume, XP_PER_WORKOUT, xpFor } from '../lib/recap'
import { useFinishedWorkouts, useWorkout } from '../store'

const S = {
  xpEarned: { en: 'XP earned', fr: 'XP gagnés' },
  xpToNext: { en: '{n} XP to level {l}', fr: 'Encore {n} XP pour le niveau {l}' },
  maxLevel: { en: 'Top level reached', fr: 'Niveau maximum atteint' },
  streak: { en: 'Streak', fr: 'Série' },
  streakDays: { en: '{n} training days in a row', fr: '{n} jours d’entraînement d’affilée' },
  streakOne: { en: 'New streak started', fr: 'Nouvelle série lancée' },
  streakRule: { en: 'One rest day in between is fine.', fr: 'Un jour de repos entre deux séances, ça compte.' },
  keepBy: { en: 'Train again by {d} to keep it going.', fr: 'Entraîne-toi d’ici {d} pour la garder.' },
  best: { en: 'Best: {n}', fr: 'Record : {n}' },
  newBest: { en: 'New best streak', fr: 'Nouveau record de série' },
  mostWorked: { en: 'Most worked', fr: 'Muscles les plus sollicités' },
  setsShort: { en: '{n} sets', fr: '{n} séries' },
  setShort: { en: '1 set', fr: '1 série' },
  vsLast: { en: '{p} vs last time', fr: '{p} vs la dernière fois' },
  nextTime: { en: 'Next time', fr: 'La prochaine fois' },
  nextTimeHint: { en: 'You hit the top of the rep range on every set. Go up one step:', fr: 'Tu as atteint le haut de la fourchette sur toutes les séries. Monte d’un palier :' },
  today: { en: 'today', fr: 'aujourd’hui' },
  tomorrow: { en: 'tomorrow', fr: 'demain' },
} satisfies Record<string, Record<Lang, string>>

export default function DoneScreen() {
  const { uid, profile } = useApp()
  const { id } = useParams()
  const { t, lang } = useT()
  const w = useWorkout(uid, id)
  const finished = useFinishedWorkouts(uid, 500)
  const [showMessage, setShowMessage] = useState(false)
  // Start the bars empty, then let them grow so she sees the XP land
  const [animated, setAnimated] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setAnimated(true), 350)
    return () => clearTimeout(id)
  }, [])

  if (w === undefined || finished === undefined) return <Loading />

  const tr = (k: keyof typeof S, vars?: Record<string, string | number>) => {
    let s: string = S[k][lang]
    if (vars) for (const [name, v] of Object.entries(vars)) s = s.replaceAll(`{${name}}`, String(v))
    return s
  }
  const exercises = w?.exercises ?? []
  const trained = exercises.filter((e) => e.done.length > 0)
  const sets = trained.reduce((n, e) => n + e.done.length, 0)
  const kg = w ? volume(w) : 0
  const muscles: MuscleMap = mergeMuscles(trained.map((e) => getExercise(e.exerciseId)?.muscles ?? {}))
  const minutes = w?.finishedAt ? Math.round((w.finishedAt - w.startedAt) / 60000) : null
  const done = w?.finishedAt != null

  // Everything below is "as of this workout", so opening an old one from history still makes sense
  const upToThis = done ? finished.filter((f) => (f.finishedAt ?? 0) <= (w.finishedAt ?? 0)) : []
  const countIncl = upToThis.length
  const before = levelFor(Math.max(0, countIncl - 1)).level
  const after = levelFor(countIncl).level
  const leveledUp = done && after > before
  const message = leveledUp ? profile.messages?.[String(after)] : undefined
  const xpBefore = xpFor(Math.max(0, countIncl - 1))
  const xpAfter = xpFor(countIncl)
  // Bar runs from where she was to where she is; on a level-up it fills completely
  const barFrom = xpBefore.span ? xpBefore.xp / xpBefore.span : 1
  const barTo = leveledUp ? 1 : xpAfter.span ? xpAfter.xp / xpAfter.span : 1

  const streak = done ? streakFor(upToThis.map((f) => f.finishedAt ?? 0), w.finishedAt ?? Date.now()) : null
  // "New best" only on the workout that beats an earlier, finished streak of 2 or more
  const newBest = streak !== null && streak.previousBest >= 2 && streak.current === streak.previousBest + 1
  const keepByText = (() => {
    if (!streak?.keepBy || streak.keepBy + 86400000 <= Date.now()) return null
    const diff = localDay(streak.keepBy) - localDay(Date.now())
    if (diff === 0) return tr('today')
    if (diff === 1) return tr('tomorrow')
    return new Date(streak.keepBy).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long' })
  })()

  const worked = w ? musclesWorked(w, getExercise).slice(0, 4) : []
  const topSets = worked[0]?.sets ?? 1

  const prev = w && done ? previousOfRoutine(w, finished) : undefined
  const prevKg = prev ? volume(prev) : 0
  const change = prevKg > 0 ? Math.round(((kg - prevKg) / prevKg) * 100) : null

  const records = w && done ? recordsIn(w, finished) : []
  // Exercises where she earned a heavier weight for next time (double progression)
  const nextTime = trained
    .map((e) => {
      const ex = getExercise(e.exerciseId)
      if (timedKind(ex)) return null
      const step = profile.steps?.[e.exerciseId] ?? ex?.step ?? 2.5
      const s = suggest(e.done, e.sets, e.repMin, e.repMax, ex?.bodyweight ? 0 : step)
      return s.kind === 'add-weight' ? { id: e.exerciseId, weight: s.weight } : null
    })
    .filter((x) => x !== null)

  const fmtSets = (n: number) => (n === 1 ? tr('setShort') : tr('setsShort', { n: Number.isInteger(n) ? n : n.toFixed(1) }))

  return (
    <main className="screen">
      <p className="label accent" style={{ marginTop: 12 }}>{w?.routineName}</p>
      <h1 className="display h-lg">{t('workoutDone')}</h1>

      {done && (
        <section className="card col" style={{ gap: 10 }} aria-label={tr('xpEarned')}>
          <div className="row between" style={{ alignItems: 'baseline' }}>
            <span className="display pop" style={{ fontSize: 40, color: 'var(--accent)' }}>+{XP_PER_WORKOUT} XP</span>
            <span className="small muted">{t('levelShort', { n: leveledUp ? after : xpAfter.level })} · {LEVEL_NAMES[(leveledUp ? after : xpAfter.level) - 1]?.[lang]}</span>
          </div>
          <div className="bar" style={{ height: 10, borderRadius: 5 }} role="img" aria-label={`${Math.round(barTo * 100)}%`}>
            <span className="grow-bar" style={{ width: `${(animated ? barTo : barFrom) * 100}%`, borderRadius: 5 }} />
          </div>
          <p className="small muted">
            {xpAfter.span === null ? tr('maxLevel') : tr('xpToNext', { n: xpAfter.span - xpAfter.xp, l: xpAfter.level + 1 })}
          </p>
        </section>
      )}

      {leveledUp && (
        <section className="card col pop" style={{ border: '1.5px solid var(--accent)', gap: 8 }}>
          <p className="label accent">{t('levelUp')}</p>
          <p className="display" style={{ fontSize: 44 }}>{t('levelShort', { n: after })} · {LEVEL_NAMES[after - 1]?.[lang]}</p>
          {message && !showMessage && (
            <button type="button" className="btn primary small-text" onClick={() => setShowMessage(true)}>{t('openMessage')}</button>
          )}
          {message && showMessage && <p style={{ fontSize: 18, lineHeight: 1.5, whiteSpace: 'pre-line' }}>{message}</p>}
        </section>
      )}

      {streak && streak.current > 0 && (
        <section className="card row" style={{ gap: 14, alignItems: 'center' }}>
          <span aria-hidden="true" style={{ fontSize: 40, lineHeight: 1 }}>🔥</span>
          <div className="col grow" style={{ gap: 2 }}>
            <p className="label accent">{newBest ? tr('newBest') : tr('streak')}</p>
            <p style={{ fontWeight: 700 }}>{streak.current === 1 ? tr('streakOne') : tr('streakDays', { n: streak.current })}</p>
            <p className="small muted">
              {keepByText ? tr('keepBy', { d: keepByText }) : tr('streakRule')}
              {streak.best > streak.current ? ` · ${tr('best', { n: streak.best })}` : ''}
            </p>
          </div>
        </section>
      )}

      <div className="card stage">
        <GorillaBody muscles={muscles} size={250} lang={lang} />
      </div>

      {worked.length > 0 && (
        <section className="card col" style={{ gap: 10 }}>
          <p className="label accent">{tr('mostWorked')}</p>
          {worked.map((m) => (
            <div key={m.key} className="col" style={{ gap: 4 }}>
              <div className="row between small">
                <span style={{ fontWeight: 600 }}>{m.name[lang]}</span>
                <span className="muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtSets(m.sets)}</span>
              </div>
              <div className="bar">
                <span className="grow-bar" style={{ width: animated ? `${(m.sets / topSets) * 100}%` : 0 }} />
              </div>
            </div>
          ))}
        </section>
      )}

      <dl className="row" style={{ gap: 8, margin: 0 }}>
        <div className="card grow center"><dt className="small muted">{t('sets')}</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{sets}</dd></div>
        {kg > 0 && <div className="card grow center">
          <dt className="small muted">kg</dt>
          <dd className="display" style={{ margin: 0, fontSize: 30 }}>{formatKg(Math.round(kg))}</dd>
          {change !== null && (
            <dd className="small" style={{ margin: 0, fontWeight: 600, color: change >= 0 ? 'var(--accent)' : 'var(--text-2)' }}>
              {tr('vsLast', { p: `${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change)}%` })}
            </dd>
          )}
        </div>}
        {minutes !== null && <div className="card grow center"><dt className="small muted">min</dt><dd className="display" style={{ margin: 0, fontSize: 30 }}>{minutes}</dd></div>}
      </dl>

      {records.length > 0 && (
        <section className="card col" style={{ gap: 8 }}>
          <p className="label accent">{t('newRecords')}</p>
          <ul className="list">
            {records.map((r) => {
              const timed = timedKind(getExercise(r.exerciseId))
              return (
              <li key={r.exerciseId} className="row between" style={{ padding: '8px 0', gap: 10 }}>
                <span className="grow" style={{ fontWeight: 600 }}>{exerciseName(getExercise(r.exerciseId), lang, r.exerciseId)}</span>
                <span className="small" style={{ textAlign: 'right' }}>
                  <strong>{timed ? `${formatTime(timed, r.set.r)} min` : r.set.w > 0 ? `${formatKg(r.set.w)} kg × ${r.set.r}` : `${r.set.r}`}</strong>
                  {r.set.w > 0 && <span className="muted"><br />{t('estMax')} {formatKg(r.value)} · {t('recordLine', { prev: formatKg(r.previous) })}</span>}
                </span>
              </li>
              )
            })}
          </ul>
        </section>
      )}

      {nextTime.length > 0 && (
        <section className="card col" style={{ gap: 6 }}>
          <p className="label accent">{tr('nextTime')}</p>
          <p className="small muted">{tr('nextTimeHint')}</p>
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

      <Link to="/" className="btn primary small-text" style={{ marginTop: 'auto' }}>{t('backHome')}</Link>
    </main>
  )
}
