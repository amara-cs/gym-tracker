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
  sessions: { en: 'How many days a week do you train?', fr: 'Combien de jours par semaine t’entraînes-tu ?' },
  summary: { en: '{a} of {b} muscle groups in the sweet spot', fr: '{a} groupes musculaires sur {b} dans la zone idéale' },
  summaryOk: { en: '{c} more are okay', fr: '{c} autres sont corrects' },
  improve: { en: 'What to improve', fr: 'À améliorer' },
  allGood: { en: 'Nothing important missing. Nice split.', fr: 'Rien d’important ne manque. Beau programme.' },
  perMuscle: { en: 'Weekly sets per muscle', fr: 'Séries par semaine et par muscle' },
  low: { en: 'Low', fr: 'Faible' },
  ok: { en: 'Okay', fr: 'Correct' },
  good: { en: 'Sweet spot', fr: 'Zone idéale' },
  high: { en: 'A lot', fr: 'Beaucoup' },
  bands: {
    en: 'Sweet spot: the weekly sets where studies see the most growth. Okay: still grows, a few more sets would add a bit more. Low: probably too little to grow much.',
    fr: 'Zone idéale : le nombre de séries par semaine où les études voient le plus de progrès. Correct : ça progresse, quelques séries de plus aideraient un peu. Faible : sans doute trop peu pour bien progresser.',
  },
  method: {
    en: 'How it counts: each set counts 1 for its main muscles and ½ for helping muscles. More weekly sets give more growth, with smaller gains the more you add, and fewer sets still work. Sources:',
    fr: 'Calcul : chaque série compte 1 pour les muscles principaux et ½ pour les muscles en soutien. Plus de séries par semaine donnent plus de progrès, avec des gains de plus en plus petits, et moins de séries marchent quand même. Sources :',
  },
  legend: { en: 'Weekly sets', fr: 'Séries / semaine' },
  noRoutines: { en: 'Add a routine first, then come back here.', fr: 'Ajoute d’abord une séance, puis reviens ici.' },
}

const SOURCES = [
  { label: 'Schoenfeld et al. 2017 (volume)', url: 'https://pubmed.ncbi.nlm.nih.gov/27433992/' },
  { label: 'Schoenfeld et al. 2016 (frequency)', url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/' },
  { label: 'Pelland et al. 2024 (volume and frequency)', url: 'https://sportrxiv.org/index.php/server/preprint/view/460' },
]

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

/** "Your 4 routines take turns: Upper A → Lower A → ... At 3 days a week, each one comes around 3 times every 4 weeks." */
function rotationText(names: string[], days: number, lang: 'en' | 'fr'): string {
  const n = names.length
  const g = gcd(days, n)
  const times = days / g
  const weeks = n / g
  const order = names.join(' → ')
  if (lang === 'fr') {
    const freq = weeks === 1
      ? (times === 1 ? 'une fois par semaine' : times === 2 ? 'deux fois par semaine' : `${times} fois par semaine`)
      : `${times} fois toutes les ${weeks} semaines`
    return n === 1
      ? `Tu as une séance. À ${days} jours par semaine, tu la fais ${freq}.`
      : `Tes ${n} séances s’enchaînent dans cet ordre : ${order}. À ${days} jours par semaine, chacune revient ${freq}.`
  }
  const freq = weeks === 1
    ? (times === 1 ? 'once a week' : times === 2 ? 'twice a week' : `${times} times a week`)
    : `${times} times every ${weeks} weeks`
  return n === 1
    ? `You have one routine. At ${days} days a week, you do it ${freq}.`
    : `Your ${n} routines take turns in this order: ${order}. At ${days} days a week, each one comes around ${freq}.`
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
  const statusColor: Record<Status, string> = { low: '#FFB547', ok: '#93A85A', good: ACCENT, high: '#7CC4FF' }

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
        {ordered.length > 0 && <p className="small muted" style={{ lineHeight: 1.45 }}>{rotationText(ordered.map((r) => r.name), sessions, lang)}</p>}
      </section>

      {ordered.length === 0 ? (
        <p className="banner">{tx('noRoutines')} <Link to="/routines">{t('routines')}</Link></p>
      ) : (
        <>
          <div className="card stage" style={{ paddingTop: 40, flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <p style={{ position: 'absolute', left: 16, right: 16, top: 12, fontWeight: 700 }}>{tx('summary', { a: a.inRange, b: a.counted })}{a.okay > 0 && <span className="small muted" style={{ fontWeight: 500 }}> · {tx('summaryOk', { c: a.okay })}</span>}</p>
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
          <p className="small muted">{tx('bands')}</p>
          <p className="small muted">
            {tx('method')}{' '}
            {SOURCES.map((s, i) => (
              <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{s.label}</a></span>
            ))}
          </p>
        </>
      )}
    </main>
  )
}
