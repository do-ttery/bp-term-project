import { describe, expect, it } from 'vitest'
import { PlanFactory } from '../src/domain/Plan.js'
import { calcProgress } from '../src/domain/progress.js'
import { sortPlans } from '../src/domain/sortStrategies.js'

const mk = (title, dueDate, status = 'todo') => PlanFactory.fromData({ id: title, ownerId: 'u', title, dueDate, status })

describe('달성률 계산', () => {
  it('빈 목록은 0%', () => {
    expect(calcProgress([], '2026-12-14')).toMatchObject({ total: 0, rate: 0 })
  })
  it('완료/전체 비율(반올림)과 상태별 개수, 기한 지남', () => {
    const plans = [mk('a', '2026-12-10', 'done'), mk('b', '2026-12-10'), mk('c', '2026-12-20', 'in_progress')]
    expect(calcProgress(plans, '2026-12-14')).toEqual({ total: 3, todo: 1, in_progress: 1, done: 1, overdue: 1, rate: 33 })
  })
})

describe('Strategy: 정렬', () => {
  const plans = [mk('다', '2026-12-20', 'done'), mk('가', '2026-12-25', 'in_progress'), mk('나', '2026-12-15')]
  it('마감일 순', () => {
    expect(sortPlans(plans, 'dueDate').map((p) => p.title)).toEqual(['나', '다', '가'])
  })
  it('상태 순(진행 중 → 할 일 → 완료)', () => {
    expect(sortPlans(plans, 'status').map((p) => p.title)).toEqual(['가', '나', '다'])
  })
  it('제목 순', () => {
    expect(sortPlans(plans, 'title').map((p) => p.title)).toEqual(['가', '나', '다'])
  })
  it('원본 배열은 변경하지 않음', () => {
    sortPlans(plans, 'title')
    expect(plans[0].title).toBe('다')
  })
})
