import { onAuthStateChanged, type User } from 'firebase/auth'
import type { WaterSettings } from './lib/water'
import {
  collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, orderBy, query, setDoc, updateDoc, where, limit, writeBatch,
} from 'firebase/firestore'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { auth, db } from './firebase'
import type { Lang } from './i18n'
import type { Program, RoutineExercise } from './data/programs'
import type { SetEntry } from './lib/progression'
import { combine, nextAfter, type Block } from './lib/session'

export interface Profile {
  lang: Lang
  programId: string | null
  rotation: string[]
  nextIndex: number
  soundOn: boolean
  videos: Record<string, string>
  /** Per-exercise weight step for the +/- buttons (machine stacks differ) */
  steps?: Record<string, number>
  /** Notes unlocked at each gorilla level, keyed by level number */
  messages?: Record<string, string>
  /** Barbell weight for the plate calculator */
  barKg?: number
  /** Show the warm-up sets link during workouts (off unless she turns it on) */
  showWarmup?: boolean
  /** Water goal, creatine dose and bottle size (defaults in lib/water.ts) */
  water?: Partial<WaterSettings>
  /** Foods she doesn't eat, never suggested on the meals page (keys from data/foods.json) */
  hiddenFoods?: string[]
  /** Planned training sessions per week (used for the weekly goal and split analysis) */
  daysPerWeek?: number
  /** False until she has looked through her routines after setup */
  reviewed?: boolean
  createdAt: number
}

export interface Routine {
  id: string
  name: string
  exercises: RoutineExercise[]
  createdAt: number
}

export interface WorkoutExercise extends RoutineExercise {
  done: SetEntry[]
}

export interface Workout {
  id: string
  /** The routine, or the ids of all of them joined with "+" */
  routineId: string
  /** Everything that was combined, in order (missing in workouts from before that existed) */
  routineIds?: string[]
  routineName: string
  startedAt: number
  finishedAt: number | null
  current: number
  exercises: WorkoutExercise[]
}

export interface LastSets {
  exerciseId: string
  at: number
  sets: SetEntry[]
}

const userDoc = (uid: string) => doc(db, 'users', uid)
const routinesCol = (uid: string) => collection(db, 'users', uid, 'routines')
const workoutsCol = (uid: string) => collection(db, 'users', uid, 'workouts')
const lastCol = (uid: string) => collection(db, 'users', uid, 'lastSets')
const photosCol = (uid: string) => collection(db, 'users', uid, 'photos')

export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36))

// ---- Sync status: counts writes the server has not confirmed yet ----
let pending = 0
let online = typeof navigator === 'undefined' ? true : navigator.onLine
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { online = true; emit() })
  window.addEventListener('offline', () => { online = false; emit() })
}
function track<T>(p: Promise<T>): Promise<T> {
  pending++
  emit()
  return p.finally(() => { pending--; emit() })
}
export type SyncState = 'synced' | 'saving' | 'offline'
const getSync = (): SyncState => (!online ? 'offline' : pending > 0 ? 'saving' : 'synced')
export function useSyncState(): SyncState {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb) }, getSync)
}
/** Fire-and-forget write: it lands in the local cache immediately and syncs later. */
function write(p: Promise<unknown>) {
  track(p).catch((err) => console.error('Write failed', err))
}

// ---- Hooks ----
export function useAuthUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  return user
}

export function useProfile(uid: string): Profile | null | undefined {
  const [p, setP] = useState<Profile | null | undefined>(undefined)
  useEffect(() => onSnapshot(userDoc(uid), (s) => setP(s.exists() ? (s.data() as Profile) : null)), [uid])
  return p
}

export function useRoutines(uid: string): Routine[] | undefined {
  const [r, setR] = useState<Routine[] | undefined>(undefined)
  useEffect(() => onSnapshot(routinesCol(uid), (s) => setR(s.docs.map((d) => ({ ...(d.data() as Omit<Routine, 'id'>), id: d.id })))), [uid])
  return r
}

export function useActiveWorkout(uid: string): Workout | null | undefined {
  const [w, setW] = useState<Workout | null | undefined>(undefined)
  useEffect(
    () => onSnapshot(query(workoutsCol(uid), where('finishedAt', '==', null), limit(1)), (s) =>
      setW(s.empty ? null : ({ ...(s.docs[0].data() as Omit<Workout, 'id'>), id: s.docs[0].id }))),
    [uid],
  )
  return w
}

export function useWorkout(uid: string, id: string | undefined): Workout | null | undefined {
  const [w, setW] = useState<Workout | null | undefined>(undefined)
  useEffect(() => {
    if (!id) return
    return onSnapshot(doc(workoutsCol(uid), id), (s) => setW(s.exists() ? ({ ...(s.data() as Omit<Workout, 'id'>), id: s.id }) : null))
  }, [uid, id])
  return w
}

export function useFinishedWorkouts(uid: string, max = 60): Workout[] | undefined {
  const [w, setW] = useState<Workout[] | undefined>(undefined)
  useEffect(
    () => onSnapshot(query(workoutsCol(uid), where('finishedAt', '>', 0), orderBy('finishedAt', 'desc'), limit(max)), (s) =>
      setW(s.docs.map((d) => ({ ...(d.data() as Omit<Workout, 'id'>), id: d.id })))),
    [uid, max],
  )
  return w
}

export function useLastSets(uid: string): Record<string, LastSets> | undefined {
  const [m, setM] = useState<Record<string, LastSets> | undefined>(undefined)
  useEffect(
    () => onSnapshot(lastCol(uid), (s) => {
      const out: Record<string, LastSets> = {}
      s.docs.forEach((d) => { out[d.id] = d.data() as LastSets })
      setM(out)
    }),
    [uid],
  )
  return m
}

/** Her own photos of the gym's machines, keyed by exercise id. */
export function usePhotos(uid: string): Record<string, string> | undefined {
  const [m, setM] = useState<Record<string, string> | undefined>(undefined)
  useEffect(
    () => onSnapshot(photosCol(uid), (s) => {
      const out: Record<string, string> = {}
      s.docs.forEach((d) => { out[d.id] = (d.data() as { data: string }).data })
      setM(out)
    }),
    [uid],
  )
  return m
}

export function setPhoto(uid: string, exerciseId: string, dataUrl: string | null) {
  const ref = doc(photosCol(uid), exerciseId)
  write(dataUrl ? setDoc(ref, { data: dataUrl, at: Date.now() }) : deleteDoc(ref))
}

// ---- Writes ----
function routinesFromProgram(program: Program, lang: Lang): Routine[] {
  return program.routines.map((r, i) => ({ id: newId(), name: r.name[lang], exercises: r.exercises.map((e) => ({ ...e })), createdAt: Date.now() + i }))
}

export async function createProfile(uid: string, lang: Lang, program: Program | null) {
  const routines = program ? routinesFromProgram(program, lang) : []
  const batch = writeBatch(db)
  routines.forEach((r) => batch.set(doc(routinesCol(uid), r.id), { name: r.name, exercises: r.exercises, createdAt: r.createdAt }))
  const profile: Profile = {
    lang,
    programId: program?.id ?? null,
    rotation: routines.map((r) => r.id),
    nextIndex: 0,
    soundOn: true,
    videos: {},
    reviewed: false,
    createdAt: Date.now(),
  }
  batch.set(userDoc(uid), profile)
  write(batch.commit())
}

export function updateProfile(uid: string, patch: Partial<Profile>) {
  write(updateDoc(userDoc(uid), patch))
}

export function saveRoutine(uid: string, routine: Omit<Routine, 'id'> & { id?: string }, profile: Profile): string {
  const id = routine.id ?? newId()
  write(setDoc(doc(routinesCol(uid), id), { name: routine.name, exercises: routine.exercises, createdAt: routine.createdAt }))
  if (!profile.rotation.includes(id)) updateProfile(uid, { rotation: [...profile.rotation, id] })
  return id
}

export function deleteRoutine(uid: string, id: string, profile: Profile) {
  write(deleteDoc(doc(routinesCol(uid), id)))
  const rotation = profile.rotation.filter((r) => r !== id)
  updateProfile(uid, { rotation, nextIndex: rotation.length ? profile.nextIndex % rotation.length : 0 })
}

/** Starts one workout out of one or more routines (and the abs and cardio blocks). */
export function startWorkout(uid: string, blocks: Block[]): string {
  const id = newId()
  const plan = combine(blocks)
  const w: Omit<Workout, 'id'> = {
    ...plan,
    startedAt: Date.now(),
    finishedAt: null,
    current: 0,
    exercises: plan.exercises.map((e) => ({ ...e, done: [] })),
  }
  write(setDoc(doc(workoutsCol(uid), id), w))
  return id
}

export function updateWorkout(uid: string, id: string, patch: Partial<Omit<Workout, 'id'>>) {
  write(updateDoc(doc(workoutsCol(uid), id), patch))
}

export function finishWorkout(uid: string, w: Workout, profile: Profile) {
  const now = Date.now()
  const batch = writeBatch(db)
  batch.update(doc(workoutsCol(uid), w.id), { finishedAt: now })
  for (const e of w.exercises) {
    if (e.done.length) batch.set(doc(lastCol(uid), e.exerciseId), { exerciseId: e.exerciseId, at: now, sets: e.done } satisfies LastSets)
  }
  const nextIndex = nextAfter(profile.rotation, profile.nextIndex, w.routineIds ?? [w.routineId])
  if (nextIndex !== undefined) batch.update(userDoc(uid), { nextIndex })
  write(batch.commit())
}

export function discardWorkout(uid: string, id: string) {
  write(deleteDoc(doc(workoutsCol(uid), id)))
}

export function setVideo(uid: string, profile: Profile, exerciseId: string, videoId: string | null) {
  const videos = { ...(profile.videos ?? {}) }
  if (videoId) videos[exerciseId] = videoId
  else delete videos[exerciseId]
  updateProfile(uid, { videos })
}

export async function exportBackup(uid: string) {
  const [profileSnap, routines, workouts, last, body, water, meals] = await Promise.all([
    getDoc(userDoc(uid)),
    getDocs(routinesCol(uid)),
    getDocs(workoutsCol(uid)),
    getDocs(lastCol(uid)),
    getDocs(collection(db, 'users', uid, 'body')),
    getDocs(collection(db, 'users', uid, 'water')),
    getDocs(collection(db, 'users', uid, 'meals')),
  ])
  const data = {
    exportedAt: new Date().toISOString(),
    profile: profileSnap.exists() ? profileSnap.data() : null,
    routines: routines.docs.map((d) => ({ id: d.id, ...d.data() })),
    workouts: workouts.docs.map((d) => ({ id: d.id, ...d.data() })),
    lastSets: last.docs.map((d) => ({ id: d.id, ...d.data() })),
    body: body.docs.map((d) => ({ id: d.id, ...d.data() })),
    water: water.docs.map((d) => ({ id: d.id, ...d.data() })),
    meals: meals.docs.map((d) => ({ id: d.id, ...d.data() })),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const name = `gorilla-gains-backup-${new Date().toISOString().slice(0, 10)}.json`
  const file = new File([blob], name, { type: 'application/json' })
  // On iPhone the share sheet lets her save the file to iCloud Drive
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean }
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      return
    } catch {
      // fall back to a download link
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
