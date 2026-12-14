import { describe, expect, it } from 'vitest'
import { validatePlanInput } from '../src/domain/validators.js'
import { isValidDateString } from '../src/domain/dates.js'

const today = '2026-12-14'

describe('입력 검사', () => {
  it('정상 입력은 오류 없음', () => {
    expect(validatePlanInput({ title: '복습', dueDate: '2026-12-14' }, { today })).toEqual({})
  })
  it('빈 제목/공백 제목 거절', () => {
    expect(validatePlanInput({ title: '   ', dueDate: today }, { today }).title).toBeDefined()
  })
  it('제목 50자 초과 거절, 50자 허용', () => {
    expect(validatePlanInput({ title: 'a'.repeat(51), dueDate: today }, { today }).title).toBeDefined()
    expect(validatePlanInput({ title: 'a'.repeat(50), dueDate: today }, { today }).title).toBeUndefined()
  })
  it('메모 200자 초과 거절', () => {
    expect(validatePlanInput({ title: 'a', memo: 'm'.repeat(201), dueDate: today }, { today }).memo).toBeDefined()
  })
  it('마감일 누락/형식 오류/과거 날짜 거절', () => {
    expect(validatePlanInput({ title: 'a' }, { today }).dueDate).toBeDefined()
    expect(validatePlanInput({ title: 'a', dueDate: '2026-13-40' }, { today }).dueDate).toBeDefined()
    expect(validatePlanInput({ title: 'a', dueDate: '2026-12-13' }, { today }).dueDate).toBeDefined()
  })
  it('checkPastDue=false면 과거 마감일 허용(기존 계획 수정)', () => {
    expect(validatePlanInput({ title: 'a', dueDate: '2026-12-01' }, { today, checkPastDue: false })).toEqual({})
  })
  it('날짜 문자열 유효성', () => {
    expect(isValidDateString('2026-02-29')).toBe(false)
    expect(isValidDateString('2028-02-29')).toBe(true)
  })
})
