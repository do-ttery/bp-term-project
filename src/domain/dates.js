// 로컬 시간 기준 'YYYY-MM-DD' 문자열. 문자열 비교로 날짜 선후를 판단할 수 있다.
export function toDateString(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
}

// 두 날짜 문자열 사이의 일수(to - from). 'YYYY-MM-DD' 를 UTC 기준으로 계산해 서머타임 영향을 없앤다.
export function daysBetween(from, to) {
  const toUtc = (s) => {
    const [y, m, d] = s.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((toUtc(to) - toUtc(from)) / 86400000)
}

// 마감일 표시용 문구: 'D-3', '오늘 마감', '3일 지남'
export function dueLabel(dueDate, today) {
  const diff = daysBetween(today, dueDate)
  if (diff > 0) return `D-${diff}`
  if (diff === 0) return '오늘 마감'
  return `${-diff}일 지남`
}

// 'YYYY-MM-DD' → '12/17'
export function shortDate(value) {
  const [, m, d] = value.split('-').map(Number)
  return `${m}/${d}`
}

// 'YYYY-MM-DD' → '12월 15일 화요일'
export function longDate(value) {
  const [y, m, d] = value.split('-').map(Number)
  const day = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()]
  return `${m}월 ${d}일 ${day}요일`
}
