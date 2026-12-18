import Warning from '@mui/icons-material/WarningAmberRounded'
import Copy from '@mui/icons-material/ContentCopyRounded'
import Sparkles from '@mui/icons-material/AutoAwesomeOutlined'
import { useTranslation } from 'react-i18next'
import type { Bill } from '../../../api/mock-api'

export function Status({ status }: Pick<Bill, 'status'>) {
  const { t } = useTranslation()
  const tones = { pending: 'amber', approved: 'green', rejected: 'red' }
  return <span className={'pill status ' + tones[status]}>{t('bill.' + status)}</span>
}

const styles = {
  possible_duplicate: { Icon: Copy, tone: 'red' },
  suggested_rule_used: { Icon: Sparkles, tone: 'violet' },
  high_amount: { Icon: Warning, tone: 'amber' },
  missing_info: { Icon: Warning, tone: 'amber' },
  low_confidence: { Icon: Warning, tone: 'amber' },
}
export function Flags({ ai }: Pick<Bill, 'ai'>) {
  const { t } = useTranslation()
  if (!ai.riskFlags.length) return <span className="muted">{t('bill.none')}</span>
  return (
    <div className="flags">
      {ai.riskFlags.map((flag) => {
        const { Icon, tone } = styles[flag]
        return (
          <span className={'pill ' + tone} key={flag}>
            <Icon fontSize="inherit" />
            {t('bill.' + flag)}
          </span>
        )
      })}
    </div>
  )
}
