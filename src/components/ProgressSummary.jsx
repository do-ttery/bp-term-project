export default function ProgressSummary({ progress }) {
  return (
    <section className="card">
      <div className="row space-between">
        <h2>달성 현황</h2>
        <strong className="rate">{progress.rate}%</strong>
      </div>
      <div className="bar" role="progressbar" aria-valuenow={progress.rate} aria-valuemin={0} aria-valuemax={100}>
        <div className="bar-fill" style={{ width: `${progress.rate}%` }} />
      </div>
      <div className="stats">
        <span>전체 {progress.total}</span>
        <span>할 일 {progress.todo}</span>
        <span>진행 중 {progress.in_progress}</span>
        <span>완료 {progress.done}</span>
        <span className={progress.overdue ? 'danger' : ''}>기한 지남 {progress.overdue}</span>
      </div>
    </section>
  )
}
