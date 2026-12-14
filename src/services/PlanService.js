import { PlanFactory } from '../domain/Plan.js'
import { ErrorFactory } from '../domain/errors.js'
import { validatePlanInput } from '../domain/validators.js'
import { toDateString } from '../domain/dates.js'

// [Facade] 화면은 이 서비스의 메서드 하나만 호출한다.
// 내부적으로 입력 검사 → 서비스 규칙(State·중복) → 저장(Repository) → 오류 변환(Factory)을 묶어 처리한다.
export class PlanService {
  constructor(repository, clock = () => new Date()) {
    this.repo = repository
    this.clock = clock
  }

  today() {
    return toDateString(this.clock())
  }

  subscribe(ownerId, onNext, onError) {
    return this.repo.subscribeByOwner(ownerId, onNext, (err) => onError?.(ErrorFactory.fromUnknown(err)))
  }

  // 서비스 규칙: 완료되지 않은 계획 중 같은 제목은 중복 등록 불가
  assertNoDuplicate(title, existingPlans, exceptId = null) {
    const t = title.trim().toLowerCase()
    const dup = existingPlans.some((p) => p.id !== exceptId && p.status !== 'done' && p.title.trim().toLowerCase() === t)
    if (dup) throw ErrorFactory.rule('같은 제목의 진행 중인 계획이 이미 있습니다.')
  }

  assertValid(input, options) {
    const errors = validatePlanInput(input, { today: this.today(), ...options })
    if (Object.keys(errors).length > 0) {
      const e = ErrorFactory.validation(Object.values(errors)[0])
      e.fields = errors
      throw e
    }
  }

  async run(task) {
    try {
      return await task()
    } catch (err) {
      throw ErrorFactory.fromUnknown(err)
    }
  }

  createPlan(ownerId, input, existingPlans = []) {
    return this.run(async () => {
      this.assertValid(input)
      this.assertNoDuplicate(input.title, existingPlans)
      return this.repo.add(PlanFactory.createNew(ownerId, input))
    })
  }

  editPlan(plan, input, existingPlans = []) {
    return this.run(async () => {
      // 이미 지난 마감일을 그대로 두는 수정은 허용(마감일을 바꿀 때만 과거 날짜 검사)
      this.assertValid(input, { checkPastDue: input.dueDate !== plan.dueDate })
      this.assertNoDuplicate(input.title, existingPlans, plan.id)
      await this.repo.update(plan.edit(input))
    })
  }

  changeStatus(plan, nextKey) {
    return this.run(() => this.repo.update(plan.changeStatus(nextKey, this.clock())))
  }

  deletePlan(plan) {
    return this.run(() => this.repo.remove(plan.id))
  }
}
