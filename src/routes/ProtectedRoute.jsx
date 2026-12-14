import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'

// [Proxy] 보호된 페이지 앞에 서서 접근을 대리 제어한다.
// 실제 페이지(Outlet)와 같은 자리에 놓이며, 로그인한 경우에만 요청을 실제 페이지로 넘긴다.
// (최종 차단은 Firestore Security Rules가 담당. 이 Proxy는 화면 단의 1차 보호)
export default function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p className="page muted">로그인 상태 확인 중…</p>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
