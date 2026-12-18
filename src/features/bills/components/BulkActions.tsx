import { useState } from 'react'
import { Alert, Button } from '@mui/material'
import { useTranslation } from 'react-i18next'
import { approveBills, type Bill } from '../../../api/mock-api'
import { useClinic } from '../../../context/ClinicProvider'
import { useSaveGuard } from '../../../context/SaveProvider'
import { money } from '../../../utils/format'
import { applyApprovedBills, getVisibleResults, mergeBulkResults } from '../bulkResults'
import { BulkConfirmDialog } from './BulkConfirmDialog'
import { BulkResultPanel } from './BulkResultPanel'
import './approval.css'

interface Props {
  items: Bill[]
  selectedBillIds: string[]
  clear: () => void
}

export function BulkActions({ items, selectedBillIds, clear }: Props) {
  const { t, i18n } = useTranslation()
  const { reconcileBills, bills, report, setReport, approving, setApproving } = useClinic()
  const { runSave, isSaving } = useSaveGuard()
  const [confirming, setConfirming] = useState(false)
  const [failed, setFailed] = useState(false)

  const pendingBills = items.filter((bill) => bill.status === 'pending')
  const selectedBills = pendingBills.filter((bill) => selectedBillIds.includes(bill.id))
  const total = money(
    selectedBills.reduce((sum, bill) => sum + bill.total, 0),
    i18n.language,
  )
  const flaggedCount = selectedBills.filter((bill) => bill.ai.riskFlags.length > 0).length
  const visibleResults = getVisibleResults(report, pendingBills)

  async function submit(ids: string[], action: 'approve' | 'retry') {
    if (!ids.length || approving || ids.some(isSaving)) return
    setConfirming(false)
    setFailed(false)
    setApproving(true)
    try {
      await runSave(ids, async (uniqueIds) => {
        if (action === 'approve') clear()
        const results = await approveBills(uniqueIds)
        bills.updateItems((current) => applyApprovedBills(current, results))
        setReport((previous) => mergeBulkResults(previous, results))
        await reconcileBills(results)
      })
    } catch {
      setFailed(true)
    } finally {
      setApproving(false)
    }
  }

  function approveSelectedBills() {
    const ids = selectedBills.map((bill) => bill.id)
    void submit(ids, 'approve')
  }

  if (approving) return <Alert severity="info">{t('bulk.busy')}</Alert>
  return (
    <>
      {failed && <Alert severity="error">{t('bill.unknown')}</Alert>}
      {visibleResults.length > 0 && (
        <BulkResultPanel
          results={visibleResults}
          pending={pendingBills}
          retry={(ids) => submit(ids, 'retry')}
          dismiss={() => setReport([])}
        />
      )}
      {selectedBills.length > 0 && (
        <div className="bulk-bar">
          <strong>{t('bulk.summary', { count: selectedBills.length, risk: flaggedCount })}</strong>
          <span>
            {t('bill.total')} · {total}
          </span>
          <Button onClick={clear}>{t('bulk.clear')}</Button>
          <Button variant="contained" onClick={() => setConfirming(true)}>
            {t('bulk.choose', { count: selectedBills.length })}
          </Button>
        </div>
      )}
      {confirming && (
        <BulkConfirmDialog
          selection={selectedBills}
          total={total}
          cancel={() => setConfirming(false)}
          confirm={approveSelectedBills}
        />
      )}
    </>
  )
}
