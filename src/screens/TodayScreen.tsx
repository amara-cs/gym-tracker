import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getExercise } from '../data/library'
import { PROGRAMS } from '../data/programs'
import GorillaBody, { helpColor } from '../components/GorillaBody'
import { TabBar } from '../components/ui'
import { IconChevronRight, IconPlay } from '../components/Icons'
import { capitalize, mergeMuscles, MUSCLE_NAMES, splitByLevel } from '../lib/muscles'
import { levelFor, startOfWeek } from '../lib/progression'
import { startWorkout, useActiveWorkout, useFinishedWorkouts } from '../store'
import WaterCard from '../components/WaterCard'
import MealCard from '../components/MealCard'
import StartSheet from '../components/StartSheet'

const ACCENT = '#C6F24E'

export default function TodayScreen() {
  const { uid, profile, routines } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const active = useActiveWorkout(uid)
  const finished = useFinishedWorkouts(uid, 500)
  const [choosing, setChoosing] = useState(false)

  const ordered = profile.rotation.map((id) => routines.find((r) => r.id === id)).filter((r) => r !== undefined)
  const next = ordered.length ? ordered[profile.nextIndex % ordered.length] : undefined
  const muscles = next ? mergeMuscles(next.exercises.map((e) => getExercise(e.exerciseId)?.muscles ?? {})) : {}
  const { main } = splitByLevel(muscles)

  const weekStart = startOfWeek().getTime()
  const doneThisWeek = (finished ?? []).filter((w) => (w.finishedAt ?? 0) >= weekStart).length
  const program = PROGRAMS.find((p) => p.id === profile.programId)
  const weekTarget = profile.daysPerWeek ?? program?.days ?? Math.max(ordered.length, 1)
  const lvl = levelFor(finished?.length ?? 0)

  if (profile.reviewed === false) return <Navigate to="/review" replace />

  const dateStr = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' })


  return (
    <>
      <main className="screen with-tabs">
        <header className="row between">
          <p className="muted" style={{ fontWeight: 500 }}>{capitalize(dateStr)}</p>
          <Link to="/progress" className="btn round" style={{ height: 34, padding: '0 12px', gap: 8, fontSize: 13, fontWeight: 700 }}>
            {t('levelShort', { n: lvl.level })}
            <span className="bar" style={{ width: 36, height: 5 }}><span style={{ width: `${lvl.progress * 100}%` }} /></span>
          </Link>
        </header>

        {next ? (
          <>
            <div>
              <p className="label accent">{t('todayLabel')}</p>
              <h1 className="display h-xl" style={{ marginTop: 2 }}>{next.name}</h1>
            </div>

            <div className="card stage" style={{ paddingTop: 34 }}>
              <GorillaBody muscles={muscles} size={268} lang={lang} accent={ACCENT} />
              <div className="row small" style={{ position: 'absolute', left: 16, top: 12, gap: 14, color: 'var(--text-2)', fontWeight: 600 }}>
                <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: ACCENT }} />{t('mainLegend')}</span>
                <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: helpColor(ACCENT) }} />{t('helpingLegend')}</span>
              </div>
            </div>

            <div className="row wrap" style={{ gap: 6 }} aria-label={t('mainLegend')}>
              {main.slice(0, 8).map((k) => <span key={k} className="chip">{capitalize(MUSCLE_NAMES[lang][k])}</span>)}
              <Link to={`/routines/${next.id}`} className="link-btn small" style={{ marginLeft: 'auto' }}>
                {t('exercisesCount', { n: next.exercises.length })}<IconChevronRight size={16} />
              </Link>
            </div>

            <div className="row" style={{ gap: 10 }}>
              <span className="small muted">{t('thisWeek')}</span>
              <div className="grow" style={{ display: 'grid', gridTemplateColumns: `repeat(${weekTarget}, minmax(0, 1fr))`, gap: 4 }} role="img" aria-label={`${doneThisWeek} / ${weekTarget}`}>
                {Array.from({ length: weekTarget }, (_, i) => (
                  <span key={i} style={{ height: 6, borderRadius: 3, background: i < doneThisWeek ? 'var(--accent)' : 'var(--line)' }} />
                ))}
              </div>
              <span className="small" style={{ fontWeight: 700 }}>{doneThisWeek}/{weekTarget}</span>
            </div>
            {doneThisWeek >= weekTarget && !active && <p className="banner">{t('restDayDone', { n: weekTarget })}</p>}

            <WaterCard />
            <MealCard />

            <button type="button" className="btn primary start-btn" onClick={() => (active ? navigate('/workout') : setChoosing(true))}>
              <IconPlay size={20} />
              {active ? t('resumeWorkout') : t('start')}
            </button>
          </>
        ) : (
          <div className="col" style={{ marginTop: 40 }}>
            <p className="muted">{t('noRoutines')}</p>
            <Link to="/routines" className="btn">{t('routines')}</Link>
            <WaterCard />
            <MealCard />
          </div>
        )}
      </main>
      {choosing && (
        <StartSheet routines={ordered} nextId={next?.id} onClose={() => setChoosing(false)} onStart={(blocks) => { startWorkout(uid, blocks); navigate('/workout') }} />
      )}
      <TabBar />
    </>
  )
}
