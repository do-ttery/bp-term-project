import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth.js'
import { usePlans } from '../hooks/usePlans.js'
import { useServices } from '../hooks/useServices.js'
import { SORT_STRATEGIES, sortPlans } from '../domain/sortStrategies.js'
import { calcProgress } from '../domain/progress.js'
import { getPlanState, STATUS_KEYS } from '../domain/planStates.js'
import PlanForm from '../components/PlanForm.jsx'
import PlanItem from '../components/PlanItem.jsx'
import ProgressSummary from '../components/ProgressSummary.jsx'
import Alert from '../components/Alert.jsx'
import { longDate } from '../domain/dates.js'

export default function PlansPage() {
  const { user } = useAuth()
  const { planService } = useServices()
  const { plans, loading, error } = usePlans(user.uid)
  const [sortKey, setSortKey] = useState('dueDate')
  const [filter, setFilter] = useState('all')
  const [notice, setNotice] = useState(null)

  const today = planService.today()
  const progress = useMemo(() => calcProgress(plans, today), [plans, today])
  const visible = useMemo(() => {
    const filtered = filter === 'all' ? plans : plans.filter((p) => p.status === filter)
    return sortPlans(filtered, sortKey)
  }, [plans, filter, sortKey])

  // 화면은 서비스(Facade)만 호출. 성공 알림은 저장이 끝난 뒤에만 표시한다.
  // 새 작업을 시작할 때 이전 성공 안내를 먼저 지운다(실패했는데 성공 안내가 남아 보이지 않도록)
  const counts = useMemo(() => {
    const c = { all: plans.length }
    STATUS_KEYS.forEach((k) => { c[k] = plans.filter((p) => p.status === k).length })
    return c
  }, [plans])
  const dueToday = plans.filter((p) => p.status !== 'done' && p.dueDate === today).length

  // 성공 안내는 화면 아래 토스트로 잠시 보였다가 사라진다(오류는 각 입력 영역에 그대로 남는다)
  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(null), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  const handleCreate = async (values) => {
    setNotice(null)
    await planService.createPlan(user.uid, values, plans)
    setNotice('계획을 추가했습니다.')
  }
  const handleEdit = async (plan, values) => {
    setNotice(null)
    await planService.editPlan(plan, values, plans)
    setNotice('계획을 수정했습니다.')
  }
  const handleStatus = async (plan, next) => {
    setNotice(null)
    await planService.changeStatus(plan, next)
    setNotice(`'${plan.title}' 상태를 '${getPlanState(next).label}'(으)로 변경했습니다.`)
  }
  const handleDelete = async (plan) => {
    setNotice(null)
    await planService.deletePlan(plan)
    setNotice('계획을 삭제했습니다.')
  }

  const filters = [{ key: 'all', label: '전체' }, ...STATUS_KEYS.map((k) => ({ key: k, label: getPlanState(k).label }))]
  const name = user.displayName || user.email.split('@')[0]

  return (
    <main className="page">
      <div className="greet">
        <h1>{name}님, 오늘도 한 걸음씩</h1>
        <p>{longDate(today)} · 진행 중 {counts.in_progress}개{dueToday > 0 && <> · <span className="danger">오늘 마감 {dueToday}개</span></>}</p>
      </div>

      <ProgressSummary progress={progress} />

      <section className="card composer">
        <h2>새 계획</h2>
        <PlanForm onSubmit={handleCreate} minDate={today} />
      </section>

      <section className="card list-card">
        <div className="list-head">
          <h2>내 계획</h2>
          <div className="toolbar">
            <div className="tabs" role="group" aria-label="상태 필터">
              {filters.map((f) => (
                <button key={f.key} type="button" className={`tab${filter === f.key ? ' on' : ''}`} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
                  {f.label}<span className="tab-count">{counts[f.key]}</span>
                </button>
              ))}
            </div>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="정렬">
              {Object.entries(SORT_STRATEGIES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {loading && <p className="muted">불러오는 중…</p>}
        {error && <Alert>목록을 불러오지 못했습니다: {error.message}</Alert>}
        {!loading && !error && visible.length === 0 && (
          <div className="empty">
            <div className="empty-icon" aria-hidden="true">{plans.length === 0 ? '📝' : '🔍'}</div>
            <p>{plans.length === 0 ? '아직 계획이 없습니다. 위에서 첫 계획을 추가해 보세요.' : '이 조건에 맞는 계획이 없습니다.'}</p>
          </div>
        )}
        <ul className="plan-list">
          {visible.map((p) => (
            <PlanItem key={p.id} plan={p} today={today} onEdit={handleEdit} onChangeStatus={handleStatus} onDelete={handleDelete} />
          ))}
        </ul>
      </section>

      {notice && (
        <div className="toast">
          <Alert type="success" onClose={() => setNotice(null)}>✓ {notice}</Alert>
        </div>
      )}
    </main>
  )
}
