import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../AppContext'
import { useT } from '../i18n'
import type { Exercise } from '../data/library'
import { ExercisePhoto } from '../components/ExercisePhoto'
import { ExerciseFilters, exerciseSubtitle, ShowMoreButton, useExerciseFilter } from '../components/ExerciseFilters'
import { TabBar } from '../components/ui'
import { IconChevronRight } from '../components/Icons'
import { tryNew, usedExerciseIds } from '../lib/suggest'
import { useLastSets } from '../store'

export default function LibraryScreen() {
  const { uid, library, routines } = useApp()
  const { t, lang } = useT()
  const last = useLastSets(uid)
  const f = useExerciseFilter(library)
  const suggestions = useMemo(
    () => (last ? tryNew(library, usedExerciseIds(routines, last)) : []),
    [library, routines, last],
  )

  return (
    <>
      <main className="screen with-tabs">
        <h1 className="display h-lg">{t('library')}</h1>
        <ExerciseFilters f={f} searchId="q" />

        {!f.filtering && suggestions.length > 0 && (
          <section className="col" style={{ gap: 8 }}>
            <h2 className="label accent">{t('tryNew')}</h2>
            <p className="small muted">{t('tryNewHint')}</p>
            <div className="hscroll">
              {suggestions.map((e) => (
                <Link key={e.id} to={`/exercise/${e.id}`} className="card" style={{ width: 150, flexShrink: 0, padding: 8, textDecoration: 'none', color: 'inherit' }}>
                  <ExercisePhoto exercise={e} size="100%" style={{ height: 120 }} />
                  <p className="small" style={{ fontWeight: 700, marginTop: 8, lineHeight: 1.3 }}>{e.name[lang]}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <p className="small muted">{t('results', { n: f.results.length })}</p>
        <ul className="list">
          {f.shown.map((e) => <LibraryRow key={e.id} e={e} lang={lang} />)}
        </ul>
        <ShowMoreButton f={f} />
      </main>
      <TabBar />
    </>
  )
}

function LibraryRow({ e, lang }: { e: Exercise; lang: 'en' | 'fr' }) {
  return (
    <li>
      <Link to={`/exercise/${e.id}`} className="list-item">
        <ExercisePhoto exercise={e} size={56} />
        <span className="grow">
          <span style={{ display: 'block', fontWeight: 600 }}>{e.name[lang]}</span>
          <span className="small muted">{exerciseSubtitle(e, lang)}</span>
        </span>
        <IconChevronRight size={18} style={{ color: 'var(--text-2)', flexShrink: 0 }} />
      </Link>
    </li>
  )
}
