import { createContext, useContext, useState, type PropsWithChildren } from 'react'
import { type Bill, type BulkResult, getLearnedRules, getTodaysBills } from '../api/mock-api'
import { useRuleActions } from '../features/rules/hooks/useRuleActions'
import { useList } from '../hooks/useList'

function refreshAffectedBills(current: Bill[], latest: Bill[], affectedIds: Set<string>) {
  const updated: Bill[] = []
  for (const bill of current) {
    // Keep unrelated saves that may have finished during the refresh.
    if (!affectedIds.has(bill.id)) {
      updated.push(bill)
      continue
    }
    const latestBill = latest.find((item) => item.id === bill.id)
    if (latestBill) updated.push(latestBill)
  }
  return updated
}

function useClinicLists() {
  const bills = useList(getTodaysBills)
  const rules = useList(getLearnedRules)
  const ruleActions = useRuleActions(rules.updateItems)
  const [report, setReport] = useState<BulkResult[]>([])
  const [approving, setApproving] = useState(false)
  const [billNotice, setBillNotice] = useState<{ id: string; key: string }>()

  async function reconcileBills(results: BulkResult[]) {
    const stale = results.filter(
      (result) =>
        !result.ok &&
        (result.error.code === 'NOT_FOUND' || result.error.code === 'ALREADY_DECIDED'),
    )
    if (!stale.length) return
    const affectedIds = new Set(stale.map((row) => row.id))
    const id = Array.from(affectedIds).join(', ')
    try {
      const latest = await getTodaysBills()
      bills.updateItems((current) => refreshAffectedBills(current, latest, affectedIds))
      setBillNotice({ id, key: 'bill.stale' })
    } catch {
      setBillNotice({ id, key: 'bill.unknown' })
    }
  }
  return {
    billNotice,
    dismissBillNotice: () => setBillNotice(undefined),
    reconcileBills,
    bills,
    rules,
    ruleActions,
    report,
    setReport,
    approving,
    setApproving,
  }
}

const ClinicContext = createContext<ReturnType<typeof useClinicLists> | null>(null)

export function ClinicProvider({ children }: PropsWithChildren) {
  const lists = useClinicLists()
  return <ClinicContext.Provider value={lists}>{children}</ClinicContext.Provider>
}

export function useClinic() {
  const lists = useContext(ClinicContext)
  if (!lists) throw new Error('useClinic requires ClinicProvider')
  return lists
}
