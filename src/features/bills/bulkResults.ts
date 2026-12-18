import type { Bill, BulkResult } from '../../api/mock-api'

export function applyApprovedBills(current: Bill[], results: BulkResult[]) {
  const approvedById = new Map<string, Bill>()
  for (const result of results) {
    if (result.ok) approvedById.set(result.id, result.bill)
  }
  return current.map((bill) => approvedById.get(bill.id) ?? bill)
}

export function getVisibleResults(report: BulkResult[], pendingBills: Bill[]) {
  const pendingIds = new Set(pendingBills.map((bill) => bill.id))
  // Keep successes in the summary. Hide failures resolved by a later decision.
  return report.filter((result) => result.ok || pendingIds.has(result.id))
}

// Keep one outcome per bill until dismissal, including failures from earlier batches.
export function mergeBulkResults(previous: BulkResult[], incoming: BulkResult[]) {
  const byId = new Map(previous.map((result) => [result.id, result]))
  for (const result of incoming) byId.set(result.id, result)
  return Array.from(byId.values())
}
