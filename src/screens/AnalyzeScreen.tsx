import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getExercise } from '../data/library'
import { PROGRAMS } from '../data/programs'
import GorillaBody, { levelColor } from '../components/GorillaBody'
import { ExercisePhoto } from '../components/ExercisePhoto'
import AddToRoutine from '../components/AddToRoutine'
import { IconChevronLeft } from '../components/Icons'
import { analyzeSplit, type Status } from '../lib/analysis'
import { updateProfile } from '../store'

const ACCENT = '#C6F24E'
const T = {
  sessions: { en: 'Sessions per week', fr: 'Séances par semaine' },
  summary: { en: '{a} of {b} muscle groups in the sweet spot', fr: '{a} groupes musculaires sur {b} dans la bonne zone' },
  improve: { en: 'What to improve', fr: 'À améliorer' },
  allGood: { en: 'Nothing important missing. Nice split.', fr: 'Rien d’important ne manque. Beau programme.' },
  perMuscle: { en: 'Weekly sets per muscle', fr: 'Séries par semaine et par muscle' },
  low: { en: 'Low', fr: 'Faible' },
  good: { en: 'Good', fr: 'Bien' },
  high: { en: 'A lot', fr: 'Beaucoup' },
  method: {
    en: 'Counts each set as 1 for main muscles and ½ for helping muscles, assuming your routines rotate over the sessions per week above. Ranges follow research on weekly sets (about 10-20 for big muscles); see Tips.',
    fr: 'Compte chaque série 1 pour les muscles principaux et ½ pour les muscles en soutien, en supposant que tes séances tournent sur le nombre de séances par semaine choisi. Les fourchettes suivent la recherche sur les séries hebdomadaires (environ 10 à 20 pour les grands muscles) ; voir Conseils.',
  },
  legend: { en: 'Weekly sets', fr: 'Séries / semaine' },
  noRoutines: { en: 'Add a routine first, then come back here.', fr: 'Ajoute d’abord une séance, puis reviens ici.' },
}

export default function AnalyzeScreen() {
  const { uid, profile, routines } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const tx = (k: keyof typeof T, v: Record<string, string | number> = {}) =>
    Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, String(b)), T[k][lang])

  const ordered = profile.rotation.map((id) => routines.find((r) => r.id === id)).filter((r) => r !== undefined)
  const program = PROGRAMS.find((p) => p.id === profile.programId)
  const sessions = profile.daysPerWeek ?? program?.days ?? Math.max(ordered.length, 1)
  const a = useMemo(() => analyzeSplit(ordered, sessions, getExercise), [ordered, sessions])
  const inRoutines = new Set(ordered.flatMap((r) => r.exercises.map((e) => e.exerciseId)))
  const statusColor: Record<Status, string> = { low: '#FFB547', good: ACCENT, high: '#7CC4FF' }

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <h1 className="display h-lg">{t('analyzeTitle')}</h1>

      <section className="col">
        <h2 className="label">{tx('sessions')}</h2>
        <div className="seg" role="group" aria-label={tx('sessions')}>
          {[2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" aria-pressed={sessions === n} onClick={() => updateProfile(uid, { daysPerWeek: n })}>{n}</button>
          ))}
        </div>
      </section>

      {ordered.length === 0 ? (
        <p className="banner">{tx('noRoutines')} <Link to="/routines">{t('routines')}</Link></p>
      ) : (
        <>
          <div className="card stage" style={{ paddingTop: 40, flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <p style={{ position: 'absolute', left: 16, top: 12, fontWeight: 700 }}>{tx('summary', { a: a.inRange, b: a.counted })}</p>
            <GorillaBody muscles={a.fine} size={250} lang={lang} accent={ACCENT} />
            <div className="row small muted" style={{ gap: 12 }} aria-label={tx('legend')}>
              <span>{tx('legend')}:</span>
              {[['1-5', 1], ['6-9', 2], ['10+', 3]].map(([label, lv]) => (
                <span key={label} className="row" style={{ gap: 4 }}><span className="dot" style={{ background: levelColor(ACCENT, lv as number) }} />{label}</span>
              ))}
            </div>
          </div>

          <section className="col">
            <h2 className="label">{tx('improve')}</h2>
            {a.issues.length === 0 && <p className="banner">{tx('allGood')}</p>}
            {a.issues.map((issue) => {
              const ideas = issue.suggest.filter((id) => !inRoutines.has(id)).map((id) => getExercise(id)).filter((e) => e !== undefined)
              return (
                <div key={issue.id} className="card col" style={{ gap: 10 }}>
                  <p style={{ lineHeight: 1.45 }}>{issue.text[lang]}</p>
                  {ideas.slice(0, 2).map((e) => (
                    <div key={e.id} className="row" style={{ gap: 10 }}>
                      <Link to={`/exercise/${e.id}`}><ExercisePhoto exercise={e} size={52} /></Link>
                      <Link to={`/exercise/${e.id}`} className="grow small" style={{ color: 'inherit', fontWeight: 600, textDecoration: 'none' }}>{e.name[lang]}</Link>
                      <AddToRoutine exercise={e} label="" className="btn icon round" />
                    </div>
                  ))}
                </div>
              )
            })}
          </section>

          <section className="col">
            <h2 className="label">{tx('perMuscle')}</h2>
            <ul className="list card" style={{ padding: '4px 14px' }}>
              {a.units.map((u) => {
                const scale = Math.max(u.unit.max + 6, u.sets)
                return (
                  <li key={u.unit.key} style={{ padding: '10px 0' }}>
                    <div className="row between small">
                      <span style={{ fontWeight: 600 }}>{u.unit.name[lang]}</span>
                      <span>
                        <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{u.sets}</strong>
                        <span className="muted"> / {u.unit.min}-{u.unit.max} · </span>
                        <span style={{ color: statusColor[u.status], fontWeight: 700 }}>{tx(u.status)}</span>
                      </span>
                    </div>
                    <div style={{ position: 'relative', height: 8, borderRadius: 4, background: 'var(--line)', marginTop: 6 }} role="img" aria-label={`${u.sets} / ${u.unit.min}-${u.unit.max}`}>
                      <span style={{ position: 'absolute', left: `${(u.unit.min / scale) * 100}%`, width: `${((u.unit.max - u.unit.min) / scale) * 100}%`, top: 0, bottom: 0, background: '#33403A', borderRadius: 4 }} />
                      <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(100, (u.sets / scale) * 100)}%`, background: statusColor[u.status], borderRadius: 4 }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
          <p className="small muted">{tx('method')}</p>
        </>
      )}
    </main>
  )
}
