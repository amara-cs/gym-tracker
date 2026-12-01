import { Link, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { equipmentName, getExercise, loadFrInstructions } from '../data/library'
import { useEffect, useState } from 'react'
import GorillaBody, { helpColor } from '../components/GorillaBody'
import VideoBlock from '../components/VideoBlock'
import AddToRoutine from '../components/AddToRoutine'
import { ExercisePhoto, MachinePhotoButton } from '../components/ExercisePhoto'
import { IconChevronLeft } from '../components/Icons'
import { capitalize, MUSCLE_NAMES, splitByLevel } from '../lib/muscles'

const ACCENT = '#C6F24E'

export default function ExerciseScreen() {
  const { id = '' } = useParams()
  const { uid, profile } = useApp()
  const { t, lang } = useT()
  const navigate = useNavigate()
  const ex = getExercise(id)
  const [frSteps, setFrSteps] = useState<string[] | null>(null)
  useEffect(() => {
    if (lang !== 'fr') return
    let alive = true
    loadFrInstructions().then((m) => { if (alive) setFrSteps(m[id] ?? null) })
    return () => { alive = false }
  }, [lang, id])

  if (!ex) {
    return (
      <main className="screen">
        <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
        <p className="muted">?</p>
      </main>
    )
  }
  const { main, helping } = splitByLevel(ex.muscles)

  return (
    <main className="screen">
      <button type="button" className="btn icon round" aria-label="Back" onClick={() => navigate(-1)}><IconChevronLeft /></button>
      <h1 className="display h-lg">{ex.name[lang]}</h1>
      {lang === 'fr' && ex.name.fr !== ex.name.en && <p className="small muted">{ex.name.en}</p>}

      <ExercisePhoto exercise={ex} size="100%" animate style={{ height: 'auto', aspectRatio: '4 / 3' }} />
      <MachinePhotoButton exercise={ex} />
      <AddToRoutine exercise={ex} />
      <Link to={`/stats/${ex.id}`} className="btn">{t('progress')}</Link>

      <div className="card stage" style={{ paddingTop: 34 }}>
        <GorillaBody muscles={ex.muscles} size={250} lang={lang} accent={ACCENT} />
        <div className="row small" style={{ position: 'absolute', left: 16, top: 12, gap: 14, color: 'var(--text-2)', fontWeight: 600 }}>
          <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: ACCENT }} />{t('mainLegend')}</span>
          <span className="row" style={{ gap: 6 }}><span className="dot" style={{ background: helpColor(ACCENT) }} />{t('helpingLegend')}</span>
        </div>
      </div>
      <p><strong>{main.map((k) => capitalize(MUSCLE_NAMES[lang][k])).join(', ')}</strong>
        {helping.length > 0 && <span className="muted"> · {helping.map((k) => MUSCLE_NAMES[lang][k]).join(', ')}</span>}
      </p>

      <section className="col">
        <h2 className="label">{t('formVideo')}</h2>
        <VideoBlock uid={uid} profile={profile} exercise={ex} />
      </section>

      {ex.cues && (
        <section className="col">
          <h2 className="label">{t('cues')}</h2>
          <ul className="col" style={{ margin: 0, paddingLeft: 18 }}>
            {ex.cues[lang].map((c) => <li key={c}>{c}</li>)}
          </ul>
        </section>
      )}

      {ex.instructions.length > 0 && (
        <section className="col">
          <h2 className="label">{t('instructions')}{lang === 'fr' && !frSteps ? ' (EN)' : ''}</h2>
          <ol className="col small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.5 }}>
            {(lang === 'fr' && frSteps ? frSteps : ex.instructions).filter((s) => s.trim()).map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </section>
      )}
      <p className="small muted">{t('equipment')}: {equipmentName(ex.equipment, lang)}</p>
    </main>
  )
}
