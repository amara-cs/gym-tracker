import { useEffect, useState } from 'react'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { equipmentName, loadFrInstructions, type Exercise } from '../data/library'
import VideoBlock from './VideoBlock'

/** Step-by-step instructions in the app language (French ones load on demand). */
function useSteps(ex: Exercise): { steps: string[]; english: boolean } {
  const { lang } = useT()
  const [fr, setFr] = useState<{ id: string; steps: string[] | null } | null>(null)
  useEffect(() => {
    if (lang !== 'fr') return
    let alive = true
    loadFrInstructions().then((m) => { if (alive) setFr({ id: ex.id, steps: m[ex.id] ?? null }) })
    return () => { alive = false }
  }, [lang, ex.id])
  const frSteps = fr?.id === ex.id ? fr.steps : null
  const steps = (lang === 'fr' && frSteps ? frSteps : ex.instructions).filter((s) => s.trim())
  return { steps, english: lang === 'fr' && !frSteps }
}

/** Form video, key cues and step-by-step instructions. Used on the exercise page and during workouts. */
export default function ExerciseHowTo({ exercise: ex, videoFirst = true }: { exercise: Exercise; videoFirst?: boolean }) {
  const { uid, profile } = useApp()
  const { t, lang } = useT()
  const { steps, english } = useSteps(ex)

  const video = (
    <section className="col">
      <h2 className="label">{t('formVideo')}</h2>
      <VideoBlock uid={uid} profile={profile} exercise={ex} />
    </section>
  )
  return (
    <>
      {videoFirst && video}
      {ex.cues && (
        <section className="col">
          <h2 className="label">{t('cues')}</h2>
          <ul className="col" style={{ margin: 0, paddingLeft: 18 }}>
            {ex.cues[lang].map((c) => <li key={c}>{c}</li>)}
          </ul>
        </section>
      )}
      {steps.length > 0 && (
        <section className="col">
          <h2 className="label">{t('steps')}{english ? ' (EN)' : ''}</h2>
          <ol className="col small" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.5 }}>
            {steps.map((s, i) => <li key={i}>{s}</li>)}
          </ol>
        </section>
      )}
      {!videoFirst && video}
      <p className="small muted">{t('equipment')}: {equipmentName(ex.equipment, lang)}</p>
    </>
  )
}
