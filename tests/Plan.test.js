import { describe, expect, it } from 'vitest'
import { PlanFactory } from '../src/domain/Plan.js'

const base = () => PlanFactory.createNew('u1', { title: '  자료구조 복습 ', dueDate: '2026-12-20' })

describe('Factory + Plan 엔티티', () => {
  it('새 계획은 todo 상태, 제목 공백 제거, 소유자 지정', () => {
    const p = base()
    expect(p).toMatchObject({ ownerId: 'u1', title: '자료구조 복습', status: 'todo', memo: '' })
  })
  it('엔티티는 불변이고 변경 시 새 객체를 돌려준다', () => {
    const p = base()
    const q = p.changeStatus('in_progress')
    expect(p.status).toBe('todo')
    expect(q.status).toBe('in_progress')
  })
  it('완료로 바꾸면 completedAt 기록, 다시 진행하면 해제', () => {
    const now = new Date('2026-12-14T10:00:00')
    const done = base().changeStatus('done', now)
    expect(done.completedAt).toBe(now)
    expect(done.changeStatus('in_progress').completedAt).toBeNull()
  })
  it('완료된 계획은 수정 불가(서비스 규칙)', () => {
    const done = base().changeStatus('done')
    expect(() => done.edit({ title: '새 제목', dueDate: '2026-12-30' })).toThrow(/수정할 수 없습니다/)
  })
  it('허용되지 않은 전이는 거절', () => {
    const done = base().changeStatus('done')
    expect(() => done.changeStatus('todo')).toThrow()
  })
  it('기한 지남: 마감일이 오늘보다 이전이고 미완료', () => {
    const p = base()
    expect(p.isOverdue('2026-12-21')).toBe(true)
    expect(p.isOverdue('2026-12-20')).toBe(false)
    expect(p.changeStatus('done').isOverdue('2026-12-21')).toBe(false)
  })
})
