import { useState } from 'react'
import { MEMO_MAX, TITLE_MAX } from '../domain/validators.js'
import Alert from './Alert.jsx'

const EMPTY = { title: '', memo: '', dueDate: '' }

export default function PlanForm({ initial = EMPTY, submitLabel = '추가', onSubmit, onCancel, minDate }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }))
    // 사용자가 고친 칸의 이전 오류 메시지는 지운다(고쳤는데 오류가 남아 있지 않도록)
    setError((err) => {
      if (!err?.fields?.[key]) return err
      const fields = { ...err.fields }
      delete fields[key]
      return Object.keys(fields).length ? { ...err, fields } : null
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(values)
      if (initial === EMPTY) setValues(EMPTY)
    } catch (err) {
      setError(err) // 실패 시 입력값 유지 + 이유 표시(성공처럼 보이지 않게)
    } finally {
      setSubmitting(false)
    }
  }

  const fieldError = (k) => error?.fields?.[k]

  return (
    <form className="plan-form" onSubmit={handleSubmit} noValidate>
      <label className="f-title">
        제목
        <input value={values.title} onChange={set('title')} maxLength={TITLE_MAX + 10} placeholder="예: 자료구조 3장 복습" aria-invalid={!!fieldError('title')} />
        {fieldError('title') && <small className="field-error">{fieldError('title')}</small>}
      </label>
      <label className="f-due">
        마감일
        <input type="date" value={values.dueDate} min={minDate} onChange={set('dueDate')} aria-invalid={!!fieldError('dueDate')} />
        {fieldError('dueDate') && <small className="field-error">{fieldError('dueDate')}</small>}
      </label>
      <label className="f-memo">
        <span className="label-row">메모 (선택) <span className="muted counter">{values.memo.length}/{MEMO_MAX}</span></span>
        <textarea value={values.memo} onChange={set('memo')} rows={2} placeholder="범위, 참고 자료 등" aria-invalid={!!fieldError('memo')} />
        {fieldError('memo') && <small className="field-error">{fieldError('memo')}</small>}
      </label>
      {error && !error.fields && <div className="f-alert"><Alert>{error.message}</Alert></div>}
      <div className="f-actions">
        <button type="submit" disabled={submitting}>{submitting ? '저장 중…' : submitLabel === '추가' ? '＋ 추가' : submitLabel}</button>
        {onCancel && <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>취소</button>}
      </div>
    </form>
  )
}
