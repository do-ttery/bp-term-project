import { beforeEach, describe, expect, it } from 'vitest'
import { PlanService } from '../src/services/PlanService.js'
import { InMemoryPlanRepository } from '../src/data/InMemoryPlanRepository.js'
import { AppError, ErrorFactory } from '../src/domain/errors.js'

describe('Facade: PlanService (Repository 주입)', () => {
  let repo, service, latest
  beforeEach(() => {
    repo = new InMemoryPlanRepository()
    service = new PlanService(repo, () => new Date('2026-12-14T09:00:00'))
    service.subscribe('u1', (plans) => (latest = plans))
  })

  it('등록하면 구독자(Observer)에게 새 목록이 전달된다', async () => {
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-20' })
    expect(latest).toHaveLength(1)
    expect(latest[0].status).toBe('todo')
  })

  it('다른 사용자 데이터는 구독 목록에 포함되지 않는다', async () => {
    await service.createPlan('u2', { title: '남의 계획', dueDate: '2026-12-20' })
    expect(latest).toHaveLength(0)
  })

  it('잘못된 입력은 저장하지 않고 필드별 오류를 던진다', async () => {
    await expect(service.createPlan('u1', { title: '', dueDate: '2026-12-01' })).rejects.toMatchObject({ code: 'validation' })
    expect(latest).toHaveLength(0)
  })

  it('미완료 계획 중 같은 제목은 중복 등록 불가', async () => {
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-20' })
    await expect(service.createPlan('u1', { title: ' 알고리즘 ', dueDate: '2026-12-21' }, latest)).rejects.toMatchObject({ code: 'rule' })
  })

  it('완료된 계획과 같은 제목은 다시 등록 가능', async () => {
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-20' })
    await service.changeStatus(latest[0], 'done')
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-21' }, latest)
    expect(latest).toHaveLength(2)
  })

  it('완료된 계획 수정은 거절되고 기존 데이터 유지', async () => {
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-20' })
    await service.changeStatus(latest[0], 'done')
    await expect(service.editPlan(latest[0], { title: '바꿈', memo: '', dueDate: '2026-12-20' }, latest)).rejects.toMatchObject({ code: 'rule' })
    expect(latest[0].title).toBe('알고리즘')
  })

  it('상태 변경과 삭제', async () => {
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-20' })
    await service.changeStatus(latest[0], 'in_progress')
    expect(latest[0].status).toBe('in_progress')
    await service.deletePlan(latest[0])
    expect(latest).toHaveLength(0)
  })

  it('저장소 오류는 AppError로 변환된다(성공으로 보이지 않음)', async () => {
    repo.update = async () => { throw Object.assign(new Error('denied'), { code: 'permission-denied' }) }
    await service.createPlan('u1', { title: '알고리즘', dueDate: '2026-12-20' })
    const err = await service.changeStatus(latest[0], 'done').catch((e) => e)
    expect(err).toBeInstanceOf(AppError)
    expect(err.message).toMatch(/권한/)
    expect(latest[0].status).toBe('todo')
  })
})

describe('Factory: ErrorFactory', () => {
  it('Firebase 오류 코드를 한국어 메시지로', () => {
    expect(ErrorFactory.fromUnknown({ code: 'auth/invalid-credential' }).message).toMatch(/올바르지 않습니다/)
    expect(ErrorFactory.fromUnknown({ code: '???' }).message).toMatch(/다시 시도/)
  })
})
