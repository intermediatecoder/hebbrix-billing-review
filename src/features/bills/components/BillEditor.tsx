import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import Add from '@mui/icons-material/Add'
import Close from '@mui/icons-material/Close'
import type { Bill } from '../../../api/mock-api'
import { useBillEditor } from '../hooks/useBillEditor'
import { money } from '../../../utils/format'
import { BillLineRow } from './BillLineRow'
import { Status } from './BillIndicators'
import './invoice.css'

export function BillEditor({ bill, onClose }: { bill: Bill; onClose: () => void }) {
  const { t, i18n } = useTranslation()
  const mobile = useMediaQuery(useTheme().breakpoints.down('sm'))
  const [discarding, setDiscarding] = useState(false)
  const { fields, register, remove, addLine, isDirty, submit, lines, submission, summary } =
    useBillEditor(bill, onClose)
  const { saving, isDisabled, message, canRetry } = submission
  const saveLabel = canRetry ? 'edit.retry' : 'edit.save'
  const { errors, subtotal, total, valid, discountError } = summary
  const { ref, ...discount } = register('discount', { valueAsNumber: true })
  const format = (amount: number | null) => (amount === null ? '—' : money(amount, i18n.language))
  function requestClose() {
    if (saving) return
    if (isDirty) setDiscarding(true)
    else onClose()
  }

  return (
    <>
      <Dialog
        className="editor"
        open
        fullWidth
        maxWidth="md"
        fullScreen={mobile}
        aria-labelledby="edit-title"
        onClose={requestClose}
      >
        <DialogTitle id="edit-title" className="workflow-title">
          <div>
            {t('edit.title')}
            <small>
              {bill.id} · {bill.patient.name}
            </small>
          </div>
          <Status status={bill.status} />
          <IconButton aria-label={t('bill.close')} disabled={saving} onClick={requestClose}>
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <form id="edit" noValidate onSubmit={submit}>
            <div className="item-toolbar">
              <strong>{t('edit.items', { count: fields.length })}</strong>
              <Button disabled={saving} startIcon={<Add />} onClick={addLine}>
                {t('edit.add')}
              </Button>
            </div>
            {fields.map((field, index) => (
              <BillLineRow
                key={field.rowKey}
                index={index}
                line={lines[index]}
                errors={errors[index]}
                register={register}
                saving={saving}
                onRemove={fields.length > 1 ? () => remove(index) : undefined}
              />
            ))}
            <div className="invoice-summary">
              <div className="summary-value">
                <span>{t('bill.subtotal')}</span>
                <strong>{format(subtotal)}</strong>
              </div>
              <TextField
                {...discount}
                inputRef={ref}
                size="small"
                type="number"
                label={t('edit.discount')}
                disabled={saving}
                error={!!discountError}
                helperText={discountError && t(discountError, { amount: format(subtotal) })}
                slotProps={{
                  htmlInput: { min: 0, inputMode: 'numeric' },
                  input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
                }}
              />
              <div className="summary-value net-amount" aria-live="polite">
                <span>{t('edit.net')}</span>
                <strong>{format(total)}</strong>
              </div>
            </div>
            {total !== null && total !== bill.total && (
              <div className="saved-comparison">
                <span>
                  {t('edit.original')} <b>{format(bill.total)}</b>
                </span>
                <span>
                  {t('edit.difference')}{' '}
                  <b>
                    {total > bill.total ? '+' : ''}
                    {format(total - bill.total)}
                  </b>
                </span>
              </div>
            )}
          </form>
        </DialogContent>
        {message && !saving && (
          <Alert severity="error">{t(canRetry ? 'edit.failed' : message)}</Alert>
        )}
        <DialogActions disableSpacing>
          <p className="edit-note">{t('edit.note')}</p>
          <Button disabled={saving} onClick={requestClose}>
            {t('bill.cancel')}
          </Button>
          <Button type="submit" form="edit" variant="contained" disabled={!valid || isDisabled}>
            {t(saving ? 'bill.saving' : saveLabel)}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={discarding}
        onClose={() => setDiscarding(false)}
        aria-labelledby="discard-title"
      >
        <DialogTitle id="discard-title">{t('edit.discardTitle')}</DialogTitle>
        <DialogContent>{t('edit.discardBody', { id: bill.id })}</DialogContent>
        <DialogActions>
          <Button autoFocus onClick={() => setDiscarding(false)}>
            {t('edit.keep')}
          </Button>
          <Button color="error" variant="contained" onClick={onClose}>
            {t('edit.discard')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}
