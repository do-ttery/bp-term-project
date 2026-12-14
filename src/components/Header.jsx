import { useAuth } from '../hooks/useAuth.js'
import { useServices } from '../hooks/useServices.js'

export default function Header() {
  const { user } = useAuth()
  const { authService } = useServices()
  return (
    <header className="header">
      <strong>📚 학습 계획</strong>
      {user && (
        <div className="row">
          <span className="muted">{user.displayName || user.email}</span>
          <button type="button" className="btn-secondary" onClick={() => authService.signOut()}>로그아웃</button>
        </div>
      )}
    </header>
  )
}
