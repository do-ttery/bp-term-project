import { describe, expect, it } from 'vitest'
import { daysBetween, dueLabel, longDate, shortDate } from '../src/domain/dates.js'

describe('날짜 표시 도우미', () => {
  it('daysBetween: 일수 차이를 계산한다(월·연 경계 포함)', () => {
    expect(daysBetween('2026-12-15', '2026-12-17')).toBe(2)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
    expect(daysBetween('2026-12-15', '2026-12-14')).toBe(-1)
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2)
  })

  it('dueLabel: 남은 날 / 오늘 / 지난 날을 구분한다', () => {
    expect(dueLabel('2026-12-17', '2026-12-15')).toBe('D-2')
    expect(dueLabel('2026-12-15', '2026-12-15')).toBe('오늘 마감')
    expect(dueLabel('2026-12-12', '2026-12-15')).toBe('3일 지남')
  })

  it('shortDate / longDate: 화면용 형식으로 바꾼다', () => {
    expect(shortDate('2026-12-07')).toBe('12/7')
    expect(longDate('2026-12-15')).toBe('12월 15일 화요일')
  })
})
