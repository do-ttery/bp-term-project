import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// [Singleton] Firebase 앱/Auth/Firestore 인스턴스를 앱 전체에서 하나만 만든다.
// 여러 컴포넌트가 import해도 initializeApp이 중복 호출되지 않는다.
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

let instance = null

export function getFirebase() {
  if (!instance) {
    if (!config.apiKey || !config.projectId) {
      throw new Error('Firebase 설정이 없습니다. .env.local에 VITE_FIREBASE_* 값을 넣으세요(.env.example 참고).')
    }
    const app = getApps()[0] ?? initializeApp(config)
    instance = Object.freeze({ app, auth: getAuth(app), db: getFirestore(app) })
  }
  return instance
}
