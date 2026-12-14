// 달성 현황 계산(서비스 규칙): 달성률 = 완료 / 전체, 마감 지난 미완료 = 지연
export function calcProgress(plans, today) {
  const total = plans.length
  const count = { todo: 0, in_progress: 0, done: 0 }
  let overdue = 0
  for (const p of plans) {
    count[p.status] += 1
    if (p.isOverdue(today)) overdue += 1
  }
  const rate = total === 0 ? 0 : Math.round((count.done / total) * 100)
  return { total, ...count, overdue, rate }
}
