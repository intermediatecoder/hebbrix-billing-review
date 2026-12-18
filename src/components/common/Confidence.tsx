import { LinearProgress } from '@mui/material'
import { useTranslation } from 'react-i18next'

export function Confidence({ value }: { value: number }) {
  const { t, i18n } = useTranslation()
  return (
    <div className="confidence">
      <LinearProgress variant="determinate" aria-label={t('bill.confidence')} value={value * 100} />
      {value.toLocaleString(i18n.language, { style: 'percent' })}
    </div>
  )
}
