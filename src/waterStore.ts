import { arrayRemove, arrayUnion, collection, doc, onSnapshot, orderBy, query, setDoc, updateDoc, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'

export interface WaterEntry {
  at: number
  ml: number
}

/** One calendar day of drinking, stored at users/{uid}/water/{YYYY-MM-DD}. */
export interface WaterDay {
  day: string
  entries: WaterEntry[]
  creatine?: boolean
  /** The goal that applied that day, so old days keep their own target */
  goalMl?: number
}

const waterCol = (uid: string) => collection(db, 'users', uid, 'water')

/** Fire-and-forget write: it lands in the local cache immediately and syncs later. */
function write(p: Promise<unknown>) {
  p.catch((err) => console.error('Water write failed', err))
}

export function useWaterDay(uid: string, day: string): WaterDay | undefined {
  const [d, setD] = useState<WaterDay | undefined>(undefined)
  useEffect(
    () => onSnapshot(
      doc(waterCol(uid), day),
      (s) => setD(s.exists() ? { ...(s.data() as Partial<WaterDay>), entries: (s.data().entries ?? []) as WaterDay['entries'], day } : { day, entries: [] }),
      (err) => { console.error('Water day failed', err); setD({ day, entries: [] }) },
    ),
    [uid, day],
  )
  return d
}

/** Days from `fromDay` (inclusive) onward, oldest first. Days with nothing logged are missing. */
export function useWaterDays(uid: string, fromDay: string): WaterDay[] | undefined {
  const [d, setD] = useState<WaterDay[] | undefined>(undefined)
  useEffect(
    () => onSnapshot(
      query(waterCol(uid), where('day', '>=', fromDay), orderBy('day')),
      (s) => setD(s.docs.map((x) => ({ ...(x.data() as WaterDay), entries: (x.data().entries ?? []) as WaterDay['entries'] }))),
      (err) => { console.error('Water days failed', err); setD([]) },
    ),
    [uid, fromDay],
  )
  return d
}

export function addWater(uid: string, day: string, ml: number, goalMl: number) {
  write(setDoc(doc(waterCol(uid), day), { day, goalMl, entries: arrayUnion({ at: Date.now(), ml }) }, { merge: true }))
}

export function removeWater(uid: string, day: string, entry: WaterEntry) {
  write(updateDoc(doc(waterCol(uid), day), { entries: arrayRemove(entry) }))
}

export function setCreatineTaken(uid: string, day: string, taken: boolean, goalMl: number) {
  write(setDoc(doc(waterCol(uid), day), { day, goalMl, creatine: taken }, { merge: true }))
}
