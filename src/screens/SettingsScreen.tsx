import { Link } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { useState } from 'react'
import { useApp } from '../AppContext'
import { auth } from '../firebase'
import { useT } from '../i18n'
import { Sheet, SyncBadge, TabBar } from '../components/ui'
import { LEVELS, LEVEL_NAMES } from '../lib/progression'
import { exportBackup, updateProfile } from '../store'

export default function SettingsScreen() {
  const { uid, email, profile } = useApp()
  const { t, lang } = useT()
  const [busy, setBusy] = useState(false)

  return (
    <>
    <main className="screen with-tabs">
      <h1 className="display h-lg">{t('settings')}</h1>

      <section className="col">
        <h2 className="label">{t('language')}</h2>
        <div className="seg" role="group" aria-label={t('language')}>
          <button type="button" aria-pressed={profile.lang === 'en'} onClick={() => updateProfile(uid, { lang: 'en' })}>English</button>
          <button type="button" aria-pressed={profile.lang === 'fr'} onClick={() => updateProfile(uid, { lang: 'fr' })}>Français</button>
        </div>
      </section>

      <section className="col">
        <h2 className="label">{t('timerSound')}</h2>
        <div className="seg" role="group" aria-label={t('timerSound')}>
          <button type="button" aria-pressed={profile.soundOn !== false} onClick={() => updateProfile(uid, { soundOn: true })}>{t('on')}</button>
          <button type="button" aria-pressed={profile.soundOn === false} onClick={() => updateProfile(uid, { soundOn: false })}>{t('off')}</button>
        </div>
      </section>

      <section className="col">
        <h2 className="label">{t('warmup')}</h2>
        <div className="seg" role="group" aria-label={t('warmup')}>
          <button type="button" aria-pressed={profile.showWarmup === true} onClick={() => updateProfile(uid, { showWarmup: true })}>{t('on')}</button>
          <button type="button" aria-pressed={profile.showWarmup !== true} onClick={() => updateProfile(uid, { showWarmup: false })}>{t('off')}</button>
        </div>
        <p className="small muted">{lang === 'fr' ? 'Affiche un lien vers des séries d’échauffement avant la première série de chaque exercice.' : 'Shows a link to suggested warm-up sets before the first set of each exercise.'}</p>
      </section>

      <section className="col">
        <h2 className="label">{t('barWeight')}</h2>
        <div className="seg" role="group" aria-label={t('barWeight')}>
          {[20, 15, 10].map((kg) => (
            <button key={kg} type="button" aria-pressed={(profile.barKg ?? 20) === kg} onClick={() => updateProfile(uid, { barKg: kg })}>{kg} kg</button>
          ))}
        </div>
      </section>

      <section className="col">
        <h2 className="label">{lang === 'fr' ? 'Eau et créatine' : 'Water & creatine'}</h2>
        <Link to="/water" className="btn">{lang === 'fr' ? 'Objectif d’eau, dose de créatine, bouteille' : 'Water goal, creatine dose, bottle size'}</Link>
      </section>

      <LevelMessages />

      <section className="col">
        <h2 className="label">{t('sync')}</h2>
        <SyncBadge />
      </section>

      <section className="col">
        <h2 className="label">{t('backup')}</h2>
        <p className="small muted">{t('exportHint')}</p>
        <button type="button" className="btn" disabled={busy} onClick={async () => { setBusy(true); try { await exportBackup(uid) } finally { setBusy(false) } }}>{t('exportBackup')}</button>
      </section>

      <section className="col">
        <h2 className="label">{t('account')}</h2>
        {email ? (
          <>
            <p className="small">{email}</p>
            <button type="button" className="btn danger" onClick={() => signOut(auth)}>{t('signOut')}</button>
          </>
        ) : (
          <>
            <p className="small muted">{lang === 'fr' ? 'Mode test : pas de connexion. Les données restent liées à cet appareil.' : 'Testing mode: no login. Data is tied to this device.'}</p>
            <button type="button" className="btn danger" onClick={() => {
              if (window.confirm(lang === 'fr' ? 'Tout recommencer depuis le début ? Les données de test actuelles ne seront plus visibles.' : 'Start over from setup? The current test data will no longer be visible.')) signOut(auth)
            }}>{lang === 'fr' ? 'Recommencer depuis le début' : 'Start over from setup'}</button>
          </>
        )}
      </section>

      <p className="small muted" style={{ marginTop: 'auto' }}>{t('about')}</p>
    </main>
    <TabBar />
    </>
  )
}

/** He writes a note per level; after saving, the text is hidden until she reaches that level. */
function LevelMessages() {
  const { uid, profile } = useApp()
  const { t, lang } = useT()
  const [editing, setEditing] = useState<number | null>(null)
  const [text, setText] = useState('')
  const messages = profile.messages ?? {}
  const save = () => {
    if (editing === null) return
    const next = { ...messages }
    if (text.trim()) next[String(editing)] = text.trim()
    else delete next[String(editing)]
    updateProfile(uid, { messages: next })
    setEditing(null)
    setText('')
  }
  return (
    <section className="col">
      <h2 className="label">{t('levelMessages')}</h2>
      <p className="small muted">{t('levelMessagesHint')}</p>
      <ul className="list card" style={{ padding: '0 14px' }}>
        {LEVELS.slice(1).map((_, i) => {
          const level = i + 2
          const has = Boolean(messages[String(level)])
          return (
            <li key={level} className="row between" style={{ padding: '10px 0', gap: 8 }}>
              <span className="grow small">
                <strong>{t('levelShort', { n: level })}</strong> · {LEVEL_NAMES[level - 1][lang]}
                <span className="muted" style={{ display: 'block' }}>{has ? t('messageSaved') : ''}</span>
              </span>
              <button type="button" className="btn" style={{ height: 40 }} onClick={() => { setEditing(level); setText('') }}>
                {has ? t('replacePhoto').split(' ')[0] : t('writeMessage')}
              </button>
              {has && (
                <button type="button" className="btn ghost danger" style={{ height: 40, border: 0 }} onClick={() => {
                  const next = { ...messages }
                  delete next[String(level)]
                  updateProfile(uid, { messages: next })
                }}>{t('deleteLabel')}</button>
              )}
            </li>
          )
        })}
      </ul>
      {editing !== null && (
        <Sheet title={`${t('levelShort', { n: editing })} · ${LEVEL_NAMES[editing - 1][lang]}`} onClose={() => setEditing(null)}>
          <label className="sr-only" htmlFor="msg">{t('writeMessage')}</label>
          <textarea id="msg" className="input" style={{ height: 180, padding: 12, resize: 'none', lineHeight: 1.5 }} value={text} onChange={(e) => setText(e.target.value)} autoFocus />
          <button type="button" className="btn primary small-text" onClick={save} disabled={!text.trim()}>{t('save')}</button>
        </Sheet>
      )}
    </section>
  )
}
