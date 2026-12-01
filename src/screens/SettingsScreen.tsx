import { signOut } from 'firebase/auth'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { auth } from '../firebase'
import { useT } from '../i18n'
import { SyncBadge } from '../components/ui'
import { IconChevronLeft } from '../components/Icons'
import { exportBackup, updateProfile } from '../store'

export default function SettingsScreen() {
  const { uid, email, profile } = useApp()
  const { t } = useT()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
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
        <p className="small">{email}</p>
        <button type="button" className="btn danger" onClick={() => signOut(auth)}>{t('signOut')}</button>
      </section>

      <p className="small muted" style={{ marginTop: 'auto' }}>{t('about')}</p>
    </main>
  )
}
