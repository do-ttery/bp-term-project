import { useState } from 'react'
import { getPlanState } from '../domain/planStates.js'
import { dueLabel, shortDate, daysBetween } from '../domain/dates.js'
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
      <li className="plan-item editing">
        <div className="editing-title">계획 수정</div>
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

  const done = plan.status === 'done'
  const overdue = plan.isOverdue(today)
  const soon = !done && !overdue && daysBetween(today, plan.dueDate) <= 1
  const dueText = done ? `마감 ${shortDate(plan.dueDate)}` : `${dueLabel(plan.dueDate, today)} · ${shortDate(plan.dueDate)}`

  return (
    <li className={`plan-item status-${plan.status}${overdue ? ' is-overdue' : ''}`}>
      <span className={`status-dot dot-status-${plan.status}`} aria-hidden="true">{done ? '✓' : ''}</span>
      <div className="plan-body">
        <div className="plan-title">{plan.title}</div>
        {plan.memo && <div className="plan-memo">{plan.memo}</div>}
        <div className="plan-meta">
          <span className={`badge badge-${plan.status}`}>{plan.state.label}</span>
          <span className={`due${overdue ? ' due-over' : soon ? ' due-soon' : ''}`}>{dueText}</span>
        </div>
      </div>
      <div className="plan-actions">
        {plan.state.allowedNext().map((next) => (
          <button key={next} type="button" disabled={busy} className={`btn-sm ${next === 'done' ? 'btn-ok' : 'btn-secondary'}`} onClick={() => act(() => onChangeStatus(plan, next))}>
            {done ? '다시 진행' : TRANSITION_LABEL[next] ?? getPlanState(next).label}
          </button>
        ))}
        <button type="button" className="btn-secondary btn-sm" disabled={busy || !plan.canEdit()} title={plan.canEdit() ? '' : '완료된 계획은 수정할 수 없습니다'} onClick={() => setEditing(true)}>수정</button>
        <button type="button" className="btn-danger btn-sm" disabled={busy} onClick={() => window.confirm(`'${plan.title}' 계획을 삭제할까요?`) && act(() => onDelete(plan))}>삭제</button>
      </div>
      {error && <div className="plan-error"><Alert onClose={() => setError(null)}>{error}</Alert></div>}
    </li>
  )
}
