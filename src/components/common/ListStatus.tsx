import { Skeleton, Alert, Button, LinearProgress, Typography } from '@mui/material'
import { useTranslation } from 'react-i18next'
import type { useList } from '../../hooks/useList'

interface Props {
  resource: 'bills' | 'rules'
  list: Pick<ReturnType<typeof useList>, 'state' | 'retry'>
}

export function ListStatus({ resource, list: { state, retry } }: Props) {
  const { t } = useTranslation()
  const key = `lists.${resource}`
  if (state.status === 'loading') {
    return (
      <div className="loading">
        <LinearProgress aria-label={t(key + '.loading')} />
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} variant="rounded" height={resource === 'rules' ? 145 : 78} />
        ))}
      </div>
    )
  }
  if (state.status === 'error') {
    return (
      <Alert
        severity="error"
        sx={{ mt: 2 }}
        action={
          state.retryable && (
            <Button color="inherit" onClick={retry}>
              {t('retry')}
            </Button>
          )
        }
      >
        {t(`${key}.error`)}
      </Alert>
    )
  }
  const count = state.items.length
  return (
    <Typography
      role="status"
      color="text.secondary"
      className={count ? 'visually-hidden' : undefined}
      sx={{ my: count ? 0 : 4, textAlign: 'center' }}
    >
      {count ? t(`${key}.count`, { count }) : t(`${key}.empty`)}
    </Typography>
  )
}
