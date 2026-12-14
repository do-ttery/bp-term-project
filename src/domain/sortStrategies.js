// [Strategy] 목록 정렬 방식을 교체 가능한 객체로 분리한다.
// 화면은 key만 고르고, 실제 비교 로직은 각 전략이 가진다.
const STATUS_ORDER = { in_progress: 0, todo: 1, done: 2 }

export const SORT_STRATEGIES = {
  dueDate: { label: '마감일 순', compare: (a, b) => a.dueDate.localeCompare(b.dueDate) },
  status: {
    label: '상태 순',
    compare: (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.dueDate.localeCompare(b.dueDate),
  },
  title: { label: '제목 순', compare: (a, b) => a.title.localeCompare(b.title, 'ko') },
  recent: {
    label: '최근 등록 순',
    compare: (a, b) => (b.createdAt?.getTime?.() ?? Infinity) - (a.createdAt?.getTime?.() ?? Infinity),
  },
}

export function sortPlans(plans, key) {
  const strategy = SORT_STRATEGIES[key] ?? SORT_STRATEGIES.dueDate
  return [...plans].sort(strategy.compare)
}
