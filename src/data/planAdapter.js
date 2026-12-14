import { serverTimestamp } from 'firebase/firestore'
import { PlanFactory } from '../domain/Plan.js'

// [Adapter] Firestore 문서 형식(Timestamp, 문서 id 분리) <-> 도메인 Plan 형식(Date, id 필드)
// 도메인/화면 코드는 Firestore 데이터 형식을 알 필요가 없다.
const toDate = (v) => (v && typeof v.toDate === 'function' ? v.toDate() : (v ?? null))

export const planAdapter = {
  fromDoc(docSnap) {
    const d = docSnap.data()
    return PlanFactory.fromData({
      id: docSnap.id,
      ownerId: d.ownerId,
      title: d.title,
      memo: d.memo ?? '',
      status: d.status,
      dueDate: d.dueDate,
      createdAt: toDate(d.createdAt),
      updatedAt: toDate(d.updatedAt),
      completedAt: toDate(d.completedAt),
    })
  },
  toNewDoc(plan) {
    return {
      ownerId: plan.ownerId,
      title: plan.title,
      memo: plan.memo,
      status: plan.status,
      dueDate: plan.dueDate,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      completedAt: null,
    }
  },
  toUpdateDoc(plan) {
    return {
      title: plan.title,
      memo: plan.memo,
      status: plan.status,
      dueDate: plan.dueDate,
      completedAt: plan.completedAt ?? null,
      updatedAt: serverTimestamp(),
    }
  },
}
