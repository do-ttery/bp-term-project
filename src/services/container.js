import { getFirebase } from '../lib/firebase.js'
import { FirestorePlanRepository } from '../data/FirestorePlanRepository.js'
import { AuthService } from './AuthService.js'
import { PlanService } from './PlanService.js'

// 실제 의존성 조립 지점(Firebase 구현을 서비스에 주입). 화면은 Context를 통해 받는다.
export function createServices() {
  const { auth, db } = getFirebase()
  return {
    authService: new AuthService(auth),
    planService: new PlanService(new FirestorePlanRepository(db)),
  }
}
