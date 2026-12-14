import { useState } from 'react'
import { getPlanState } from '../domain/planStates.js'
import PlanForm from './PlanForm.jsx'
import Alert from './Alert.jsx'

const TRANSITION_LABEL = { todo: '할 일로', in_progress: '진행 시작', done: '완료' }

export default function PlanItem({ plan, today, onEdit, onChangeStatus, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function act(fn) {
    setBusy(true)
    setError(null)
    try {
      await fn()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (editing) {
    return (
      <li className="plan-item">
        <PlanForm
          initial={{ title: plan.title, memo: plan.memo, dueDate: plan.dueDate }}
          submitLabel="저장"
          minDate={today}
          onSubmit={async (v) => {
            await onEdit(plan, v)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    )
  }

  const overdue = plan.isOverdue(today)
  return (
    <li className={`plan-item status-${plan.status}`}>
      <div className="plan-main">
        <span className={`badge badge-${plan.status}`}>{plan.state.label}</span>
        <div>
          <div className="plan-title">{plan.title}</div>
          {plan.memo && <div className="muted small">{plan.memo}</div>}
          <div className={`small ${overdue ? 'danger' : 'muted'}`}>
            마감 {plan.dueDate}{overdue && ' · 기한 지남'}
          </div>
        </div>
      </div>
      <div className="row">
        {plan.state.allowedNext().map((next) => (
          <button key={next} type="button" disabled={busy} className={next === 'done' ? '' : 'btn-secondary'} onClick={() => act(() => onChangeStatus(plan, next))}>
            {plan.status === 'done' ? '다시 진행' : TRANSITION_LABEL[next] ?? getPlanState(next).label}
          </button>
        ))}
        <button type="button" className="btn-secondary" disabled={busy || !plan.canEdit()} title={plan.canEdit() ? '' : '완료된 계획은 수정할 수 없습니다'} onClick={() => setEditing(true)}>수정</button>
        <button type="button" className="btn-danger" disabled={busy} onClick={() => window.confirm(`'${plan.title}' 계획을 삭제할까요?`) && act(() => onDelete(plan))}>삭제</button>
      </div>
      {error && <Alert onClose={() => setError(null)}>{error}</Alert>}
    </li>
  )
}
