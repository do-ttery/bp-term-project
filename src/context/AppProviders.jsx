import { useEffect, useState } from 'react'
import { createServices } from '../services/container.js'
import { AuthContext, ServicesContext } from './contexts.js'

function AuthProvider({ authService, children }) {
  const [state, setState] = useState({ user: null, loading: true })

  // [Observer] Firebase 로그인 상태 변화를 구독해 앱 전체에 전파
  useEffect(() => authService.onChange((user) => setState({ user, loading: false })), [authService])

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>
}

export default function AppProviders({ children }) {
  const [result] = useState(() => {
    try {
      return { services: createServices() }
    } catch (err) {
      return { error: err.message }
    }
  })

  if (result.error) {
    return <div className="page"><p className="alert alert-error">{result.error}</p></div>
  }

  return (
    <ServicesContext.Provider value={result.services}>
      <AuthProvider authService={result.services.authService}>{children}</AuthProvider>
    </ServicesContext.Provider>
  )
}
