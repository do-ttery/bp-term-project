import { describe, expect, it } from 'vitest'
import { getPlanState } from '../src/domain/planStates.js'

describe('State: 계획 상태 전이 규칙', () => {
  it('할 일 → 진행 중/완료 가능', () => {
    const s = getPlanState('todo')
    expect(s.canTransitionTo('in_progress')).toBe(true)
    expect(s.canTransitionTo('done')).toBe(true)
    expect(s.canEdit()).toBe(true)
  })
  it('진행 중 → 할 일/완료 가능', () => {
    const s = getPlanState('in_progress')
    expect(s.allowedNext()).toEqual(['todo', 'done'])
  })
  it('완료 → 수정 불가, 진행 중으로만 되돌릴 수 있음', () => {
    const s = getPlanState('done')
    expect(s.canEdit()).toBe(false)
    expect(s.canTransitionTo('todo')).toBe(false)
    expect(s.canTransitionTo('in_progress')).toBe(true)
  })
  it('알 수 없는 상태는 오류', () => {
    expect(() => getPlanState('archived')).toThrow()
  })
})
