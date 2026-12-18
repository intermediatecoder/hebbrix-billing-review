import { useEffect, useRef } from 'react'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import { editBill, type Bill } from '../../../api/mock-api'
import { calculateDraft, type Draft } from '../draft'
import { useBillSave } from './useBillSave'

export function useBillEditor(bill: Bill, onSaved: () => void) {
  const submission = useBillSave(bill.id)
  const nextLine = useRef(bill.lines.length)
  const {
    control,
    register,
    handleSubmit,
    formState: { isDirty },
  } = useForm<Draft>({
    defaultValues: { lines: bill.lines, discount: bill.discount },
  })
  useEffect(() => {
    if (!isDirty) return
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = true
    }
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [isDirty])

  const { fields, append, remove } = useFieldArray({ control, name: 'lines', keyName: 'rowKey' })
  const lines = useWatch({ control, name: 'lines' })
  const discountValue = useWatch({ control, name: 'discount' })
  const draft = {
    lines: fields.map((field, index) => lines[index] ?? field),
    discount: discountValue,
  }

  function generateLineId() {
    if (crypto.randomUUID) return crypto.randomUUID()
    nextLine.current += 1
    return `${bill.id}-${Date.now()}-${nextLine.current}`
  }

  function addLine() {
    append({ id: generateLineId(), description: '', quantity: 1, unitPrice: 0 })
  }

  const submit = handleSubmit(async (values) => {
    if (submission.isDisabled || !calculateDraft(values).valid) return
    const success = await submission.save(() => editBill(bill.id, values))
    if (success) onSaved()
  })
  return {
    fields,
    register,
    remove,
    addLine,
    isDirty,
    submit,
    submission,
    lines: draft.lines,
    summary: calculateDraft(draft),
  }
}
