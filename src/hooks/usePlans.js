import { useEffect, useState } from 'react'
import { useServices } from './useServices.js'

// [Observer] 로그인한 사용자의 계획 목록을 실시간 구독한다. 화면이 사라지면 구독 해제.
export function usePlans(ownerId) {
  const { planService } = useServices()
  const [state, setState] = useState({ plans: [], loading: true, error: null })

  useEffect(() => {
    if (!ownerId) return undefined
    return planService.subscribe(
      ownerId,
      (plans) => setState({ plans, loading: false, error: null }),
      (error) => setState((s) => ({ ...s, loading: false, error })),
    )
  }, [ownerId, planService])

  return state
}
