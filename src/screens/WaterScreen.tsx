import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT, type Lang } from '../i18n'
import Jug from '../components/Jug'
import { Loading } from '../components/ui'
import { IconCheck, IconChevronLeft, IconPlus, IconX } from '../components/Icons'
import { creatineWaterMl, dayKey, formatL, goalMl, lastDays, totalMl, waterSettings, type WaterSettings } from '../lib/water'
import { updateProfile } from '../store'
import { addWater, removeWater, setCreatineTaken, useWaterDay, useWaterDays } from '../waterStore'

const WATER = '#4FB3FF'
const QUICK = [250, 330, 500, 1000]

const S = {
  title: { en: 'Water', fr: 'Eau' },
  of: { en: 'of {g}', fr: 'sur {g}' },
  left: { en: '{n} to go, about {b} more of your {s} bottle', fr: 'Encore {n}, environ {b} de ta bouteille de {s}' },
  done: { en: 'Goal reached. Nice!', fr: 'Objectif atteint. Bravo !' },
  add: { en: 'Add {s}', fr: 'Ajouter {s}' },
  other: { en: 'Other amount (L)', fr: 'Autre quantité (L)' },
  creatine: { en: 'Creatine', fr: 'Créatine' },
  creatineToday: { en: 'Took my {g} g today', fr: 'J’ai pris mes {g} g aujourd’hui' },
  creatineOff: { en: 'Set your daily creatine below to track it here.', fr: 'Indique ta dose de créatine plus bas pour la suivre ici.' },
  log: { en: 'Today', fr: 'Aujourd’hui' },
  nothing: { en: 'Nothing logged yet today.', fr: 'Rien de noté aujourd’hui.' },
  week: { en: 'Last 7 days', fr: '7 derniers jours' },
  settings: { en: 'Your goal', fr: 'Ton objectif' },
  base: { en: 'Daily water (L)', fr: 'Eau par jour (L)' },
  dose: { en: 'Creatine per day (g)', fr: 'Créatine par jour (g)' },
  serving: { en: 'Your bottle (L)', fr: 'Ta bouteille (L)' },
  breakdown: { en: '{b} base + {c} for {g} g creatine = {t} a day', fr: '{b} de base + {c} pour {g} g de créatine = {t} par jour' },
  breakdownNoCr: { en: '{b} a day', fr: '{b} par jour' },
  how: {
    en: 'How the goal is set: EFSA’s reference for adult women is 2.0 L of water a day, counting drinks and food (about 1.6 L from drinks), so 2.0 L of drinks leaves some margin for training days. Creatine dissolves at about 14 g per litre, so each 5 g needs about 0.36 L of water; that amount is added on top. There is no official figure for extra water per gram of creatine, so change the base if you sweat a lot or it’s hot. Sources:',
    fr: 'Comment l’objectif est calculé : la référence de l’EFSA pour les femmes adultes est de 2,0 L d’eau par jour, boissons et aliments compris (environ 1,6 L en boissons) ; 2,0 L de boissons laisse donc une marge pour les jours d’entraînement. La créatine se dissout à environ 14 g par litre, donc 5 g demandent environ 0,36 L d’eau ; cette quantité est ajoutée. Il n’existe pas de chiffre officiel d’eau en plus par gramme de créatine : augmente la base si tu transpires beaucoup ou s’il fait chaud. Sources :',
  },
} satisfies Record<string, Record<Lang, string>>

const SOURCES = [
  { label: 'EFSA water reference values', url: 'https://knowledge4policy.ec.europa.eu/health-promotion-knowledge-gateway/defining-water-recommendations-3_en' },
  { label: 'Jäger et al. 2011 (creatine solubility)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3080578/' },
]

/** Number field in litres or grams that she can clear and retype. Valid values save while she types; out-of-range ones are clamped when she leaves it. */
function DecimalField({ label, value, onSet, min, max }: { label: string; value: number; onSet: (n: number) => void; min: number; max: number }) {
  const [text, setText] = useState<string | null>(null)
  const settle = () => {
    const n = parseFloat((text ?? '').replace(',', '.'))
    if (!Number.isNaN(n)) onSet(Math.max(min, Math.min(max, n)))
    setText(null)
  }
  return (
    <label className="field" style={{ flex: 1, minWidth: 0 }}>
      <span className="small muted">{label}</span>
      <input
        className="input"
        style={{ height: 44, padding: '0 8px', textAlign: 'center' }}
        inputMode="decimal"
        enterKeyHint="done"
        value={text ?? String(value)}
        onFocus={(e) => { const el = e.target; setText(String(value)); requestAnimationFrame(() => el.select()) }}
        onChange={(e) => {
          setText(e.target.value)
          const n = parseFloat(e.target.value.replace(',', '.'))
          if (!Number.isNaN(n) && n >= min && n <= max && n !== value) onSet(n)
        }}
        onBlur={settle}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
      />
    </label>
  )
}

export default function WaterScreen() {
  const { uid, profile } = useApp()
  const { lang } = useT()
  const navigate = useNavigate()
  const today = dayKey()
  const week = lastDays(7)
  const day = useWaterDay(uid, today)
  const days = useWaterDays(uid, week[0])
  const [other, setOther] = useState('')

  if (!day || !days) return <Loading />

  const tr = (k: keyof typeof S, v: Record<string, string | number> = {}) =>
    Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, String(b)), S[k][lang])
  const L = (ml: number) => formatL(ml, lang)
  const s = waterSettings(profile.water)
  const goal = goalMl(s)
  const drunk = totalMl(day.entries)
  const left = Math.max(0, goal - drunk)
  const save = (patch: Partial<WaterSettings>) => updateProfile(uid, { water: { ...s, ...patch } })
  const add = (ml: number) => { if (ml > 0) addWater(uid, today, Math.round(ml), goal) }
  const addOther = () => {
    const n = parseFloat(other.replace(',', '.'))
    if (n > 0 && n <= 5) { add(n * 1000); setOther('') }
  }
  const time = (ms: number) => new Date(ms).toLocaleTimeString(lang === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' })
  const weekday = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { weekday: 'narrow' })
  const byDay = new Map(days.map((d) => [d.day, d]))
  const weekMax = Math.max(goal, ...days.map((d) => Math.max(totalMl(d.entries), d.goalMl ?? 0)))

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <h1 className="display h-lg">{tr('title')}</h1>

      <section className="card row" style={{ gap: 18, alignItems: 'center' }}>
        <Jug level={goal ? drunk / goal : 0} size={150} label={`${L(drunk)} / ${L(goal)}`} />
        <div className="col grow" style={{ gap: 4, minWidth: 0 }}>
          <span className="display" style={{ fontSize: 44, color: WATER, lineHeight: 1 }}>{L(drunk)}</span>
          <span className="muted">{tr('of', { g: L(goal) })}</span>
          <span className="small" style={{ marginTop: 6, fontWeight: 600, color: left === 0 ? 'var(--accent)' : 'var(--text-2)' }}>
            {left === 0 ? tr('done') : tr('left', { n: L(left), b: Math.max(1, Math.round((left / s.servingMl) * 10) / 10).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US'), s: L(s.servingMl) })}
          </span>
        </div>
      </section>

      <button type="button" className="btn primary" onClick={() => add(s.servingMl)} style={{ background: WATER, color: '#06233A' }}>
        <IconPlus size={20} />{tr('add', { s: L(s.servingMl) })}
      </button>
      <div className="row wrap" style={{ gap: 8 }}>
        {QUICK.filter((ml) => ml !== s.servingMl).map((ml) => (
          <button key={ml} type="button" className="chip-btn sub" onClick={() => add(ml)}>+{L(ml)}</button>
        ))}
      </div>
      <div className="row" style={{ gap: 8 }}>
        <input className="input grow" inputMode="decimal" enterKeyHint="done" placeholder={tr('other')} aria-label={tr('other')} value={other}
          onChange={(e) => setOther(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addOther() }} />
        <button type="button" className="btn" onClick={addOther} aria-label={tr('add', { s: other || '?' })}><IconPlus size={18} /></button>
      </div>

      <section className="card col" style={{ gap: 8 }}>
        <p className="label accent">{tr('creatine')}</p>
        {s.creatineG > 0 ? (
          <button
            type="button"
            className="btn"
            aria-pressed={day.creatine === true}
            onClick={() => setCreatineTaken(uid, today, !day.creatine, goal)}
            style={day.creatine ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : undefined}
          >
            {day.creatine ? <IconCheck size={18} /> : <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: 5, border: '2px solid var(--line-strong)' }} />}
            {tr('creatineToday', { g: s.creatineG.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US') })}
          </button>
        ) : (
          <p className="small muted">{tr('creatineOff')}</p>
        )}
      </section>

      <section className="col" style={{ gap: 6 }}>
        <h2 className="label">{tr('log')}</h2>
        {day.entries.length === 0 && <p className="small muted">{tr('nothing')}</p>}
        <ul className="list">
          {[...day.entries].sort((a, b) => b.at - a.at).map((e) => (
            <li key={`${e.at}-${e.ml}`} className="row between" style={{ padding: '6px 0' }}>
              <span><span className="muted small" style={{ fontVariantNumeric: 'tabular-nums' }}>{time(e.at)}</span> · <strong>{L(e.ml)}</strong></span>
              <button type="button" className="btn icon ghost" style={{ border: 0, color: 'var(--text-2)' }} aria-label={`${L(e.ml)} ${time(e.at)} ×`} onClick={() => removeWater(uid, today, e)}><IconX size={18} /></button>
            </li>
          ))}
        </ul>
      </section>

      <section className="col" style={{ gap: 8 }}>
        <h2 className="label">{tr('week')}</h2>
        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8, alignItems: 'end', height: 130, padding: '12px 14px' }}>
          {week.map((k) => {
            const d = byDay.get(k)
            const ml = totalMl(d?.entries ?? [])
            const g = d?.goalMl ?? goal
            const reached = ml >= g && ml > 0
            return (
              <div key={k} className="col" style={{ gap: 4, alignItems: 'center', height: '100%', justifyContent: 'flex-end' }} title={`${k}: ${L(ml)}`}>
                <div style={{ position: 'relative', width: '100%', flex: 1, display: 'flex', alignItems: 'flex-end' }}>
                  <span style={{ position: 'absolute', left: 0, right: 0, bottom: `${(g / weekMax) * 100}%`, borderTop: '1px dashed var(--line-strong)' }} />
                  <span style={{ width: '100%', height: `${(ml / weekMax) * 100}%`, minHeight: ml ? 3 : 0, borderRadius: 4, background: reached ? WATER : 'rgba(79,179,255,0.45)' }} />
                </div>
                <span className="small muted" style={{ fontWeight: k === today ? 800 : 500, color: k === today ? 'var(--text)' : undefined }}>{weekday(k)}</span>
                <span aria-hidden="true" style={{ fontSize: 10, lineHeight: 1, color: 'var(--accent)', minHeight: 10 }}>{d?.creatine ? '●' : ''}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="col" style={{ gap: 8 }}>
        <h2 className="label">{tr('settings')}</h2>
        <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
          <DecimalField label={tr('base')} value={s.baseMl / 1000} min={0.5} max={6} onSet={(n) => save({ baseMl: Math.round(n * 1000) })} />
          <DecimalField label={tr('dose')} value={s.creatineG} min={0} max={30} onSet={(n) => save({ creatineG: Math.round(n * 10) / 10 })} />
          <DecimalField label={tr('serving')} value={s.servingMl / 1000} min={0.1} max={3} onSet={(n) => save({ servingMl: Math.round(n * 1000) })} />
        </div>
        <p className="small" style={{ fontWeight: 600 }}>
          {s.creatineG > 0
            ? tr('breakdown', { b: L(s.baseMl), c: L(creatineWaterMl(s.creatineG)), g: s.creatineG.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US'), t: L(goal) })
            : tr('breakdownNoCr', { b: L(goal) })}
        </p>
        <p className="small muted" style={{ lineHeight: 1.5 }}>
          {tr('how')}{' '}
          {SOURCES.map((src, i) => (
            <span key={src.url}>{i > 0 && ' · '}<a href={src.url} target="_blank" rel="noreferrer" style={{ color: 'inherit' }}>{src.label}</a></span>
          ))}
        </p>
      </section>
    </main>
  )
}
