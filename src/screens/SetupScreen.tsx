import { useState } from 'react'
import { PROGRAMS } from '../data/programs'
import { LangContext, translate, type Lang } from '../i18n'
import { createProfile } from '../store'

const OWN = 'own'

export default function SetupScreen({ uid, initialLang }: { uid: string; initialLang: Lang }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [choice, setChoice] = useState<string>(OWN)
  const [busy, setBusy] = useState(false)
  const t = (k: Parameters<typeof translate>[1], v?: Record<string, string | number>) => translate(lang, k, v)

  const start = () => {
    setBusy(true)
    createProfile(uid, lang, PROGRAMS.find((p) => p.id === choice) ?? null)
  }

  const cardStyle = (selected: boolean) => ({
    textAlign: 'left' as const,
    border: `1.5px solid ${selected ? 'var(--accent)' : 'transparent'}`,
    color: 'inherit',
  })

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
          <button type="button" className="card" aria-pressed={choice === OWN} onClick={() => setChoice(OWN)} style={cardStyle(choice === OWN)}>
            <span className="display h-md">{t('buildOwn')}</span>
            <p className="small muted" style={{ marginTop: 4 }}>{t('buildOwnHint')}</p>
          </button>
          {PROGRAMS.map((p) => (
            <button key={p.id} type="button" className="card" aria-pressed={choice === p.id} onClick={() => setChoice(p.id)} style={cardStyle(choice === p.id)}>
              <div className="row between">
                <span className="display h-md">{p.name[lang]}</span>
                <span className="small muted">{t('daysPerWeek', { n: p.id === 'ppl' ? '3-6' : p.days })}</span>
              </div>
              <p className="small muted" style={{ marginTop: 4 }}>{p.description[lang]}</p>
              <p className="small" style={{ marginTop: 6 }}>{p.routines.map((r) => r.name[lang]).join(' · ')}</p>
            </button>
          ))}
        </section>
        <button type="button" className="btn primary" style={{ marginTop: 'auto' }} disabled={busy} onClick={start}>{t('nextStep')}</button>
      </main>
    </LangContext.Provider>
  )
}
