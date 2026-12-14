import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore'
import { planAdapter } from './planAdapter.js'

// [Repository] 계획 저장소의 Firestore 구현.
// 서비스는 아래 인터페이스(subscribeByOwner/add/update/remove)만 알고,
// 테스트에서는 같은 인터페이스의 InMemoryPlanRepository로 바꿔 끼운다.
export class FirestorePlanRepository {
  constructor(db) {
    this.col = collection(db, 'plans')
  }

  // [Observer] onSnapshot 구독: 데이터가 바뀌면 onNext가 다시 호출된다. 반환값은 구독 해제 함수.
  subscribeByOwner(ownerId, onNext, onError) {
    const q = query(this.col, where('ownerId', '==', ownerId))
    return onSnapshot(q, (snap) => onNext(snap.docs.map(planAdapter.fromDoc)), onError)
  }

  async add(plan) {
    const ref = await addDoc(this.col, planAdapter.toNewDoc(plan))
    return ref.id
  }

  async update(plan) {
    await updateDoc(doc(this.col, plan.id), planAdapter.toUpdateDoc(plan))
  }

  async remove(id) {
    await deleteDoc(doc(this.col, id))
  }
}
