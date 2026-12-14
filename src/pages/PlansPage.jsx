import { useMemo, useState } from 'react'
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

  return (
    <main className="page">
      <ProgressSummary progress={progress} />

      <section className="card">
        <h2>새 계획</h2>
        <PlanForm onSubmit={handleCreate} minDate={today} />
      </section>

      <Alert type="success" onClose={() => setNotice(null)}>{notice}</Alert>

      <section className="card">
        <div className="row space-between wrap">
          <h2>내 계획</h2>
          <div className="row">
            <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="상태 필터">
              <option value="all">전체</option>
              {STATUS_KEYS.map((k) => <option key={k} value={k}>{getPlanState(k).label}</option>)}
            </select>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="정렬">
              {Object.entries(SORT_STRATEGIES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </select>
          </div>
        </div>

        {loading && <p className="muted">불러오는 중…</p>}
        {error && <Alert>목록을 불러오지 못했습니다: {error.message}</Alert>}
        {!loading && !error && visible.length === 0 && (
          <p className="empty">{plans.length === 0 ? '아직 계획이 없습니다. 위에서 첫 계획을 추가해 보세요.' : '이 조건에 맞는 계획이 없습니다.'}</p>
        )}
        <ul className="plan-list">
          {visible.map((p) => (
            <PlanItem key={p.id} plan={p} today={today} onEdit={handleEdit} onChangeStatus={handleStatus} onDelete={handleDelete} />
          ))}
        </ul>
      </section>
    </main>
  )
}
