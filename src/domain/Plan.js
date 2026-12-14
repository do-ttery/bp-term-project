import { getPlanState } from './planStates.js'
import { ErrorFactory } from './errors.js'

// 학습 계획 엔티티(불변). 변경 메서드는 새 Plan을 돌려준다.
export class Plan {
  constructor({ id = null, ownerId, title, memo = '', status = 'todo', dueDate, createdAt = null, updatedAt = null, completedAt = null }) {
    Object.assign(this, { id, ownerId, title, memo, status, dueDate, createdAt, updatedAt, completedAt })
    Object.freeze(this)
  }

  get state() {
    return getPlanState(this.status)
  }

  canEdit() {
    return this.state.canEdit()
  }

  isOverdue(today) {
    return this.status !== 'done' && this.dueDate < today
  }

  withChanges(changes) {
    return new Plan({ ...this, ...changes })
  }

  edit({ title, memo, dueDate }) {
    if (!this.canEdit()) throw ErrorFactory.rule('완료된 계획은 수정할 수 없습니다. 먼저 "다시 진행"으로 바꾸세요.')
    return this.withChanges({ title: title.trim(), memo: memo ?? '', dueDate })
  }

  changeStatus(nextKey, now = new Date()) {
    if (!this.state.canTransitionTo(nextKey)) {
      throw ErrorFactory.rule(`'${this.state.label}'에서 '${getPlanState(nextKey).label}'(으)로 바꿀 수 없습니다.`)
    }
    return this.withChanges({ status: nextKey, completedAt: nextKey === 'done' ? now : null })
  }
}

// [Factory] 새 계획 생성 규칙(초기 상태·소유자·정리된 입력)을 한곳에 모은다.
export const PlanFactory = {
  createNew(ownerId, { title, memo = '', dueDate }) {
    return new Plan({ ownerId, title: title.trim(), memo, dueDate, status: 'todo' })
  },
  fromData(data) {
    return new Plan(data)
  },
}
