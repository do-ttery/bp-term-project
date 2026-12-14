// [State] 계획의 상태(할 일/진행 중/완료)마다 허용 동작을 객체로 분리한다.
// Plan은 status 문자열로 현재 상태 객체를 찾아 판단을 위임한다(if/switch 분기 제거).
class PlanState {
  constructor(key, label) {
    this.key = key
    this.label = label
  }
  /** 제목·메모·마감일 수정 가능 여부 */
  canEdit() {
    return true
  }
  /** 이 상태에서 이동 가능한 다음 상태 키 목록 */
  allowedNext() {
    return []
  }
  canTransitionTo(nextKey) {
    return this.allowedNext().includes(nextKey)
  }
}

class TodoState extends PlanState {
  constructor() {
    super('todo', '할 일')
  }
  allowedNext() {
    return ['in_progress', 'done']
  }
}

class InProgressState extends PlanState {
  constructor() {
    super('in_progress', '진행 중')
  }
  allowedNext() {
    return ['todo', 'done']
  }
}

// 서비스 규칙: 완료된 계획은 내용 수정 불가, '다시 진행'으로만 되돌릴 수 있다.
class DoneState extends PlanState {
  constructor() {
    super('done', '완료')
  }
  canEdit() {
    return false
  }
  allowedNext() {
    return ['in_progress']
  }
}

const STATES = {
  todo: new TodoState(),
  in_progress: new InProgressState(),
  done: new DoneState(),
}

export const STATUS_KEYS = Object.keys(STATES)

export function getPlanState(key) {
  const state = STATES[key]
  if (!state) throw new Error(`알 수 없는 상태: ${key}`)
  return state
}
