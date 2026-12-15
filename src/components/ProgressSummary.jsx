const R = 54
const CIRC = 2 * Math.PI * R

export default function ProgressSummary({ progress }) {
  const offset = CIRC * (1 - progress.rate / 100)
  const stats = [
    { key: 'todo', label: '할 일', value: progress.todo },
    { key: 'in_progress', label: '진행 중', value: progress.in_progress },
    { key: 'done', label: '완료', value: progress.done },
    { key: 'overdue', label: '기한 지남', value: progress.overdue },
  ]
  return (
    <section className="overview" aria-label="달성 현황">
      <div className="card ring-card">
        <div className="ring" role="progressbar" aria-label="달성률" aria-valuenow={progress.rate} aria-valuemin={0} aria-valuemax={100}>
          <svg width="130" height="130" viewBox="0 0 130 130" aria-hidden="true">
            <defs>
              <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#3cc480" />
                <stop offset="1" stopColor="#2fa66a" />
              </linearGradient>
            </defs>
            <circle cx="65" cy="65" r={R} fill="none" stroke="#eef0f4" strokeWidth="12" />
            <circle className="ring-fill" cx="65" cy="65" r={R} fill="none" stroke="url(#ring-grad)" strokeWidth="12"
              strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={offset} />
          </svg>
          <div className="ring-num"><b>{progress.rate}%</b><span>달성률</span></div>
        </div>
        <div className="ring-cap">전체 {progress.total}개 중 {progress.done}개 완료</div>
      </div>

      <div className="stats">
        {stats.map((s) => (
          <div key={s.key} className={`card stat stat-${s.key}${s.key === 'overdue' && s.value > 0 ? ' stat-alert' : ''}`}>
            <div className="stat-top"><span className={`dot dot-${s.key}`} />{s.label}</div>
            <b>{s.value}</b>
          </div>
        ))}
      </div>
    </section>
  )
}
