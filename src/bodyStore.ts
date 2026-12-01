import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'

/** One body check-in. Weight in kg, measurements in cm, photo is a compressed JPEG data URL. */
export interface BodyEntry {
  id: string
  at: number
  weight?: number
  waist?: number
  hips?: number
  chest?: number
  arm?: number
  thigh?: number
  photo?: string
  note?: string
}

const bodyCol = (uid: string) => collection(db, 'users', uid, 'body')

/** Fire-and-forget write: it lands in the local cache immediately and syncs later. */
function write(p: Promise<unknown>) {
  p.catch((err) => console.error('Write failed', err))
}

/** Firestore rejects `undefined` field values, so drop them before writing. */
function clean<T extends object>(o: T): Partial<T> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '')) as Partial<T>
}

/** All body entries, newest first. */
export function useBodyEntries(uid: string): BodyEntry[] | undefined {
  const [e, setE] = useState<BodyEntry[] | undefined>(undefined)
  useEffect(
    () => onSnapshot(
      query(bodyCol(uid), orderBy('at', 'desc')),
      (s) => setE(s.docs.map((d) => ({ ...(d.data() as Omit<BodyEntry, 'id'>), id: d.id }))),
      (err) => { console.error('Body entries failed', err); setE([]) },
    ),
    [uid],
  )
  return e
}

/** Saves a new entry and returns its id (generated locally, so it works offline). */
export function addBodyEntry(uid: string, entry: Omit<BodyEntry, 'id'>): string {
  const ref = doc(bodyCol(uid))
  write(setDoc(ref, clean(entry)))
  return ref.id
}

export function deleteBodyEntry(uid: string, id: string) {
  write(deleteDoc(doc(bodyCol(uid), id)))
}
