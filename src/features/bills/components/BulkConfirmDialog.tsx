import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Close from '@mui/icons-material/Close'
import { useTranslation } from 'react-i18next'
import type { Bill } from '../../../api/mock-api'
import { Flags } from './BillIndicators'
import { Initials } from './Initials'
import { money } from '../../../utils/format'

interface Props {
  selection: Bill[]
  total: string
  cancel: () => void
  confirm: () => void
}

export function BulkConfirmDialog({ selection, total, cancel, confirm }: Props) {
  const { t, i18n } = useTranslation()
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'))
  const flagged = selection.filter((bill) => bill.ai.riskFlags.length > 0)
  const clear = selection.filter((bill) => bill.ai.riskFlags.length === 0)
  const duplicate = flagged.some((bill) => bill.ai.riskFlags.includes('possible_duplicate'))
  return (
    <Dialog
      className="bulk-confirm"
      open
      fullWidth
      fullScreen={mobile}
      onClose={cancel}
      aria-labelledby="bulk-title"
    >
      <DialogTitle className="workflow-title" id="bulk-title">
        <div>{t('bulk.confirm')}</div>
        <IconButton aria-label={t('bill.close')} onClick={cancel}>
          <Close />
        </IconButton>
      </DialogTitle>
      <div className="approval-totals">
        <div>
          {t('bulk.selected')}
          <strong>{selection.length}</strong>
        </div>
        <div>
          {t('bulk.flagged')}
          <strong>{flagged.length}</strong>
        </div>
        <div>
          {t('bill.total')}
          <strong>{total}</strong>
        </div>
      </div>
      <DialogContent dividers>
        {flagged.length > 0 && (
          <Alert severity={duplicate ? 'error' : 'warning'}>
            {duplicate ? t('bulk.duplicate') : t('bulk.warning', { count: flagged.length })}
          </Alert>
        )}
        <ul className="approval-list">
          {[...flagged, ...clear].map((bill) => (
            <li key={bill.id}>
              <Initials name={bill.patient.name} />
              <div>
                <strong>{bill.patient.name}</strong>
                <small>{bill.id}</small>
                {bill.ai.riskFlags.length > 0 && <Flags ai={bill.ai} />}
              </div>
              <strong>{money(bill.total, i18n.language)}</strong>
            </li>
          ))}
        </ul>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={cancel}>
          {t('bill.cancel')}
        </Button>
        <Button variant="contained" disabled={!selection.length} onClick={confirm}>
          {t('bulk.approve', { count: selection.length })}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
