import type { Bill, BillLine } from '../../api/mock-api'

export type Draft = Pick<Bill, 'lines' | 'discount'>

export function lineAmount(line: BillLine) {
  return line.quantity * line.unitPrice
}

function numberError(value: number, field: 'quantity' | 'amount') {
  if (!Number.isInteger(value)) return 'edit.whole'
  if (field === 'quantity' && value < 1) return 'edit.quantity'
  if (value < 0) return 'edit.positive'
}

export type LineErrors = ReturnType<typeof validateLine>

function validateLine(line: BillLine) {
  return {
    description: line.description.trim() ? undefined : 'edit.description',
    quantity: numberError(line.quantity, 'quantity'),
    unitPrice: numberError(line.unitPrice, 'amount'),
  }
}

export function calculateDraft({ lines, discount }: Draft) {
  const errors = lines.map(validateLine)
  const subtotal = lines.reduce((sum, line) => sum + lineAmount(line), 0)
  const amountsValid = errors.every((error) => !error.quantity && !error.unitPrice)
  const discountError =
    numberError(discount, 'amount') ??
    (amountsValid && discount > subtotal ? 'edit.limit' : undefined)
  const valid =
    lines.length > 0 &&
    amountsValid &&
    !discountError &&
    errors.every((error) => !error.description)
  return {
    errors,
    discountError,
    valid,
    subtotal: amountsValid ? subtotal : null,
    total: amountsValid && !discountError ? subtotal - discount : null,
  }
}
