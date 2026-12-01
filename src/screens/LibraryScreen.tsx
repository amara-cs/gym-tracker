import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import { equipmentName, imageUrl, searchExercises } from '../data/library'
import { TabBar } from '../components/ui'
import { IconChevronRight } from '../components/Icons'
import { capitalize, MUSCLE_KEYS, MUSCLE_NAMES, type MuscleKey } from '../lib/muscles'

export default function LibraryScreen() {
  const { library } = useApp()
  const { t, lang } = useT()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<MuscleKey | 'all'>('all')
  const results = useMemo(() => searchExercises(library, q, muscle), [library, q, muscle])
  const shown = results.slice(0, 80)

  return (
    <>
      <main className="screen with-tabs">
        <h1 className="display h-lg">{t('library')}</h1>
        <div className="field">
          <label htmlFor="q" className="sr-only">{t('search')}</label>
          <input id="q" className="input" type="search" placeholder={t('search')} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="muscle" className="sr-only">Muscle</label>
          <select id="muscle" className="input select" value={muscle} onChange={(e) => setMuscle(e.target.value as MuscleKey | 'all')}>
            <option value="all">{t('all')}</option>
            {MUSCLE_KEYS.map((k) => <option key={k} value={k}>{capitalize(MUSCLE_NAMES[lang][k])}</option>)}
          </select>
        </div>
        <p className="small muted">{t('results', { n: results.length })}</p>
        <ul className="list">
          {shown.map((e) => (
            <li key={e.id}>
              <Link to={`/exercise/${e.id}`} className="list-item">
                {e.images[0] ? <img className="thumb" src={imageUrl(e.images[0])} alt="" loading="lazy" /> : <span className="thumb" />}
                <span className="grow">
                  <span style={{ display: 'block', fontWeight: 600 }}>{e.name[lang]}</span>
                  <span className="small muted">{equipmentName(e.equipment, lang)}</span>
                </span>
                <IconChevronRight size={18} style={{ color: 'var(--text-2)' }} />
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <TabBar />
    </>
  )
}
