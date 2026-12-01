import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { getExercise } from '../data/library'
import { PROGRAMS } from '../data/programs'
import { TabBar } from '../components/ui'
import { IconChevronDown, IconChevronRight, IconPlus, IconSettings } from '../components/Icons'
import { applyProgram, updateProfile } from '../store'

export default function RoutinesScreen() {
  const { uid, profile, routines } = useApp()
  const { t, lang } = useT()
  const ordered = profile.rotation.map((id) => routines.find((r) => r.id === id)).filter((r) => r !== undefined)
  const nextId = ordered.length ? ordered[profile.nextIndex % ordered.length].id : null

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= profile.rotation.length) return
    const rotation = [...profile.rotation]
    ;[rotation[i], rotation[j]] = [rotation[j], rotation[i]]
    const nextIndex = nextId ? Math.max(0, rotation.indexOf(nextId)) : 0
    updateProfile(uid, { rotation, nextIndex })
  }

  return (
    <>
      <main className="screen with-tabs">
        <div className="row between">
          <h1 className="display h-lg">{t('routines')}</h1>
          <Link to="/settings" className="btn icon round" aria-label={t('settings')}><IconSettings /></Link>
        </div>
        <section className="col">
          <h2 className="label">{t('myRotation')}</h2>
          <p className="small muted">{t('rotationHint')}</p>
          <ul className="list card" style={{ padding: '0 14px' }}>
            {ordered.map((r, i) => (
              <li key={r.id} className="row" style={{ gap: 4 }}>
                <Link to={`/routines/${r.id}`} className="list-item grow">
                  <span className="grow">
                    <span className="row" style={{ gap: 8 }}>
                      <span style={{ fontWeight: 700 }}>{r.name}</span>
                      {r.id === nextId && <span className="label accent" style={{ fontSize: 10 }}>{t('todayLabel')}</span>}
                    </span>
                    <span className="small muted" style={{ display: 'block', marginTop: 2 }}>
                      {r.exercises.map((e) => getExercise(e.exerciseId)?.name[lang] ?? e.exerciseId).slice(0, 3).join(', ')}
                      {r.exercises.length > 3 ? ` +${r.exercises.length - 3}` : ''}
                    </span>
                  </span>
                  <IconChevronRight size={18} style={{ color: 'var(--text-2)' }} />
                </Link>
                <div className="col" style={{ gap: 0 }}>
                  <button type="button" className="btn icon ghost" style={{ border: 0, height: 36 }} aria-label={t('moveUp')} disabled={i === 0} onClick={() => move(i, -1)}><IconChevronDown size={18} style={{ transform: 'rotate(180deg)' }} /></button>
                  <button type="button" className="btn icon ghost" style={{ border: 0, height: 36 }} aria-label={t('moveDown')} disabled={i === ordered.length - 1} onClick={() => move(i, 1)}><IconChevronDown size={18} /></button>
                </div>
              </li>
            ))}
          </ul>
          <Link to="/routines/new" className="btn"><IconPlus size={18} />{t('newRoutine')}</Link>
        </section>

        <section className="col" style={{ marginTop: 8 }}>
          <h2 className="label">{t('switchProgram')}</h2>
          {PROGRAMS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="card"
              style={{ textAlign: 'left', border: `1.5px solid ${profile.programId === p.id ? 'var(--accent)' : 'transparent'}`, color: 'inherit' }}
              onClick={() => { if (window.confirm(t('switchConfirm'))) applyProgram(uid, p, lang, routines) }}
            >
              <div className="row between">
                <span style={{ fontWeight: 700 }}>{p.name[lang]}</span>
                <span className="small muted">{t('daysPerWeek', { n: p.id === 'ppl' ? '3-6' : p.days })}</span>
              </div>
              <p className="small muted" style={{ marginTop: 4 }}>{p.routines.map((r) => r.name[lang]).join(' · ')}</p>
            </button>
          ))}
        </section>
      </main>
      <TabBar />
    </>
  )
}
