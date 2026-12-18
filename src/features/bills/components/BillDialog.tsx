import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Stack,
  TextField,
  Alert,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Close from '@mui/icons-material/Close'
import Check from '@mui/icons-material/CheckRounded'
import Edit from '@mui/icons-material/EditOutlined'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { approveBill, rejectBill, type Bill } from '../../../api/mock-api'
import { useBillSave } from '../hooks/useBillSave'
import { BillDetails } from './BillDetails'
import { Initials } from './Initials'
import { BillEditor } from './BillEditor'
import { Status } from './BillIndicators'
import './billDetails.css'

type Mode = 'review' | 'edit' | 'reject'
export function BillDialog({ bill, close }: { bill: Bill; close: () => void }) {
  const { t } = useTranslation()
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'))
  const [mode, setMode] = useState<Mode>('review')
  const { save, saving, isDisabled, message, canRetry, clearError } = useBillSave(bill.id)
  const pending = bill.status === 'pending'
  const rejecting = pending && mode === 'reject'
  const showCloseButton = !saving && !rejecting
  const showRejectActions = !saving && rejecting
  const showReviewActions = !saving && pending && mode === 'review'
  const { patient } = bill
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ reason: string }>()
  const { ref, ...input } = register('reason', { validate: (text) => !!text.trim() })

  function changeMode(next: Mode) {
    clearError()
    setMode(next)
  }
  const reject = handleSubmit(({ reason }) => save(() => rejectBill(bill.id, reason.trim())))
  if (mode === 'edit' && pending)
    return <BillEditor bill={bill} onClose={() => changeMode('review')} />
  return (
    <Dialog
      className="bill-drawer"
      open
      fullScreen={mobile}
      fullWidth
      maxWidth="sm"
      aria-labelledby="bill-title"
      onClose={saving ? undefined : close}
    >
      <DialogTitle>
        <Initials name={patient.name} />
        <span className="bill-identity" id="bill-title">
          {patient.name}
          <small>
            {bill.id} · {t('bill.age', { age: patient.age })}
          </small>
        </span>
        <span className="bill-header-status" aria-live="polite">
          <Status status={bill.status} />
        </span>
        <IconButton
          aria-label={t('bill.closeDetails')}
          disabled={saving}
          onClick={close}
          sx={{ width: 44, height: 44 }}
        >
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <BillDetails bill={bill} />
      </DialogContent>
      {rejecting && (
        <Stack component="form" id="reject-bill" noValidate sx={{ px: 3, pt: 2 }} onSubmit={reject}>
          <TextField
            {...input}
            inputRef={ref}
            autoFocus
            required
            multiline
            maxRows={3}
            label={t('bill.reason')}
            disabled={saving}
            error={!!errors.reason}
            helperText={errors.reason && t('bill.required')}
          />
        </Stack>
      )}

      {message && <Alert severity="error">{t(message)}</Alert>}
      <DialogActions disableSpacing sx={{ gap: 1 }}>
        {saving && <Typography role="status">{t('bill.saving')}</Typography>}
        {showCloseButton && <Button onClick={close}>{t('bill.close')}</Button>}
        {showRejectActions && (
          <>
            <Button onClick={() => changeMode('review')}>{t('bill.cancel')}</Button>
            <Button
              form="reject-bill"
              type="submit"
              color="error"
              variant="contained"
              disabled={isDisabled}
            >
              {t(canRetry ? 'retry' : 'bill.submit')}
            </Button>
          </>
        )}
        {showReviewActions && (
          <>
            <Button startIcon={<Edit />} disabled={isDisabled} onClick={() => changeMode('edit')}>
              {t('edit.title')}
            </Button>
            <Button disabled={isDisabled} color="error" onClick={() => changeMode('reject')}>
              {t('bill.reject')}
            </Button>
            <Button
              disabled={isDisabled}
              variant="contained"
              startIcon={canRetry ? undefined : <Check />}
              onClick={() => save(() => approveBill(bill.id))}
            >
              {t(canRetry ? 'retry' : 'bill.approve')}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}
