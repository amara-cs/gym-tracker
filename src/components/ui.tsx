import { useEffect, useState, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { useT } from '../i18n'
import { useSyncState } from '../store'
import { IconChart, IconCloud, IconDumbbell, IconHome, IconList, IconMinus, IconPlus, IconSettings } from './Icons'

export function TabBar() {
  const { t } = useT()
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? 'active' : '')
  return (
    <nav className="tabbar" aria-label="Main">
      <NavLink to="/" end className={cls}><IconHome size={24} />{t('today')}</NavLink>
      <NavLink to="/routines" className={cls}><IconList size={24} />{t('routines')}</NavLink>
      <NavLink to="/library" className={cls}><IconDumbbell size={24} />{t('library')}</NavLink>
      <NavLink to="/progress" className={cls}><IconChart size={24} />{t('progress')}</NavLink>
      <NavLink to="/settings" className={cls}><IconSettings size={24} />{t('settings')}</NavLink>
    </nav>
  )
}

export function Stepper({ label, value, display, step, min = 0, max = Infinity, onSet, decimal = false, parse }: {
  label: string
  value: number
  display: string
  step: number
  min?: number
  max?: number
  onSet: (n: number) => void
  decimal?: boolean
  /** Reads typed text for values shown in another format, like 1:30 */
  parse?: (text: string) => number | null
}) {
  const [text, setText] = useState<string | null>(null)
  const round = (n: number) => Math.round(n * 100) / 100
  const commit = () => {
    if (text !== null) {
      const n = parse ? parse(text) : parseFloat(text.replace(',', '.'))
      if (n !== null && !Number.isNaN(n)) onSet(Math.min(max, Math.max(min, decimal || parse ? round(n) : Math.round(n))))
    }
    setText(null)
  }
  return (
    <div className="stepper">
      <span className="label">{label}</span>
      <input
        aria-label={label}
        inputMode={decimal ? 'decimal' : 'numeric'}
        enterKeyHint="done"
        value={text ?? display}
        // Sized to the number so the dashed underline shows it can be typed
        style={{ width: `${Math.max(2, (text ?? display).length) + 0.8}ch` }}
        onFocus={(e) => {
          const input = e.target
          setText(parse ? display : String(round(value)))
          requestAnimationFrame(() => { input.select(); input.setSelectionRange(0, input.value.length) })
        }}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
      />
      <div className="btns">
        <button type="button" onClick={() => onSet(Math.max(min, round(value - step)))} aria-label={`${label} -${step}`}><IconMinus /></button>
        <button type="button" className="plus" onClick={() => onSet(Math.min(max, round(value + step)))} aria-label={`${label} +${step}`}><IconPlus /></button>
      </div>
    </div>
  )
}

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="row between">
          <h2 className="display h-md">{title}</h2>
          <button type="button" className="btn ghost" onClick={onClose}>OK</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function SyncBadge() {
  const { t } = useT()
  const s = useSyncState()
  const color = s === 'synced' ? 'var(--accent)' : s === 'saving' ? 'var(--text-2)' : '#FFB547'
  const text = s === 'synced' ? t('synced') : s === 'saving' ? t('saving') : t('offline')
  return (
    <span className="row small" style={{ gap: 6, color: 'var(--text-2)' }} role="status">
      <IconCloud size={16} style={{ color }} />
      {text}
    </span>
  )
}

export function Bar({ value }: { value: number }) {
  return (
    <div className="bar" role="img" aria-label={`${Math.round(value * 100)}%`}>
      <span style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </div>
  )
}

export function Loading() {
  const { t } = useT()
  return <div className="screen center muted" style={{ justifyContent: 'center' }}>{t('loading')}</div>
}
