import { useEffect, useRef } from 'react'
import { Alert, AlertTitle, Button } from '@mui/material'
import { useTranslation } from 'react-i18next'
import type { Bill, BulkResult } from '../../../api/mock-api'
import { useSaveGuard } from '../../../context/SaveProvider'
import { Initials } from './Initials'

interface Props {
  results: BulkResult[]
  pending: Bill[]
  retry: (ids: string[]) => void
  dismiss: () => void
}

export function BulkResultPanel({ results, pending, retry, dismiss }: Props) {
  const { t } = useTranslation()
  const { isSaving } = useSaveGuard()
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // Do not take focus from another dialog opened while this batch was saving.
    if (document.querySelector('[role="dialog"]')) return
    panel.current?.focus({ preventScroll: true })
    panel.current?.scrollIntoView?.({ block: 'nearest' })
  }, [])
  const approved = results.filter((row) => row.ok).length
  const failures = results.filter((row) => !row.ok)
  const retryIds = failures.filter((row) => row.error.retryable).map((row) => row.id)
  const counts = t('bulk.result', { ok: approved, failed: failures.length })
  return (
    <Alert
      ref={panel}
      tabIndex={-1}
      className="approval-result"
      severity={failures.length ? 'warning' : 'success'}
      onClose={dismiss}
      closeText={t('bulk.dismiss')}
    >
      <small>{t('bulk.scope')}</small>
      <AlertTitle>
        {failures.length ? t('bulk.partial') : t('bulk.success', { count: approved })}
      </AlertTitle>
      <strong>{counts}</strong>
      {failures.length > 0 && (
        <>
          <ul className="approval-list">
            {failures.map(({ id, error }) => {
              const patient = pending.find((bill) => bill.id === id)?.patient
              return (
                <li key={id}>
                  {patient && <Initials name={patient.name} />}
                  <div>
                    <strong>
                      {patient?.name} · {id}
                    </strong>
                    <small>{t('bill.' + error.code)}</small>
                  </div>
                </li>
              )
            })}
          </ul>
          <div className="retry-actions">
            {approved > 0 && <span>{t('bulk.kept')}</span>}
            {retryIds.length > 0 && (
              <Button
                variant="contained"
                disabled={retryIds.some(isSaving)}
                onClick={() => retry(retryIds)}
              >
                {t('bulk.retry', { count: retryIds.length })}
              </Button>
            )}
          </div>
        </>
      )}
    </Alert>
  )
}
