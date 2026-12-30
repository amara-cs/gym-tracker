import { collection, deleteField, doc, FieldPath, onSnapshot, orderBy, query, setDoc, updateDoc, where } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'
import { libraryReady, loadLibrary, type MealItem } from './lib/foods'
import { parseMeal, type Meal } from './lib/meals'
import type { Lang } from './i18n'
import { newId } from './store'

/** One calendar day of meals, stored at users/{uid}/meals/{YYYY-MM-DD}. */
export interface MealDay {
  day: string
  /** Oldest first */
  meals: Meal[]
}

const mealsCol = (uid: string) => collection(db, 'users', uid, 'meals')

/** Fire-and-forget write: it lands in the local cache immediately and syncs later. */
function write(p: Promise<unknown>) {
  p.catch((err) => console.error('Meal write failed', err))
}

const toDay = (day: string, data: { meals?: Record<string, Omit<Meal, 'id'>> } | undefined): MealDay => ({
  day,
  meals: Object.entries(data?.meals ?? {}).map(([id, m]) => ({ ...m, id })).sort((a, b) => a.at - b.at),
})

export function useMealDay(uid: string, day: string): MealDay | undefined {
  const [d, setD] = useState<MealDay | undefined>(undefined)
  useEffect(
    () => onSnapshot(
      doc(mealsCol(uid), day),
      (s) => setD(toDay(day, s.data())),
      (err) => { console.error('Meal day failed', err); setD({ day, meals: [] }) },
    ),
    [uid, day],
  )
  return d
}

/** Days from `fromDay` (inclusive) onward, keyed by day. Days without meals are missing. */
export function useMealDays(uid: string, fromDay: string): Map<string, MealDay> | undefined {
  const [d, setD] = useState<Map<string, MealDay> | undefined>(undefined)
  useEffect(
    () => onSnapshot(
      query(mealsCol(uid), where('day', '>=', fromDay), orderBy('day')),
      (s) => setD(new Map(s.docs.map((x) => toDay(x.id, x.data())).filter((x) => x.meals.length).map((x) => [x.day, x]))),
      (err) => { console.error('Meal days failed', err); setD(new Map()) },
    ),
    [uid, fromDay],
  )
  return d
}

function save(uid: string, day: string, { id, ...data }: Meal) {
  write(setDoc(doc(mealsCol(uid), day), { day, meals: { [id]: data } }, { merge: true }))
}

/**
 * Reads what she typed and saves it on that day. The write happens right away; if the big food list is still loading,
 * the meal is read again once it's there.
 */
export async function addMeal(uid: string, day: string, text: string, lang: Lang): Promise<Meal> {
  const base = { id: newId(), at: Date.now(), text: text.trim() }
  const read = (): Meal => { const { items, unknown } = parseMeal(text, lang); return { ...base, items, ...(unknown.length ? { unknown } : {}) } }
  const first = read()
  save(uid, day, first)
  if (libraryReady()) return first
  await loadLibrary()
  if (!libraryReady()) return first
  const again = read()
  updateMeal(uid, day, again)
  return again
}

/** Saves a food picked from the list as a meal of its own. */
export function addFood(uid: string, day: string, name: string, item: MealItem) {
  save(uid, day, { id: newId(), at: Date.now(), text: name, items: [item] })
}

export function updateMeal(uid: string, day: string, meal: Meal) {
  const { id, unknown, ...data } = meal
  write(updateDoc(doc(mealsCol(uid), day), new FieldPath('meals', id), { ...data, ...(unknown?.length ? { unknown } : {}) }))
}

export function removeMeal(uid: string, day: string, id: string) {
  write(updateDoc(doc(mealsCol(uid), day), new FieldPath('meals', id), deleteField()))
}
