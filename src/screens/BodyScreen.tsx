import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT, type Lang } from '../i18n'
import { Loading, Sheet } from '../components/ui'
import { IconChevronLeft, IconTrash, IconX } from '../components/Icons'
import LineChart from '../components/LineChart'
import { compressPhoto } from '../lib/image'
import { addBodyEntry, deleteBodyEntry, useBodyEntries, type BodyEntry } from '../bodyStore'

const S = {
  back: { en: 'Back', fr: 'Retour' },
  title: { en: 'Body', fr: 'Corps' },
  logToday: { en: 'Log today', fr: 'Saisie du jour' },
  weight: { en: 'Weight', fr: 'Poids' },
  waist: { en: 'Waist', fr: 'Taille' },
  hips: { en: 'Hips', fr: 'Hanches' },
  chest: { en: 'Chest', fr: 'Poitrine' },
  arm: { en: 'Arm', fr: 'Bras' },
  thigh: { en: 'Thigh', fr: 'Cuisse' },
  note: { en: 'Note (optional)', fr: 'Note (facultatif)' },
  allOptional: { en: 'Fill in only what you measured.', fr: 'Remplis seulement ce que tu as mesuré.' },
  addPhoto: { en: 'Add progress photo', fr: 'Ajouter une photo' },
  replacePhoto: { en: 'Replace photo', fr: 'Remplacer la photo' },
  removePhoto: { en: 'Remove photo', fr: 'Retirer la photo' },
  photoFailed: { en: 'Could not read this photo. Try another one.', fr: 'Impossible de lire cette photo. Essaie une autre.' },
  preparing: { en: 'Preparing photo...', fr: 'Préparation de la photo...' },
  save: { en: 'Save', fr: 'Enregistrer' },
  saved: { en: 'Saved', fr: 'Enregistré' },
  invalid: { en: 'Check the highlighted numbers.', fr: 'Vérifie les nombres en rouge.' },
  weightTrend: { en: 'Weight, last 90 days', fr: 'Poids, 90 derniers jours' },
  noWeight: { en: 'No weight logged yet.', fr: 'Aucun poids enregistré.' },
  needTwo: { en: 'Log your weight on another day to see the trend.', fr: 'Note ton poids un autre jour pour voir la courbe.' },
  since: { en: 'since', fr: 'depuis le' },
  chartLabel: { en: 'Weight over the last 90 days, from {a} to {b}', fr: 'Poids sur les 90 derniers jours, de {a} à {b}' },
  history: { en: 'Recent entries', fr: 'Dernières saisies' },
  noEntries: { en: 'Nothing logged yet.', fr: 'Rien d’enregistré pour l’instant.' },
  photoOnly: { en: 'Photo', fr: 'Photo' },
  showAll: { en: 'Show all ({n})', fr: 'Tout afficher ({n})' },
  deleteEntry: { en: 'Delete entry from {d}', fr: 'Supprimer la saisie du {d}' },
  deleteConfirm: { en: 'Delete this entry?', fr: 'Supprimer cette saisie ?' },
  photos: { en: 'Progress photos', fr: 'Photos de progression' },
  photoOf: { en: 'Photo from {d}', fr: 'Photo du {d}' },
} satisfies Record<string, Record<Lang, string>>

type Key = keyof typeof S
type Measure = 'weight' | 'waist' | 'hips' | 'chest' | 'arm' | 'thigh'
const FIELDS: { key: Measure; unit: 'kg' | 'cm' }[] = [
  { key: 'weight', unit: 'kg' },
  { key: 'waist', unit: 'cm' },
  { key: 'hips', unit: 'cm' },
  { key: 'chest', unit: 'cm' },
  { key: 'arm', unit: 'cm' },
  { key: 'thigh', unit: 'cm' },
]
const EMPTY_FORM: Record<Measure, string> = { weight: '', waist: '', hips: '', chest: '', arm: '', thigh: '' }
const DAY = 24 * 60 * 60 * 1000
const RECENT = 10

/** Accepts "72,5" or "72.5". Returns undefined when empty, NaN when not a sensible positive number. */
function parseNum(s: string): number | undefined {
  const v = s.trim().replace(',', '.')
  if (!v) return undefined
  const n = Number(v)
  if (!Number.isFinite(n) || n <= 0 || n >= 1000) return NaN
  return Math.round(n * 100) / 100
}

export default function BodyScreen() {
  const { uid } = useApp()
  const { lang } = useT()
  const navigate = useNavigate()
  const entries = useBodyEntries(uid)
  const idBase = useId()
  const fileInput = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState(EMPTY_FORM)
  const [note, setNote] = useState('')
  const [photo, setPhoto] = useState<string | null>(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState(false)
  const [savedAt, setSavedAt] = useState<number | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [viewing, setViewing] = useState<BodyEntry | null>(null)

  useEffect(() => {
    if (savedAt === null) return
    const id = setTimeout(() => setSavedAt(null), 2500)
    return () => clearTimeout(id)
  }, [savedAt])

  const locale = lang === 'fr' ? 'fr-FR' : 'en-US'
  const tr = (k: Key, vars?: Record<string, string | number>) => {
    let s: string = S[k][lang]
    if (vars) for (const [name, v] of Object.entries(vars)) s = s.replaceAll(`{${name}}`, String(v))
    return s
  }
  const num = (n: number, digits = 2) => n.toLocaleString(locale, { maximumFractionDigits: digits })
  const thisYear = new Date().getFullYear()
  const fmtDate = (ms: number) => {
    const dt = new Date(ms)
    return dt.toLocaleDateString(locale, { day: 'numeric', month: 'short', ...(dt.getFullYear() !== thisYear ? { year: 'numeric' } : {}) })
  }
  const fmtShort = (ms: number) => new Date(ms).toLocaleDateString(locale, { day: 'numeric', month: 'short' })

  const parsed = useMemo(() => {
    const out: Partial<Record<Measure, number>> = {}
    const bad = new Set<Measure>()
    for (const { key } of FIELDS) {
      const n = parseNum(form[key])
      if (n === undefined) continue
      if (Number.isNaN(n)) bad.add(key)
      else out[key] = n
    }
    return { values: out, bad }
  }, [form])

  const weights = useMemo(() => (entries ?? []).filter((e) => typeof e.weight === 'number'), [entries])
  const chartPoints = useMemo(() => {
    const from = Date.now() - 90 * DAY
    return weights.filter((e) => e.at >= from).map((e) => ({ x: e.at, y: e.weight as number }))
  }, [weights])
  const photos = useMemo(() => (entries ?? []).filter((e) => e.photo), [entries])

  if (!entries) return <Loading />

  const hasValues = Object.keys(parsed.values).length > 0 || note.trim() !== '' || photo !== null
  const canSave = hasValues && parsed.bad.size === 0 && !photoBusy

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setPhotoBusy(true)
    setPhotoError(false)
    try {
      setPhoto(await compressPhoto(file))
    } catch (err) {
      console.error('Photo failed', err)
      setPhotoError(true)
    } finally {
      setPhotoBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  const save = () => {
    if (!canSave) return
    const entry: Omit<BodyEntry, 'id'> = { at: Date.now(), ...parsed.values }
    if (photo) entry.photo = photo
    if (note.trim()) entry.note = note.trim()
    addBodyEntry(uid, entry)
    setForm(EMPTY_FORM)
    setNote('')
    setPhoto(null)
    setPhotoError(false)
    setSavedAt(Date.now())
  }

  const remove = (e: BodyEntry) => {
    if (!window.confirm(tr('deleteConfirm'))) return
    deleteBodyEntry(uid, e.id)
    if (viewing?.id === e.id) setViewing(null)
  }

  const latest = weights[0]
  const first = weights[weights.length - 1]
  const change = latest && first && latest !== first ? Math.round(((latest.weight as number) - (first.weight as number)) * 10) / 10 : null
  const changeText = change === null ? null
    : `${change > 0 ? '+' : change < 0 ? '−' : ''}${num(Math.abs(change), 1)} kg ${tr('since')} ${fmtDate(first.at)}`

  const measures = (e: BodyEntry) => FIELDS
    .filter((f) => f.key !== 'weight' && typeof e[f.key] === 'number')
    .map((f) => `${tr(f.key)} ${num(e[f.key] as number)}`)
  const shown = showAll ? entries : entries.slice(0, RECENT)

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label={tr('back')} onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <h1 className="display h-lg">{tr('title')}</h1>

      <section className="card col" aria-labelledby={`${idBase}-log`}>
        <div className="row between">
          <h2 id={`${idBase}-log`} className="label accent">{tr('logToday')}</h2>
          <span className="small muted">{fmtDate(Date.now())}</span>
        </div>
        <p className="small muted">{tr('allOptional')}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
          {FIELDS.map(({ key, unit }) => {
            const id = `${idBase}-${key}`
            const bad = parsed.bad.has(key)
            return (
              <div className="field" key={key}>
                <label htmlFor={id}>{tr(key)} ({unit})</label>
                <input
                  id={id}
                  className="input"
                  inputMode="decimal"
                  autoComplete="off"
                  enterKeyHint="next"
                  value={form[key]}
                  aria-invalid={bad || undefined}
                  style={bad ? { borderColor: 'var(--danger)' } : undefined}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </div>
            )
          })}
        </div>
        <div className="field">
          <label htmlFor={`${idBase}-note`}>{tr('note')}</label>
          <input id={`${idBase}-note`} className="input" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
        </div>

        <input ref={fileInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
        {photo ? (
          <div className="row">
            <img src={photo} alt="" className="thumb" style={{ width: 72, height: 96 }} />
            <div className="col grow" style={{ gap: 6 }}>
              <button type="button" className="btn" disabled={photoBusy} onClick={() => fileInput.current?.click()}>{tr('replacePhoto')}</button>
              <button type="button" className="btn ghost" onClick={() => setPhoto(null)}><IconX size={18} />{tr('removePhoto')}</button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn" disabled={photoBusy} onClick={() => fileInput.current?.click()}>
            {photoBusy ? tr('preparing') : tr('addPhoto')}
          </button>
        )}
        {photoError && <p className="error" role="alert">{tr('photoFailed')}</p>}
        {parsed.bad.size > 0 && <p className="error" role="alert">{tr('invalid')}</p>}

        <button type="button" className="btn primary small-text" disabled={!canSave} onClick={save}>{tr('save')}</button>
        <p className="small center" role="status" style={{ color: 'var(--accent)', minHeight: 18 }}>{savedAt !== null ? tr('saved') : ''}</p>
      </section>

      <section className="card col" aria-labelledby={`${idBase}-weight`}>
        <h2 id={`${idBase}-weight`} className="label">{tr('weightTrend')}</h2>
        {latest ? (
          <div className="col" style={{ gap: 4 }}>
            <span className="display h-md">{num(latest.weight as number)} kg</span>
            {changeText && <span className="small muted">{changeText}</span>}
          </div>
        ) : (
          <p className="small muted">{tr('noWeight')}</p>
        )}
        {latest && (
          <LineChart
            points={chartPoints}
            unit="kg"
            height={170}
            formatX={fmtShort}
            emptyText={tr('needTwo')}
            ariaLabel={chartPoints.length >= 2
              ? tr('chartLabel', { a: `${num(chartPoints[chartPoints.length - 1].y)} kg`, b: `${num(chartPoints[0].y)} kg` })
              : tr('weightTrend')}
          />
        )}
      </section>

      <section className="col" aria-labelledby={`${idBase}-history`}>
        <h2 id={`${idBase}-history`} className="label">{tr('history')}</h2>
        {entries.length === 0 && <p className="muted">{tr('noEntries')}</p>}
        <ul className="list">
          {shown.map((e) => {
            const m = measures(e)
            const date = fmtDate(e.at)
            return (
              <li key={e.id} className="list-item" style={{ padding: '8px 0' }}>
                <div className="grow">
                  <div className="row" style={{ gap: 8 }}>
                    <span style={{ fontWeight: 600 }}>{date}</span>
                    {typeof e.weight === 'number' && <span>{num(e.weight)} kg</span>}
                  </div>
                  {m.length > 0 && <div className="small muted">{m.join(' · ')} cm</div>}
                  {(e.photo || e.note) && (
                    <div className="small muted">{[e.photo ? tr('photoOnly') : '', e.note ?? ''].filter(Boolean).join(' · ')}</div>
                  )}
                </div>
                <button type="button" className="btn icon ghost" style={{ border: 0, color: 'var(--text-2)' }} aria-label={tr('deleteEntry', { d: date })} onClick={() => remove(e)}>
                  <IconTrash size={18} />
                </button>
              </li>
            )
          })}
        </ul>
        {!showAll && entries.length > RECENT && (
          <button type="button" className="btn" onClick={() => setShowAll(true)}>{tr('showAll', { n: entries.length })}</button>
        )}
      </section>

      {photos.length > 0 && (
        <section className="col" aria-labelledby={`${idBase}-photos`}>
          <h2 id={`${idBase}-photos`} className="label">{tr('photos')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
            {photos.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setViewing(e)}
                aria-label={tr('photoOf', { d: fmtDate(e.at) })}
                style={{ padding: 0, border: 0, background: 'none', display: 'flex', flexDirection: 'column', gap: 4, textAlign: 'left', minHeight: 44 }}
              >
                <img src={e.photo} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', borderRadius: 12, background: 'var(--surface-2)', display: 'block' }} />
                <span className="small muted">{fmtShort(e.at)}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {viewing && viewing.photo && (
        <Sheet title={fmtDate(viewing.at)} onClose={() => setViewing(null)}>
          <img src={viewing.photo} alt={tr('photoOf', { d: fmtDate(viewing.at) })} style={{ width: '100%', borderRadius: 14, display: 'block' }} />
          {(typeof viewing.weight === 'number' || measures(viewing).length > 0) && (
            <p className="small muted">
              {[typeof viewing.weight === 'number' ? `${num(viewing.weight)} kg` : '', measures(viewing).length ? `${measures(viewing).join(' · ')} cm` : '']
                .filter(Boolean).join(' · ')}
            </p>
          )}
          {viewing.note && <p className="small">{viewing.note}</p>}
        </Sheet>
      )}
    </main>
  )
}
