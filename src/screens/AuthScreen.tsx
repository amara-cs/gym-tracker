import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { useState, type FormEvent } from 'react'
import { auth } from '../firebase'
import { useT } from '../i18n'
import GorillaBody from '../components/GorillaBody'

function friendlyError(code: string, fr: boolean): string {
  const msgs: Record<string, [string, string]> = {
    'auth/invalid-credential': ['Email or password is wrong.', 'E-mail ou mot de passe incorrect.'],
    'auth/wrong-password': ['Email or password is wrong.', 'E-mail ou mot de passe incorrect.'],
    'auth/user-not-found': ['No account with this email yet.', 'Aucun compte avec cet e-mail.'],
    'auth/email-already-in-use': ['There is already an account with this email. Sign in instead.', 'Un compte existe déjà avec cet e-mail. Connecte-toi.'],
    'auth/weak-password': ['The password needs at least 6 characters.', 'Le mot de passe doit faire au moins 6 caractères.'],
    'auth/invalid-email': ['That email address looks wrong.', 'Cette adresse e-mail semble incorrecte.'],
    'auth/network-request-failed': ['No connection. Signing in needs internet once.', 'Pas de connexion. La première connexion nécessite internet.'],
  }
  const m = msgs[code]
  return m ? m[fr ? 1 : 0] : fr ? 'Quelque chose n’a pas marché. Réessaie.' : 'Something went wrong. Try again.'
}

export default function AuthScreen() {
  const { t, lang } = useT()
  const [mode, setMode] = useState<'signin' | 'create'>('create')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'create') await createUserWithEmailAndPassword(auth, email.trim(), password)
      else await signInWithEmailAndPassword(auth, email.trim(), password)
    } catch (err) {
      setError(friendlyError((err as { code?: string }).code ?? '', lang === 'fr'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="screen">
      <div className="card stage" style={{ marginTop: 8 }}>
        <GorillaBody muscles={{ biceps: 3, deltSide: 3, pecUpper: 3 }} size={200} view="front" lang={lang} />
      </div>
      <h1 className="display h-lg">{t('appName')}</h1>
      <p className="muted">{t('authIntro')}</p>
      <form className="col" onSubmit={submit}>
        <div className="field">
          <label htmlFor="email">{t('email')}</label>
          <input id="email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="password">{t('password')}</label>
          <input id="password" className="input" type="password" autoComplete={mode === 'create' ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
          {mode === 'create' && <span className="small muted">{t('passwordHint')}</span>}
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn primary small-text" type="submit" disabled={busy}>{mode === 'create' ? t('createAccount') : t('signIn')}</button>
      </form>
      <button type="button" className="link-btn" onClick={() => { setMode(mode === 'create' ? 'signin' : 'create'); setError('') }}>
        {mode === 'create' ? t('haveAccount') : t('noAccount')}
      </button>
    </main>
  )
}
