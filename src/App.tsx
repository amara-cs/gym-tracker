import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { signInAnonymously, type User } from 'firebase/auth'
import { auth } from './firebase'
import { AppContext } from './AppContext'
import { detectLang, LangContext } from './i18n'
import { loadLibrary, type Exercise } from './data/library'
import { useAuthUser, usePhotos, useProfile, useRoutines } from './store'
import { Loading } from './components/ui'
import InstallHint from './components/InstallHint'
import AuthScreen from './screens/AuthScreen'
import SetupScreen from './screens/SetupScreen'
import TodayScreen from './screens/TodayScreen'
import WorkoutScreen from './screens/WorkoutScreen'
import DoneScreen from './screens/DoneScreen'
import LibraryScreen from './screens/LibraryScreen'
import ExerciseScreen from './screens/ExerciseScreen'
import RoutinesScreen from './screens/RoutinesScreen'
import RoutineEditScreen from './screens/RoutineEditScreen'
import ProgressScreen from './screens/ProgressScreen'
import SettingsScreen from './screens/SettingsScreen'
import ReviewScreen from './screens/ReviewScreen'
import AnalyzeScreen from './screens/AnalyzeScreen'
import ExerciseStatsScreen from './screens/ExerciseStatsScreen'
import BodyScreen from './screens/BodyScreen'
import WaterScreen from './screens/WaterScreen'
import MealsScreen from './screens/MealsScreen'

/**
 * Testing mode: no login screen. The app signs in anonymously, so data still saves and syncs.
 * Set to true to bring back the email and password screen.
 */
export const REQUIRE_LOGIN = true

export default function App() {
  const user = useAuthUser()
  const [anonFailed, setAnonFailed] = useState(false)
  useEffect(() => {
    if (!REQUIRE_LOGIN && user === null) {
      signInAnonymously(auth).catch((err) => {
        console.error('Anonymous sign-in failed', err)
        setAnonFailed(true)
      })
    }
  }, [user])
  if (user === undefined || (user === null && !REQUIRE_LOGIN && !anonFailed)) return <Loading />
  if (user === null) {
    return (
      <LangContext.Provider value={detectLang()}>
        <div className="app">
          <InstallHint />
          <AuthScreen />
        </div>
      </LangContext.Provider>
    )
  }
  return <SignedIn user={user} />
}

function SignedIn({ user }: { user: User }) {
  const profile = useProfile(user.uid)
  const routines = useRoutines(user.uid)
  const photos = usePhotos(user.uid)
  const [library, setLibrary] = useState<Exercise[] | null>(null)
  useEffect(() => { loadLibrary().then(setLibrary) }, [])

  if (profile === undefined || routines === undefined || photos === undefined || !library) return <Loading />
  if (profile === null) {
    return <div className="app"><SetupScreen uid={user.uid} initialLang={detectLang()} /></div>
  }

  return (
    <LangContext.Provider value={profile.lang ?? 'en'}>
      <AppContext.Provider value={{ uid: user.uid, email: user.email ?? '', profile, routines, library, photos }}>
        <BrowserRouter>
          <div className="app">
            <InstallHint />
            <Routes>
              <Route path="/" element={<TodayScreen />} />
              <Route path="/workout" element={<WorkoutScreen />} />
              <Route path="/done/:id" element={<DoneScreen />} />
              <Route path="/library" element={<LibraryScreen />} />
              <Route path="/exercise/:id" element={<ExerciseScreen />} />
              <Route path="/routines" element={<RoutinesScreen />} />
              <Route path="/routines/:id" element={<RoutineEditRoute />} />
              <Route path="/progress" element={<ProgressScreen />} />
              <Route path="/settings" element={<SettingsScreen />} />
              <Route path="/review" element={<ReviewScreen />} />
              <Route path="/analyze" element={<AnalyzeScreen />} />
              <Route path="/stats/:id" element={<ExerciseStatsScreen />} />
              <Route path="/body" element={<BodyScreen />} />
              <Route path="/water" element={<WaterScreen />} />
              <Route path="/meals" element={<MealsScreen />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AppContext.Provider>
    </LangContext.Provider>
  )
}

/** A fresh editor per routine, so going from one routine straight to another never carries the old one's edits over. */
function RoutineEditRoute() {
  const { id } = useParams()
  return <RoutineEditScreen key={id} />
}
