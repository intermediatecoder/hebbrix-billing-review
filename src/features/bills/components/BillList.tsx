import Arrow from '@mui/icons-material/ArrowForwardRounded'
import { Initials } from './Initials'
import { useSaveGuard } from '../../../context/SaveProvider'
import {
  Button,
  Checkbox,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import type { Bill } from '../../../api/mock-api'
import { Confidence } from '../../../components/common/Confidence'
import { Flags, Status } from './BillIndicators'
import { money } from '../../../utils/format'

interface Props {
  selectedBillIds: string[]
  toggleBillSelection: (id: string) => void
  items: Bill[]
  open: (id: string) => void
}

export function BillList({ items, open, selectedBillIds, toggleBillSelection }: Props) {
  const desktop = useMediaQuery(useTheme().breakpoints.up('md'))
  const rows = items.map((bill) => (
    <BillEntry
      key={bill.id}
      bill={bill}
      desktop={desktop}
      selected={selectedBillIds.includes(bill.id)}
      onToggle={() => toggleBillSelection(bill.id)}
      onOpen={() => open(bill.id)}
    />
  ))
  if (!desktop) return <Stack spacing={2}>{rows}</Stack>
  return <BillTable>{rows}</BillTable>
}

interface EntryProps {
  bill: Bill
  desktop: boolean
  selected: boolean
  onToggle: () => void
  onOpen: () => void
}
function BillEntry({ bill, desktop, selected, onToggle, onOpen }: EntryProps) {
  const { isSaving } = useSaveGuard()
  const { t, i18n } = useTranslation()
  const isPending = bill.status === 'pending'
  const select = isPending && (
    <Checkbox
      checked={selected}
      slotProps={{ input: { 'aria-label': t('bulk.select', { id: bill.id }) } }}
      disabled={isSaving(bill.id)}
      onChange={onToggle}
    />
  )
  const action = t(isPending ? 'bill.review' : 'bill.view')
  const patient = (
    <div className="patient">
      <Initials name={bill.patient.name} />
      <div>
        <Typography sx={{ fontWeight: 620, lineHeight: 1.45 }}>{bill.patient.name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {bill.id}
        </Typography>
      </div>
    </div>
  )
  const visit = (
    <>
      <Typography title={bill.doctor}>{bill.doctor.split(' (')[0]}</Typography>
      <Typography variant="body2" color="text.secondary">
        {t('bill.' + bill.visitType)}
      </Typography>
    </>
  )
  const total = <strong>{money(bill.total, i18n.language)}</strong>
  const button = (
    <Button
      className="review"
      endIcon={<Arrow />}
      disabled={isSaving(bill.id)}
      variant="outlined"
      onClick={onOpen}
      aria-label={t('bill.open', { action, id: bill.id, name: bill.patient.name })}
    >
      {isSaving(bill.id) ? t('bill.saving') : action}
    </Button>
  )
  if (!desktop)
    return (
      <Paper
        className="bill-card"
        component="article"
        aria-label={bill.patient.name}
        key={bill.id}
        variant="outlined"
        sx={{ p: 2 }}
      >
        <Stack spacing={1.5}>
          <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
            {select}
            {patient}
            {total}
          </Stack>
          <div>{visit}</div>
          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            <Status status={bill.status} />
            <Flags ai={bill.ai} />
          </Stack>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 2 }}>
            {t('bill.confidence')}
            <Confidence value={bill.ai.confidence} />
          </Stack>
          {button}
        </Stack>
      </Paper>
    )
  return (
    <TableRow key={bill.id} hover selected={selected && isPending}>
      <TableCell component="th" scope="row">
        <Stack direction="row" sx={{ alignItems: 'center' }}>
          {select}
          {patient}
        </Stack>
      </TableCell>
      <TableCell>{visit}</TableCell>
      <TableCell>{total}</TableCell>
      <TableCell>
        <Confidence value={bill.ai.confidence} />
      </TableCell>
      <TableCell>
        <Flags ai={bill.ai} />
      </TableCell>
      <TableCell>
        <Status status={bill.status} />
      </TableCell>
      <TableCell>{button}</TableCell>
    </TableRow>
  )
}
function BillTable({ children }: React.PropsWithChildren) {
  const { t } = useTranslation()
  return (
    <Table stickyHeader aria-label={t('bills')} sx={{ '& th, & td': { px: 1.5 } }}>
      <TableHead>
        <TableRow>
          {['patient', 'visit', 'total', 'confidence', 'warnings', 'status', 'action'].map(
            (key) => (
              <TableCell key={key}>{t('bill.' + key)}</TableCell>
            ),
          )}
        </TableRow>
      </TableHead>
      <TableBody>{children}</TableBody>
    </Table>
  )
}
