import { useAuth } from '../hooks/useAuth.js'
import { useServices } from '../hooks/useServices.js'

export default function Header() {
  const { user } = useAuth()
  const { authService } = useServices()
  const name = user?.displayName || user?.email || ''
  return (
    <header className="header">
      <div className="brand">
        <span className="logo" aria-hidden="true">✓</span>
        학습 계획
      </div>
      {user && (
        <div className="user">
          <span className="avatar" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
          <span className="user-name">{name}</span>
          <button type="button" className="btn-secondary btn-sm" onClick={() => authService.signOut()}>로그아웃</button>
        </div>
      )}
    </header>
  )
}
