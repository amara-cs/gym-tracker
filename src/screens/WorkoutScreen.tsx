import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { alternatives, equipmentName, exerciseName, getExercise, WEIGHT_STEPS, type Exercise } from '../data/library'
import GorillaBody, { helpColor } from '../components/GorillaBody'
import { Loading, Sheet, Stepper } from '../components/ui'
import ExerciseHowTo from '../components/ExerciseHowTo'
import { ExercisePhoto, MachinePhotoButton } from '../components/ExercisePhoto'
import { IconArrowUp, IconCheck, IconChevronDown, IconChevronRight, IconPlay, IconSwap, IconUndo } from '../components/Icons'
import { capitalize, MUSCLE_NAMES, splitByLevel } from '../lib/muscles'
import { formatKg, formatSets, suggest } from '../lib/progression'
import { platesPerSide, warmupSets } from '../lib/stats'
import { DEFAULT_TARGET, formatTime, MAX_MINUTES, parseTime, readSets, readTarget, TIME_STEP, timedKind } from '../lib/timed'
import { discardWorkout, finishWorkout, updateProfile, updateWorkout, useActiveWorkout, useLastSets, type LastSets, type Workout } from '../store'

const ACCENT = '#C6F24E'
const REST_KEY = 'gg-rest-end'

export default function WorkoutScreen() {
  const { uid } = useApp()
  const active = useActiveWorkout(uid)
  const last = useLastSets(uid)
  if (active === undefined || last === undefined) return <Loading />
  if (active === null) return <Navigate to="/" replace />
  return <WorkoutView workout={active} last={last} />
}

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

function useWakeLock() {
  useEffect(() => {
    type WL = { release: () => Promise<void> }
    const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WL> } }
    let lock: WL | null = null
    const request = () => { nav.wakeLock?.request('screen').then((l) => { lock = l }).catch(() => undefined) }
    const onVis = () => { if (document.visibilityState === 'visible') request() }
    request()
    document.addEventListener('visibilitychange', onVis)
    return () => { document.removeEventListener('visibilitychange', onVis); lock?.release().catch(() => undefined) }
  }, [])
}

const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function WorkoutView({ workout, last }: { workout: Workout; last: Record<string, LastSets> }) {
  const { uid, profile, library } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const now = useNow(500)
  useWakeLock()

  const idx = Math.min(workout.current, workout.exercises.length - 1)
  const we = workout.exercises[idx]
  const ex = getExercise(we.exerciseId)
  // Cardio and planks are logged in minutes: no weight, and `r` holds the time
  const timed = timedKind(ex)
  const target = readTarget(ex, we)
  const lastSets = last[we.exerciseId] && readSets(ex, last[we.exerciseId].sets)
  const bodyweight = timed !== null || (ex?.bodyweight ?? false)
  const showReps = (r: number) => (timed ? formatTime(timed, r) : String(r))
  const step = profile.steps?.[we.exerciseId] ?? (ex?.step || 2.5)
  const cycleStep = () => {
    const i = WEIGHT_STEPS.indexOf(step)
    const next = WEIGHT_STEPS[(i + 1) % WEIGHT_STEPS.length]
    updateProfile(uid, { steps: { ...(profile.steps ?? {}), [we.exerciseId]: next } })
  }
  const sug = suggest(lastSets, we.sets, target.repMin, target.repMax, bodyweight ? 0 : step, timed ? TIME_STEP[timed] : 1)
  const setIndex = we.done.length
  const allDone = setIndex >= we.sets

  const defaultWeight = we.done.length ? we.done[we.done.length - 1].w : sug.weight
  const defaultReps = sug.reps[setIndex] ?? (we.done.length ? we.done[we.done.length - 1].r : target.repMin)
  const key = `${idx}-${we.exerciseId}-${setIndex}`
  const [entry, setEntry] = useState({ key, w: defaultWeight, r: defaultReps })
  if (entry.key !== key) setEntry({ key, w: defaultWeight, r: defaultReps })

  // Rest timer survives reloads so she can lock the phone and come back
  const [restEnd, setRestEnd] = useState<number>(() => Number(localStorage.getItem(REST_KEY) || 0))
  const remaining = restEnd - now
  const resting = remaining > 0
  const audio = useRef<AudioContext | null>(null)
  const beeped = useRef(restEnd)
  useEffect(() => {
    if (restEnd && remaining <= 0 && beeped.current !== restEnd) {
      beeped.current = restEnd
      if (profile.soundOn !== false && audio.current) beep(audio.current)
    }
  }, [remaining, restEnd, profile.soundOn])
  const setRest = (end: number) => { setRestEnd(end); localStorage.setItem(REST_KEY, String(end)) }

  const [sheet, setSheet] = useState<'swap' | 'photo' | 'warmup' | null>(null)
  const swaps = sheet === 'swap' && ex ? alternatives(library, ex) : []
  // "How to do it" dropdown: closed by default, closes again when she moves to another exercise
  const howToKey = `${idx}-${we.exerciseId}`
  const [howTo, setHowTo] = useState({ key: howToKey, open: false })
  const howToOpen = howTo.key === howToKey && howTo.open
  const howToRef = useRef<HTMLDivElement>(null)
  const openHowTo = (open: boolean, scroll = false) => {
    setHowTo({ key: howToKey, open })
    if (scroll) requestAnimationFrame(() => howToRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const isBarbell = ex?.equipment === 'barbell'
  const bar = profile.barKg ?? 20
  const plateText = (w: number) => {
    const p = platesPerSide(w, bar)
    return p.plates.length ? p.plates.map(formatKg).join(' + ') : '-'
  }

  const save = (patch: Partial<Workout>) => updateWorkout(uid, workout.id, patch)
  const replaceCurrent = (fn: (e: Workout['exercises'][number]) => Workout['exercises'][number]) =>
    save({ exercises: workout.exercises.map((e, i) => (i === idx ? fn(e) : e)) })

  const logSet = () => {
    if (!audio.current) {
      try { audio.current = new AudioContext() } catch { audio.current = null }
    }
    audio.current?.resume().catch(() => undefined)
    replaceCurrent((e) => ({ ...e, done: [...e.done, { w: bodyweight ? 0 : entry.w, r: entry.r }] }))
    setRest(Date.now() + we.restSec * 1000)
  }
  const undo = () => replaceCurrent((e) => ({ ...e, done: e.done.slice(0, -1) }))
  const go = (i: number) => { save({ current: i }); setRest(0) }
  const finish = () => {
    if (!window.confirm(t('finishConfirm'))) return
    setRest(0)
    finishWorkout(uid, workout, profile)
    navigate(`/done/${workout.id}`, { replace: true })
  }
  const discard = () => {
    if (!window.confirm(t('discardConfirm'))) return
    setRest(0)
    discardWorkout(uid, workout.id)
    navigate('/', { replace: true })
  }
  const swapTo = (alt: Exercise) => {
    const altTimed = timedKind(alt)
    // A rep range makes no sense as a time (and the other way round), so start from that kind's usual target
    const targets = altTimed === timed ? {} : altTimed ? DEFAULT_TARGET[altTimed] : { sets: 3, repMin: 8, repMax: 12 }
    replaceCurrent((e) => ({ ...e, ...targets, exerciseId: alt.id, done: [] }))
    setSheet(null)
  }

  const { main, helping } = splitByLevel(ex?.muscles ?? {})
  const nextEx = workout.exercises[idx + 1]
  const name = exerciseName(ex, lang, we.exerciseId)

  return (
    <main className="screen" style={{ gap: 12, paddingTop: 'calc(10px + var(--safe-top))' }}>
      <header className="row between">
        <button type="button" className="btn icon round" style={{ flexShrink: 0 }} aria-label={t('today')} onClick={() => navigate('/')}><IconChevronDown /></button>
        <div className="center" style={{ minWidth: 0, padding: '0 6px' }}>
          <p className="display" style={{ fontSize: 20, overflowWrap: 'anywhere' }}>{workout.routineName} · {idx + 1}/{workout.exercises.length}</p>
          <p className="small muted" style={{ fontVariantNumeric: 'tabular-nums' }}>{mmss(now - workout.startedAt)}</p>
        </div>
        <button type="button" className="btn round outline-accent" style={{ flexShrink: 0 }} onClick={finish}>{t('finish').toUpperCase()}</button>
      </header>

      <div className="progress-segs" role="group" aria-label={t('exerciseOf', { i: idx + 1, n: workout.exercises.length })}>
        {workout.exercises.map((e, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={exerciseName(getExercise(e.exerciseId), lang, e.exerciseId)}
            style={{ flex: 1, height: 20, border: 0, background: 'transparent', padding: 0, display: 'flex', alignItems: 'center' }}
          >
            <span style={{ display: 'block', width: '100%', height: 4, borderRadius: 2, background: i === idx ? ACCENT : e.done.length >= e.sets ? ACCENT : 'var(--line)', opacity: i === idx ? 0.5 : 1 }} />
          </button>
        ))}
      </div>

      <div className="card row" style={{ padding: 8, gap: 8, justifyContent: 'space-between' }}>
        <button type="button" onClick={() => setSheet('photo')} aria-label={t('photo')} style={{ padding: 0, border: 0, background: 'none', flexShrink: 0 }}>
          <ExercisePhoto exercise={ex} size={150} animate />
        </button>
        <GorillaBody muscles={ex?.muscles ?? {}} size={150} lang={lang} accent={ACCENT} />
      </div>

      <div className="col" style={{ gap: 6 }}>
        <div className="row between" style={{ alignItems: 'center' }}>
          <h1 className="display grow" style={{ fontSize: 34 }}>{name}</h1>
          <div className="row" style={{ gap: 8 }}>
            <button type="button" className="btn icon round" aria-label={t('formVideo')} onClick={() => openHowTo(true, true)} style={{ background: ACCENT, color: 'var(--on-accent)', border: 0 }}><IconPlay /></button>
            <button type="button" className="btn icon round" aria-label={t('swap')} onClick={() => setSheet('swap')}><IconSwap /></button>
          </div>
        </div>
        <p className="small" style={{ lineHeight: 1.45 }}>
          <span className="dot" style={{ background: ACCENT, width: 8, height: 8, marginRight: 6 }} />
          <strong>{main.map((k) => capitalize(MUSCLE_NAMES[lang][k])).join(', ') || '-'}</strong>
          {helping.length > 0 && (
            <span className="muted">
              <span className="dot" style={{ background: helpColor(ACCENT), width: 8, height: 8, margin: '0 6px 0 10px' }} />
              {helping.map((k) => MUSCLE_NAMES[lang][k]).join(', ')}
            </span>
          )}
        </p>
      </div>

      {ex && (
        <div ref={howToRef} className="card col" style={{ padding: 0, gap: 0, scrollMarginTop: 12 }}>
          <button
            type="button"
            aria-expanded={howToOpen}
            aria-controls="how-to"
            onClick={() => openHowTo(!howToOpen)}
            className="row between"
            style={{ width: '100%', padding: '14px 16px', border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'left', gap: 12 }}
          >
            <span className="col" style={{ gap: 2 }}>
              <span className="label accent">{t('instructions')}</span>
              <span className="small muted">{lang === 'fr' ? 'Vidéo, points clés, étape par étape' : 'Video, form cues, step by step'}</span>
            </span>
            <IconChevronDown size={20} style={{ flexShrink: 0, transform: howToOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
          {howToOpen && (
            <div id="how-to" className="col" style={{ gap: 14, padding: '0 16px 16px' }}>
              <ExerciseHowTo exercise={ex} />
              <button type="button" className="btn" onClick={() => openHowTo(false)}>
                <IconChevronDown size={18} style={{ transform: 'rotate(180deg)' }} />{lang === 'fr' ? 'Masquer' : 'Hide'}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="card row between" style={{ gap: 12 }}>
        <div className="grow">
          <p className="label">{t('lastTime')}</p>
          <p style={{ marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
            {lastSets?.length ? (timed ? `${lastSets.map((s) => showReps(s.r)).join(', ')} min` : formatSets(lastSets, bodyweight)) : <span className="small muted">{t(timed ? 'firstTimeTimed' : 'firstTime', { min: showReps(target.repMin), max: showReps(target.repMax) })}</span>}
          </p>
        </div>
        {sug.kind === 'add-weight' && (
          <span className="chip" style={{ color: ACCENT, gap: 6, flexShrink: 0 }}><IconArrowUp size={14} />{t('tryWeight', { w: formatKg(sug.weight) })}</span>
        )}
        {sug.kind === 'add-reps' && !allDone && (
          <span className="chip dim" style={{ flexShrink: 0 }}>{t(timed ? 'tryTime' : 'tryReps', { r: showReps(sug.reps[setIndex] ?? target.repMax) })}</span>
        )}
      </div>

      {profile.showWarmup === true && we.done.length === 0 && !bodyweight && !allDone && (
        <button type="button" className="link-btn small" style={{ alignSelf: 'flex-start', color: 'var(--accent)' }} onClick={() => setSheet('warmup')}>{t('warmup')}</button>
      )}

      {we.done.length > 0 && (
        <div className="row wrap" style={{ gap: 6 }} aria-label="Logged sets">
          {we.done.map((s, i) => (
            <span key={i} className="chip solid" style={{ gap: 6, fontVariantNumeric: 'tabular-nums' }}>
              <IconCheck size={14} style={{ color: ACCENT }} />{timed ? `${showReps(s.r)} min` : bodyweight ? `${s.r}` : `${formatKg(s.w)} × ${s.r}`}
            </span>
          ))}
          <button type="button" className="btn icon round ghost" aria-label={t('undoSet')} onClick={undo} style={{ border: 0 }}><IconUndo size={18} /></button>
        </div>
      )}

      {resting && (
        <section className="card row" aria-label={t('rest')} style={{ gap: 10 }}>
          <div className="grow">
            <p className="label">{t('rest')}</p>
            <p className="display" style={{ fontSize: 34, fontVariantNumeric: 'tabular-nums' }}>{mmss(remaining)}</p>
          </div>
          <button type="button" className="btn" onClick={() => setRest(restEnd + 15000)}>+15s</button>
          <button type="button" className="btn" style={{ background: 'var(--surface-2)' }} onClick={() => setRest(0)}>{t('skip')}</button>
        </section>
      )}

      {!allDone ? (
        <>
          <section className="card" aria-label={t('setOf', { i: setIndex + 1, n: we.sets })}>
            <p className="label accent" style={{ marginBottom: 10 }}>{t('setOf', { i: setIndex + 1, n: we.sets })}</p>
            <div style={{ display: 'grid', gridTemplateColumns: bodyweight ? '1fr' : '1fr 1fr', gap: 12 }}>
              {!bodyweight && (
                <div className="col" style={{ gap: 6, alignItems: 'center' }}>
                  <Stepper label={t('weightKg')} value={entry.w} display={formatKg(entry.w)} step={step} decimal onSet={(w) => setEntry({ ...entry, w })} />
                  <button type="button" className="link-btn small" style={{ minHeight: 32 }} onClick={cycleStep}>{t('weightStep', { w: formatKg(step) })}</button>
                  {isBarbell && entry.w > bar && <span className="small muted">{t('perSide')}: {plateText(entry.w)}</span>}
                </div>
              )}
              {timed ? (
                <Stepper key={timed} label={t('minutes')} value={entry.r} display={showReps(entry.r)} step={TIME_STEP[timed]} min={timed === 'hold' ? 0.25 : 1} max={MAX_MINUTES[timed]} parse={(x) => parseTime(timed, x)} onSet={(r) => setEntry({ ...entry, r })} />
              ) : (
                <Stepper label={t('reps')} value={entry.r} display={String(entry.r)} step={1} min={1} onSet={(r) => setEntry({ ...entry, r })} />
              )}
            </div>
          </section>
          <button type="button" className="btn primary" style={{ marginTop: 'auto' }} onClick={logSet}>
            <IconCheck size={22} />{t('logSet', { i: setIndex + 1 })}
          </button>
        </>
      ) : (
        <div className="col" style={{ marginTop: 'auto' }}>
          <p className="display center" style={{ fontSize: 26 }}>{t('allSetsDone')}</p>
          <button type="button" className="btn" onClick={() => replaceCurrent((e) => ({ ...e, sets: e.sets + 1 }))}>{t('addSet')}</button>
          {nextEx ? (
            <button type="button" className="btn primary small-text" onClick={() => go(idx + 1)}>
              {t('next', { name: exerciseName(getExercise(nextEx.exerciseId), lang, nextEx.exerciseId) })}<IconChevronRight />
            </button>
          ) : (
            <button type="button" className="btn primary small-text" onClick={finish}>{t('finish')}</button>
          )}
        </div>
      )}

      <button type="button" className="link-btn small danger" style={{ alignSelf: 'center', color: 'var(--danger)' }} onClick={discard}>{t('discard')}</button>

      {sheet === 'warmup' && ex && (
        <Sheet title={t('warmup')} onClose={() => setSheet(null)}>
          <p className="small muted">{t('warmupHint')}</p>
          <ul className="list">
            {warmupSets(entry.w || sug.weight, step, isBarbell ? bar : 0).map((s, i) => (
              <li key={i} className="row between" style={{ padding: '12px 0' }}>
                <span className="display" style={{ fontSize: 24 }}>{formatKg(s.w)} kg × {s.r}</span>
                {isBarbell && <span className="small muted">{t('perSide')}: {plateText(s.w)}</span>}
              </li>
            ))}
            <li className="row between" style={{ padding: '12px 0' }}>
              <span className="display" style={{ fontSize: 24, color: 'var(--accent)' }}>{formatKg(entry.w || sug.weight)} kg</span>
              <span className="small muted">{t('setOf', { i: 1, n: we.sets })}</span>
            </li>
          </ul>
        </Sheet>
      )}
      {sheet === 'photo' && ex && (
        <Sheet title={name} onClose={() => setSheet(null)}>
          <ExercisePhoto exercise={ex} size="100%" animate style={{ height: 'auto', aspectRatio: '1 / 1' }} />
          <MachinePhotoButton exercise={ex} />
        </Sheet>
      )}
      {sheet === 'swap' && ex && (
        <Sheet title={t('swapTitle')} onClose={() => setSheet(null)}>
          {swaps.length === 0 && (
            <p className="muted">{lang === 'fr' ? 'Aucun exercice assez proche dans la bibliothèque.' : 'No close match in the library.'}</p>
          )}
          {swaps.length > 0 && (
            <p className="small muted">{lang === 'fr' ? 'Classés selon les muscles en commun avec cet exercice.' : 'Ranked by how many muscles they share with this exercise.'}</p>
          )}
          <ul className="list">
            {swaps.map(({ exercise: alt, match }) => {
              const pct = Math.round(match * 100)
              return (
                <li key={alt.id}>
                  <button type="button" className="list-item" onClick={() => swapTo(alt)}>
                    <ExercisePhoto exercise={alt} size={56} />
                    <span className="grow col" style={{ gap: 4, minWidth: 0 }}>
                      <span style={{ fontWeight: 600 }}>{alt.name[lang]}</span>
                      <span className="small muted">{equipmentName(alt.equipment, lang)}</span>
                      <span className="row" style={{ gap: 8 }} aria-label={lang === 'fr' ? `${pct} % de muscles en commun` : `${pct}% muscle match`}>
                        <span aria-hidden="true" style={{ flex: 1, height: 6, borderRadius: 3, background: 'var(--line)', overflow: 'hidden' }}>
                          <span style={{ display: 'block', width: `${pct}%`, height: '100%', borderRadius: 3, background: ACCENT }} />
                        </span>
                        <span aria-hidden="true" className="small" style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', minWidth: 38, textAlign: 'right' }}>{pct}%</span>
                      </span>
                    </span>
                    <IconChevronRight size={18} style={{ flexShrink: 0 }} />
                  </button>
                </li>
              )
            })}
          </ul>
        </Sheet>
      )}
    </main>
  )
}

function beep(ctx: AudioContext) {
  const t0 = ctx.currentTime
  for (const offset of [0, 0.22]) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, t0 + offset)
    gain.gain.exponentialRampToValueAtTime(0.3, t0 + offset + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.16)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t0 + offset)
    osc.stop(t0 + offset + 0.18)
  }
}
