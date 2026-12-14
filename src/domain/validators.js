import { isValidDateString } from './dates.js'

export const TITLE_MAX = 50
export const MEMO_MAX = 200

// 입력 검사. 실패한 항목별 메시지를 모아 돌려준다(빈 객체면 통과).
export function validatePlanInput(input, { today, checkPastDue = true } = {}) {
  const errors = {}
  const title = (input.title ?? '').trim()
  if (!title) errors.title = '제목을 입력하세요.'
  else if (title.length > TITLE_MAX) errors.title = `제목은 ${TITLE_MAX}자 이하로 입력하세요.`

  const memo = input.memo ?? ''
  if (memo.length > MEMO_MAX) errors.memo = `메모는 ${MEMO_MAX}자 이하로 입력하세요.`

  if (!input.dueDate) errors.dueDate = '마감일을 선택하세요.'
  else if (!isValidDateString(input.dueDate)) errors.dueDate = '마감일 형식이 올바르지 않습니다.'
  else if (checkPastDue && today && input.dueDate < today) errors.dueDate = '마감일은 오늘 이후여야 합니다.'

  return errors
}
