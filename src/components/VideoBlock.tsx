import { useState } from 'react'
import { useT } from '../i18n'
import { parseYouTubeId, type Exercise } from '../data/library'
import { setVideo, type Profile } from '../store'
import { IconSearch } from './Icons'

/** Plays the exercise's form video inside the app, or helps her pick one. */
export default function VideoBlock({ uid, profile, exercise }: { uid: string; profile: Profile; exercise: Exercise }) {
  const { t, lang } = useT()
  const saved = profile.videos?.[exercise.id] ?? exercise.video
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)

  const search = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name.en} form${lang === 'fr' ? ' technique' : ''}`)}`

  const save = () => {
    const id = parseYouTubeId(input)
    if (!id) { setError(true); return }
    setError(false)
    setInput('')
    setVideo(uid, profile, exercise.id, id)
  }

  if (saved) {
    return (
      <div className="col">
        <iframe
          className="video-frame"
          src={`https://www.youtube-nocookie.com/embed/${saved}?playsinline=1&rel=0&modestbranding=1`}
          title={t('formVideo')}
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        {profile.videos?.[exercise.id] && (
          <button type="button" className="link-btn small" onClick={() => setVideo(uid, profile, exercise.id, null)}>{t('removeVideo')}</button>
        )}
      </div>
    )
  }

  return (
    <div className="col">
      <p className="muted small">{t('noVideoYet')}</p>
      <a className="btn" href={search} target="_blank" rel="noreferrer"><IconSearch size={18} />{t('findOnYoutube')}</a>
      <div className="field">
        <label htmlFor={`v-${exercise.id}`}>{t('pasteVideo')}</label>
        <input id={`v-${exercise.id}`} className="input" inputMode="url" placeholder="https://youtu.be/…" value={input} onChange={(e) => setInput(e.target.value)} />
      </div>
      {error && <p className="error">{t('videoInvalid')}</p>}
      <button type="button" className="btn" disabled={!input.trim()} onClick={save}>{t('saveVideo')}</button>
    </div>
  )
}
