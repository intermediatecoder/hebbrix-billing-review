import { useState } from 'react'
import { confirmRule, removeRule, MockApiError, type LearnedRule } from '../../../api/mock-api'
import { useSaveGuard } from '../../../context/SaveProvider'

type Action = 'confirm' | 'remove'
type Failure = { action: Action; retryable: boolean }
type UpdateRules = (update: (rules: LearnedRule[]) => LearnedRule[]) => void

// Mounted by ClinicProvider so a failed save follows the manager across routes.
export function useRuleActions(updateRules: UpdateRules) {
  const { runSave } = useSaveGuard()
  const [failures, setFailures] = useState<Record<string, Failure | undefined>>({})
  const [missingId, setMissingId] = useState<string>()

  async function save(id: string, action: Action) {
    try {
      await runSave([id], async () => {
        setFailures((previous) => ({ ...previous, [id]: undefined }))
        if (action === 'remove') {
          await removeRule(id)
          updateRules((items) => items.filter((rule) => rule.id !== id))
        } else {
          const saved = await confirmRule(id)
          updateRules((items) => items.map((rule) => (rule.id === id ? saved : rule)))
        }
      })
    } catch (error) {
      if (error instanceof MockApiError) {
        if (error.code === 'DUPLICATE') return
        if (error.code === 'NOT_FOUND') {
          updateRules((items) => items.filter((rule) => rule.id !== id))
          setMissingId(id)
          return
        }
      }
      const retryable = error instanceof MockApiError && error.retryable
      setFailures((previous) => ({ ...previous, [id]: { action, retryable } }))
    }
  }
  return { save, failures, missingId, dismissMissing: () => setMissingId(undefined) }
}
