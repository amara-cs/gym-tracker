import { useState } from 'react'
import { PROGRAMS } from '../data/programs'
import { LangContext, translate, type Lang } from '../i18n'
import { createProfile } from '../store'

export default function SetupScreen({ uid, initialLang }: { uid: string; initialLang: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [programId, setProgramId] = useState(PROGRAMS[0].id)
  const [busy, setBusy] = useState(false)
  const t = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(lang, k, v)

  const start = () => {
    setBusy(true)
    const program = PROGRAMS.find((p) => p.id === programId) ?? PROGRAMS[0]
    createProfile(uid, lang, program)
  }

  return (
    <LangContext.Provider value={lang}>
      <main className="screen">
        <h1 className="display h-lg" style={{ marginTop: 8 }}>{t('setupTitle')}</h1>
        <section className="col">
          <h2 className="label">{t('language')}</h2>
          <div className="seg" role="group" aria-label={t('language')}>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
            <button type="button" aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>Français</button>
          </div>
        </section>
        <section className="col">
          <h2 className="label">{t('pickProgram')}</h2>
          <p className="muted small">{t('pickProgramHint')}</p>
          {PROGRAMS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="card"
              aria-pressed={programId === p.id}
              onClick={() => setProgramId(p.id)}
              style={{ textAlign: 'left', border: `1.5px solid ${programId === p.id ? 'var(--accent)' : 'transparent'}`, color: 'inherit' }}
            >
              <div className="row between">
                <span className="display h-md">{p.name[lang]}</span>
                <span className="small muted">{t('daysPerWeek', { n: p.id === 'ppl' ? '3-6' : p.days })}</span>
              </div>
              <p className="small muted" style={{ marginTop: 4 }}>{p.description[lang]}</p>
              <p className="small" style={{ marginTop: 6 }}>{p.routines.map((r) => r.name[lang]).join(' · ')}</p>
            </button>
          ))}
        </section>
        <button type="button" className="btn primary" style={{ marginTop: 'auto' }} disabled={busy} onClick={start}>{t('startTraining')}</button>
      </main>
    </LangContext.Provider>
  )
}
