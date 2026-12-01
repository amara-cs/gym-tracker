import { useState } from 'react'
import { useT } from '../i18n'

const KEY = 'gg-install-hint-dismissed'

function isIosBrowserTab(): boolean {
  if (typeof window === 'undefined') return false
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent)
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true || window.matchMedia('(display-mode: standalone)').matches
  return ios && !standalone
}

/** On iPhone Safari, explains how to install the app before she starts logging. */
export default function InstallHint() {
  const { t } = useT()
  const [hidden, setHidden] = useState(() => {
    try { return localStorage.getItem(KEY) === '1' } catch { return false }
  })
  if (hidden || !isIosBrowserTab()) return null
  return (
    <div className="banner col" role="note" style={{ margin: 'calc(12px + var(--safe-top)) 20px 0' }}>
      <strong>{t('installTitle')}</strong>
      <span className="small">{t('installSteps')}</span>
      <button type="button" className="btn" onClick={() => { setHidden(true); try { localStorage.setItem(KEY, '1') } catch { /* ignore */ } }}>{t('installDismiss')}</button>
    </div>
  )
}
