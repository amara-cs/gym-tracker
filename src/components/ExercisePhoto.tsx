import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { imageUrl, type Exercise } from '../data/library'
import { compressPhoto } from '../lib/image'
import { setPhoto } from '../store'
import { IconDumbbell } from './Icons'

/**
 * Her own photo of the machine if she took one, otherwise the dataset photos
 * (start and end position, alternating so the movement is visible).
 */
export function ExercisePhoto({ exercise, size, animate = false, style }: { exercise: Exercise | undefined; size: number | string; animate?: boolean; style?: CSSProperties }) {
  const { photos } = useApp()
  const own = exercise ? photos[exercise.id] : undefined
  const frames = own ? [own] : (exercise?.images ?? []).map(imageUrl)
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!animate || frames.length < 2) return
    const id = setInterval(() => setI((n) => (n + 1) % frames.length), 1100)
    return () => clearInterval(id)
  }, [animate, frames.length])
  const box: CSSProperties = { width: size, height: size, borderRadius: 12, objectFit: 'cover', background: 'var(--surface-2)', flexShrink: 0, display: 'block', ...style }
  if (!frames.length) {
    return <span style={{ ...box, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)' }} aria-hidden="true"><IconDumbbell /></span>
  }
  return <img src={frames[i % frames.length]} alt="" loading="lazy" style={box} />
}

/** Lets her photograph the real machine at her gym; the photo then replaces the stock one everywhere. */
export function MachinePhotoButton({ exercise }: { exercise: Exercise }) {
  const { uid, photos } = useApp()
  const { t } = useT()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const has = Boolean(photos[exercise.id])

  const onFile = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      setPhoto(uid, exercise.id, await compressPhoto(file))
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div className="col" style={{ gap: 6 }}>
      <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <button type="button" className="btn" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? t('loading') : has ? t('replacePhoto') : t('takePhoto')}
      </button>
      {!has && <p className="small muted">{t('photoHint')}</p>}
      {has && <button type="button" className="link-btn small" onClick={() => setPhoto(uid, exercise.id, null)}>{t('removePhoto')}</button>}
    </div>
  )
}
