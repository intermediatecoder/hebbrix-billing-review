import { IconButton, InputAdornment, TextField, Tooltip } from '@mui/material'
import DeleteOutline from '@mui/icons-material/DeleteOutlineRounded'
import { useTranslation } from 'react-i18next'
import type { UseFormRegister } from 'react-hook-form'
import type { BillLine } from '../../../api/mock-api'
import { money } from '../../../utils/format'
import { lineAmount, type Draft, type LineErrors } from '../draft'

interface Props {
  index: number
  line: BillLine
  errors: LineErrors
  register: UseFormRegister<Draft>
  saving: boolean
  onRemove?: () => void
}

export function BillLineRow({ index, line, errors, register, saving, onRemove }: Props) {
  const { t, i18n } = useTranslation()
  const number = index + 1
  const remove = t('edit.remove', { number })
  const { ref: descriptionRef, ...description } = register(`lines.${index}.description`)
  const { ref: quantityRef, ...quantity } = register(`lines.${index}.quantity`, {
    valueAsNumber: true,
  })
  const { ref: priceRef, ...price } = register(`lines.${index}.unitPrice`, { valueAsNumber: true })
  return (
    <div className="invoice-row" role="group" aria-label={t('edit.line', { number })}>
      <TextField
        className="description"
        size="small"
        label={t('edit.desc')}
        disabled={saving}
        {...description}
        inputRef={descriptionRef}
        error={!!errors.description}
        helperText={errors.description && t(errors.description)}
      />
      <TextField
        size="small"
        label={t('edit.qty')}
        disabled={saving}
        type="number"
        {...quantity}
        inputRef={quantityRef}
        error={!!errors.quantity}
        helperText={errors.quantity && t(errors.quantity)}
        slotProps={{ htmlInput: { min: 1, inputMode: 'numeric' } }}
      />
      <TextField
        size="small"
        label={t('edit.price')}
        disabled={saving}
        type="number"
        {...price}
        inputRef={priceRef}
        error={!!errors.unitPrice}
        helperText={errors.unitPrice && t(errors.unitPrice)}
        slotProps={{
          htmlInput: { min: 0, inputMode: 'numeric' },
          input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> },
        }}
      />
      <div className="line-amount">
        <span>{t('ui.line')}</span>
        <strong>
          {errors.quantity || errors.unitPrice ? '—' : money(lineAmount(line), i18n.language)}
        </strong>
      </div>
      <Tooltip title={remove}>
        <span className="remove-line">
          <IconButton aria-label={remove} disabled={!onRemove || saving} onClick={onRemove}>
            <DeleteOutline />
          </IconButton>
        </span>
      </Tooltip>
    </div>
  )
}
