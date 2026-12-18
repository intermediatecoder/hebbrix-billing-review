import { useState } from 'react'
import { MockApiError, type Bill } from '../../../api/mock-api'
import { useClinic } from '../../../context/ClinicProvider'
import { useSaveGuard } from '../../../context/SaveProvider'

interface SaveFailure {
  message: string
  canRetry: boolean
  blocksSave: boolean
}

export function useBillSave(id: string) {
  const { bills, setReport, reconcileBills } = useClinic()
  const { runSave, isSaving } = useSaveGuard()
  const [error, setError] = useState<SaveFailure>()
  const clearError = () => setError(undefined)

  async function save(request: () => Promise<Bill>) {
    clearError()
    try {
      await runSave([id], async () => {
        const saved = await request()
        bills.updateItems((items) => items.map((item) => (item.id === id ? saved : item)))
        // An edited bill needs a fresh approval, not a retry of the old amount.
        setReport((previous) => previous.filter((row) => row.id !== id))
      })
      return true
    } catch (failure) {
      if (!(failure instanceof MockApiError)) {
        setError({ message: 'bill.unknown', canRetry: false, blocksSave: true })
        return false
      }
      if (failure.code === 'DUPLICATE') return false
      // Invalid input can be corrected and submitted as a new save.
      setError({
        message: 'bill.' + failure.code,
        canRetry: failure.retryable,
        blocksSave: !failure.retryable && failure.code !== 'INVALID',
      })
      await reconcileBills([{ id, ok: false, error: failure }])
      return false
    }
  }

  const saving = isSaving(id)
  const canRetry = error?.canRetry ?? false
  const isDisabled = saving || error?.blocksSave === true
  return { save, saving, isDisabled, message: error?.message, canRetry, clearError }
}
