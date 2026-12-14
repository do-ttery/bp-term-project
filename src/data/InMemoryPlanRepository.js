// 테스트용 Repository 구현(FirestorePlanRepository와 같은 인터페이스).
export class InMemoryPlanRepository {
  constructor() {
    this.items = new Map()
    this.listeners = new Set()
    this.seq = 0
  }

  emit() {
    for (const { ownerId, onNext } of this.listeners) {
      onNext([...this.items.values()].filter((p) => p.ownerId === ownerId))
    }
  }

  subscribeByOwner(ownerId, onNext) {
    const listener = { ownerId, onNext }
    this.listeners.add(listener)
    onNext([...this.items.values()].filter((p) => p.ownerId === ownerId))
    return () => this.listeners.delete(listener)
  }

  async add(plan) {
    const id = `p${++this.seq}`
    this.items.set(id, plan.withChanges({ id, createdAt: new Date() }))
    this.emit()
    return id
  }

  async update(plan) {
    if (!this.items.has(plan.id)) throw Object.assign(new Error('not found'), { code: 'not-found' })
    this.items.set(plan.id, plan)
    this.emit()
  }

  async remove(id) {
    this.items.delete(id)
    this.emit()
  }
}
