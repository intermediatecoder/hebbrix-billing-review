import { useState } from 'react'
import Schedule from '@mui/icons-material/ScheduleRounded'
import Receipt from '@mui/icons-material/ReceiptLongOutlined'
import Search from '@mui/icons-material/SearchRounded'
import Flag from '@mui/icons-material/OutlinedFlagRounded'
import Approved from '@mui/icons-material/CheckCircleOutlineRounded'
import Rejected from '@mui/icons-material/HighlightOffRounded'
import { Metric } from '../../components/common/Metric'
import { Alert, Button, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import type { Bill } from '../../api/mock-api'
import { useClinic } from '../../context/ClinicProvider'
import { ListStatus } from '../../components/common/ListStatus'
import { BulkActions } from './components/BulkActions'
import { BillList } from './components/BillList'
import { BillDialog } from './components/BillDialog'

const filters = [
  { key: 'pending', Icon: Schedule, tone: 'teal' },
  { key: 'flagged', Icon: Flag, tone: 'amber' },
  { key: 'approved', Icon: Approved, tone: 'green' },
  { key: 'rejected', Icon: Rejected, tone: 'red' },
] as const
type Filter = (typeof filters)[number]['key'] | 'all'

function normalizeSearch(value: string) {
  return value.toLowerCase().replace(/[\s()-]/g, '')
}

function matchesSearch(bill: Bill, query: string) {
  const name = normalizeSearch(bill.patient.name)
  const id = normalizeSearch(bill.id)
  const phone = normalizeSearch(bill.patient.phone ?? '')
  return name.includes(query) || id.includes(query) || phone.includes(query)
}

export function BillsPage() {
  const { bills, billNotice, dismissBillNotice } = useClinic()
  const { t } = useTranslation()
  const [filter, setFilter] = useState<Filter>('pending')
  const [search, setSearch] = useState('')
  const [reviewingBillId, setReviewingBillId] = useState<string>()
  const [selectedBillIds, setSelectedBillIds] = useState<string[]>([])

  function changeSearch(value: string) {
    setSearch(value)
    setSelectedBillIds([])
  }

  function changeFilter(next: Filter) {
    if (next === filter && !search) return
    changeSearch('')
    setFilter(next)
  }

  function toggleBillSelection(id: string) {
    setSelectedBillIds((ids) => {
      if (ids.includes(id)) return ids.filter((selectedId) => selectedId !== id)
      return [...ids, id]
    })
  }

  const page = t('bills')
  const items = bills.state.status === 'ready' ? bills.state.items : []
  const reviewingBill = items.find((bill) => bill.id === reviewingBillId)

  function getFilteredBills(key: Filter) {
    if (key === 'all') return items
    if (key === 'flagged') {
      return items.filter((bill) => bill.status === 'pending' && bill.ai.riskFlags.length > 0)
    }
    return items.filter((bill) => bill.status === key)
  }

  // Search all statuses without losing the filter to restore when the query is cleared.
  const query = normalizeSearch(search)
  const visibleBills = query
    ? items.filter((bill) => matchesSearch(bill, query))
    : getFilteredBills(filter)
  const emptyKey = query ? 'bill.empty.search' : `bill.empty.${filter}`
  return (
    <>
      <title>{t('title', { page })}</title>
      <div className="bills-heading">
        <div>
          <Typography variant="h1">{page}</Typography>
          <p className="subtitle">{t('ui.intro')}</p>
        </div>
        {items.length > 0 && (
          <label className="bill-search">
            <Search fontSize="small" />
            <input
              type="search"
              aria-label={t('bill.search')}
              placeholder={t('bill.search')}
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
            />
          </label>
        )}
      </div>
      {billNotice && (
        <Alert severity="warning" closeText={t('bill.close')} onClose={dismissBillNotice}>
          {billNotice.id} · {t(billNotice.key)}
        </Alert>
      )}
      <ListStatus resource="bills" list={bills} />
      {items.length > 0 && (
        <>
          <div className="metrics" role="group" aria-label={t('bill.filters')}>
            {filters.map(({ key, Icon, tone }) => (
              <Metric
                key={key}
                icon={<Icon />}
                tone={tone}
                active={!query && key === filter}
                onClick={() => changeFilter(key)}
                label={t('bill.' + key)}
                count={getFilteredBills(key).length}
              />
            ))}
          </div>
          <section className="queue">
            <div className="queue-head">
              <h2 aria-live="polite">
                {t(query ? 'bill.searchResults' : 'ui.' + filter)}{' '}
                <span>{visibleBills.length}</span>
              </h2>
              {query ? (
                <Button onClick={() => changeSearch('')}>{t('bill.clearSearch')}</Button>
              ) : (
                <Button onClick={() => changeFilter(filter === 'all' ? 'pending' : 'all')}>
                  {filter === 'all' ? t('ui.pending') : t('ui.show')}
                </Button>
              )}
            </div>
            <BulkActions
              items={items}
              selectedBillIds={selectedBillIds}
              clear={() => setSelectedBillIds([])}
            />
            {visibleBills.length ? (
              <BillList
                selectedBillIds={selectedBillIds}
                toggleBillSelection={toggleBillSelection}
                items={visibleBills}
                open={setReviewingBillId}
              />
            ) : (
              <div className="queue-empty" role="status">
                <span className="queue-empty-icon">{query ? <Search /> : <Receipt />}</span>
                <h3>{t(`${emptyKey}.title`)}</h3>
                <p>{t(`${emptyKey}.description`)}</p>
              </div>
            )}
          </section>
        </>
      )}
      {reviewingBill && (
        <BillDialog
          key={reviewingBill.id}
          bill={reviewingBill}
          close={() => setReviewingBillId(undefined)}
        />
      )}
    </>
  )
}
