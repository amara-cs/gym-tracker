import { createContext, useContext } from 'react'
import type { Exercise } from './data/library'
import type { Profile, Routine } from './store'

export interface AppState {
  uid: string
  email: string
  profile: Profile
  routines: Routine[]
  library: Exercise[]
  photos: Record<string, string>
}

export const AppContext = createContext<AppState | null>(null)

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp outside provider')
  return ctx
}
