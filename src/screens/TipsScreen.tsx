import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useT } from '../i18n'
import { TIPS } from '../data/tips'
import { IconChevronDown, IconChevronLeft } from '../components/Icons'

export default function TipsScreen() {
  const { t, lang } = useT()
  const navigate = useNavigate()
  const [open, setOpen] = useState<string | null>(TIPS[0]?.id ?? null)

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <h1 className="display h-lg">{t('tipsTitle')}</h1>
      <p className="muted">{t('tipsCard')}</p>
      <ul className="col" style={{ listStyle: 'none', margin: 0, padding: 0, gap: 8 }}>
        {TIPS.map((tip) => {
          const expanded = open === tip.id
          return (
            <li key={tip.id} className="card" style={{ padding: 0 }}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : tip.id)}
                className="row between"
                style={{ width: '100%', minHeight: 56, padding: '12px 16px', background: 'none', border: 0, textAlign: 'left', color: 'inherit' }}
              >
                <span style={{ fontWeight: 700 }}>{tip.title[lang]}</span>
                <IconChevronDown size={18} style={{ transform: expanded ? 'rotate(180deg)' : 'none', flexShrink: 0, color: 'var(--text-2)' }} />
              </button>
              {expanded && (
                <div className="col" style={{ padding: '0 16px 16px', gap: 10 }}>
                  {tip.body[lang].map((p, i) => <p key={i} style={{ lineHeight: 1.5 }}>{p}</p>)}
                  {tip.sources && tip.sources.length > 0 && (
                    <ul className="col small" style={{ margin: 0, paddingLeft: 18, gap: 4 }}>
                      {tip.sources.map((s) => (
                        <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </main>
  )
}
