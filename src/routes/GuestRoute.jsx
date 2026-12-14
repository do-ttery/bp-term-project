import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

// 이미 로그인한 사용자가 로그인 화면에 오면 목록으로 보낸다.
export default function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <p className="page muted">로그인 상태 확인 중…</p>
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
