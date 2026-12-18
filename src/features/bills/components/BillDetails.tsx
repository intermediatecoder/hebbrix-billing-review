import Sparkles from '@mui/icons-material/AutoAwesomeOutlined'
import Phone from '@mui/icons-material/PhoneOutlined'
import Calendar from '@mui/icons-material/CalendarTodayOutlined'
import Doctor from '@mui/icons-material/MedicalServicesOutlined'
import Payment from '@mui/icons-material/AccountBalanceWalletOutlined'
import { Alert } from '@mui/material'
import type { Bill } from '../../../api/mock-api'
import { useTranslation } from 'react-i18next'
import { money, visitDate } from '../../../utils/format'
import { Confidence } from '../../../components/common/Confidence'
import { Flags } from './BillIndicators'
import { lineAmount } from '../draft'

export function BillDetails({ bill }: { bill: Bill }) {
  const { t, i18n } = useTranslation()
  const { patient, ai } = bill
  const amount = (value: number) => money(value, i18n.language)
  const date = (value: string) => visitDate(value, i18n.language)

  return (
    <div className="bill-details">
      {bill.rejectReason && (
        <Alert severity="error">
          {t('bill.reason')} · {bill.rejectReason}
        </Alert>
      )}
      <dl className="visit-info">
        <div>
          <dt>
            <Phone />
            {t('bill.phone')}
          </dt>
          <dd>{patient.phone ?? t('bill.noPhone')}</dd>
        </div>
        <div>
          <dt>
            <Payment />
            {t('bill.payment')}
          </dt>
          <dd>{t('bill.' + bill.paymentMode)}</dd>
        </div>
        <div>
          <dt>
            <Doctor />
            {t('bill.doctor')}
          </dt>
          <dd>{bill.doctor}</dd>
        </div>
        <div>
          <dt>
            <Calendar />
            {t('bill.visit')}
          </dt>
          <dd>
            {date(bill.visitDate)} · {t('bill.' + bill.visitType)}
            {bill.previousVisitDate && (
              <small>{t('bill.previous', { date: date(bill.previousVisitDate) })}</small>
            )}
          </dd>
        </div>
      </dl>

      <section className="ai-note violet">
        <div className="ai-heading">
          <h3>
            <Sparkles fontSize="small" />
            {t('bill.summary')}
          </h3>
          <div className="note-confidence">
            {t('bill.confidence')}
            <Confidence value={ai.confidence} />
          </div>
        </div>
        {ai.riskFlags.length > 0 && <Flags ai={ai} />}
        <p>{ai.summary}</p>
        {!!ai.appliedRuleIds.length && (
          <small>{t('bill.rules', { ids: ai.appliedRuleIds.join(', ') })}</small>
        )}
      </section>

      <section>
        <h3>{t('bill.charges')}</h3>
        <dl className="charge-list">
          {bill.lines.map((line) => (
            <div key={line.id}>
              <dt>
                {line.description}
                <small>
                  {line.quantity} × {amount(line.unitPrice)}
                </small>
              </dt>
              <dd>{amount(lineAmount(line))}</dd>
            </div>
          ))}
          <div className="charge-summary">
            <dt>{t('bill.subtotal')}</dt>
            <dd>{amount(bill.total + bill.discount)}</dd>
          </div>
          <div className="charge-summary">
            <dt>{t('bill.discount')}</dt>
            <dd>{amount(bill.discount ? -bill.discount : 0)}</dd>
          </div>
          <div className="charge-total">
            <dt>{t('bill.total')}</dt>
            <dd>{amount(bill.total)}</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
