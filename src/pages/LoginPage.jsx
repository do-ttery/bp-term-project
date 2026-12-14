import { useState } from 'react'
import { useServices } from '../hooks/useServices.js'
import Alert from '../components/Alert.jsx'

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
    <main className="page narrow">
      <section className="card">
        <h1>{isSignUp ? '회원가입' : '로그인'}</h1>
        <form className="stack" onSubmit={handleSubmit} noValidate>
          {isSignUp && (
            <label>이름(선택)<input value={form.displayName} onChange={set('displayName')} autoComplete="name" /></label>
          )}
          <label>이메일<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
          <label>비밀번호<input type="password" value={form.password} onChange={set('password')} autoComplete={isSignUp ? 'new-password' : 'current-password'} /></label>
          <Alert>{error}</Alert>
          <button type="submit" disabled={submitting}>{submitting ? '처리 중…' : isSignUp ? '가입하기' : '로그인'}</button>
        </form>
        <button type="button" className="link" onClick={() => { setMode(isSignUp ? 'signin' : 'signup'); setError(null) }}>
          {isSignUp ? '이미 계정이 있나요? 로그인' : '계정이 없나요? 회원가입'}
        </button>
      </section>
    </main>
  )
}
