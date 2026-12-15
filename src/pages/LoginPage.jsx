import { useState } from 'react'
import { useServices } from '../hooks/useServices.js'
import Alert from '../components/Alert.jsx'

const FEATURES = [
  { icon: '📅', text: '마감까지 남은 날을 D-day로 표시' },
  { icon: '📊', text: '할 일 · 진행 중 · 완료 상태와 달성률' },
  { icon: '🔒', text: '내 계획은 나만 볼 수 있어요' },
]

export default function LoginPage() {
  const { authService } = useServices()
  const [mode, setMode] = useState('signin')
  const [form, setForm] = useState({ email: '', password: '', displayName: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const isSignUp = mode === 'signup'

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      if (isSignUp) await authService.signUp(form.email, form.password, form.displayName)
      else await authService.signIn(form.email, form.password)
      // 성공 시 AuthContext(Observer)가 상태를 바꾸고 GuestRoute가 목록으로 이동시킨다.
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <main className="auth">
      <section className="hero">
        <div>
          <h2>공부 계획을 세우고,<br />끝까지 해내세요.</h2>
          <p>마감일과 진행 상태를 한눈에 보고<br />달성률로 나의 학습을 확인합니다.</p>
        </div>
        <ul className="features">
          {FEATURES.map((f) => (
            <li key={f.text} className="feature"><i aria-hidden="true">{f.icon}</i>{f.text}</li>
          ))}
        </ul>
      </section>

      <section className="form-side">
        <div className="auth-form">
          <h1>{isSignUp ? '회원가입' : '로그인'}</h1>
          <p className="muted">{isSignUp ? '이메일로 새 계정을 만드세요' : '이메일로 로그인하세요'}</p>
          <form className="stack" onSubmit={handleSubmit} noValidate>
            {isSignUp && (
              <label>이름(선택)<input value={form.displayName} onChange={set('displayName')} autoComplete="name" placeholder="홍길동" /></label>
            )}
            <label>이메일<input type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" /></label>
            <label>비밀번호<input type="password" value={form.password} onChange={set('password')} autoComplete={isSignUp ? 'new-password' : 'current-password'} placeholder="6자 이상" /></label>
            <Alert>{error}</Alert>
            <button type="submit" className="btn-block" disabled={submitting}>{submitting ? '처리 중…' : isSignUp ? '가입하기' : '로그인'}</button>
          </form>
          <p className="switch">
            {isSignUp ? '이미 계정이 있나요?' : '계정이 없나요?'}{' '}
            <button type="button" className="link" onClick={() => { setMode(isSignUp ? 'signin' : 'signup'); setError(null) }}>
              {isSignUp ? '로그인' : '회원가입'}
            </button>
          </p>
        </div>
      </section>
    </main>
  )
}
