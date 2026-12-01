import { initializeApp } from 'firebase/app'
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth } from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

// These values identify the Firebase project; they are not secrets.
// Access to data is enforced by the security rules in firestore.rules.
const firebaseConfig = {
  apiKey: 'AIzaSyBqZhH_5vpKOEpD2eu2XaHEGOzlzcfxkYM',
  authDomain: 'gym-tracker-2b118.firebaseapp.com',
  projectId: 'gym-tracker-2b118',
  storageBucket: 'gym-tracker-2b118.firebasestorage.app',
  messagingSenderId: '13018514469',
  appId: '1:13018514469:web:65a0cd867861781a6a2bcc',
}

export const app = initializeApp(firebaseConfig)

export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
})

// Everything is stored on the phone first and synced when there is a connection.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
})

// Local testing against the Firebase emulators (never used in the deployed app)
if (import.meta.env.VITE_EMULATORS === '1') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
