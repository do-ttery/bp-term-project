import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <main className="page narrow">
      <section className="card center">
        <div className="empty-icon" aria-hidden="true">🧭</div>
        <h1>페이지를 찾을 수 없습니다</h1>
        <p className="muted">주소가 바뀌었거나 없는 페이지입니다.</p>
        <Link className="btn-link" to="/">처음으로</Link>
      </section>
    </main>
  )
}
