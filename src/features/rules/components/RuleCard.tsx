import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Paper,
  Stack,
  Typography,
} from '@mui/material'
import { useTranslation } from 'react-i18next'
import type { LearnedRule } from '../../../api/mock-api'
import { useClinic } from '../../../context/ClinicProvider'
import { useSaveGuard } from '../../../context/SaveProvider'
import { Confidence } from '../../../components/common/Confidence'
import { visitDate } from '../../../utils/format'

export function RuleCard({ rule }: { rule: LearnedRule }) {
  const { ruleActions } = useClinic()
  const { t, i18n } = useTranslation()
  const { isSaving } = useSaveGuard()
  const [confirming, setConfirming] = useState(false)
  const failure = ruleActions.failures[rule.id]
  const { id, learnedFrom: source } = rule
  const busy = isSaving(id)
  const confirmed = rule.status === 'confirmed'

  return (
    <Paper
      className="rule-card"
      component="article"
      aria-label={id}
      variant="outlined"
      sx={{ p: { xs: 2, sm: 3 } }}
    >
      <Stack spacing={1.5}>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
          <strong>{id}</strong>
          <span className={'pill status ' + (confirmed ? 'green' : 'violet')}>
            {t('rule.' + rule.status)}
          </span>
        </Stack>
        <Typography className="rule-heading" variant="h6" component="h3">
          {rule.text}
        </Typography>
        <Stack direction="row" sx={{ gap: 2, flexWrap: 'wrap' }}>
          <Typography>{t('bill.confidence')}</Typography>
          <Confidence value={rule.confidence} />
        </Stack>
        <div className="rule-meta">
          <Typography>
            {t('rule.source', { name: source.correctedBy, count: source.correctionCount })}
          </Typography>
          <div>
            {t('ui.examples')}{' '}
            {source.exampleBillIds.map((example) => (
              <span key={example}>{example}</span>
            ))}
          </div>
          <Typography>
            {t('rule.dates', {
              first: visitDate(source.firstSeen, i18n.language),
              last: visitDate(source.lastSeen, i18n.language),
            })}
          </Typography>
          <Typography>{t('rule.applied', { count: rule.timesApplied })}</Typography>
        </div>
        {failure && (
          <Alert severity="error">
            {t(failure.retryable ? 'rule.failed' : 'rule.unavailable', { id })}
            {failure.retryable && (
              <Button onClick={() => ruleActions.save(id, failure.action)}>
                {t('retry')} · {t('rule.' + failure.action)}
              </Button>
            )}
          </Alert>
        )}
        {busy ? (
          <Typography role="status">{t('bill.saving')}</Typography>
        ) : (
          <Stack className="actions" sx={{ gap: 1, flexWrap: 'wrap' }}>
            {!confirmed && (
              <Button
                aria-label={t('rule.action', { action: t('rule.confirm'), id })}
                variant="contained"
                disabled={failure?.action === 'confirm'}
                onClick={() => ruleActions.save(id, 'confirm')}
              >
                {t('rule.confirm')}
              </Button>
            )}
            <Button
              aria-label={t('rule.action', { action: t('rule.remove'), id })}
              color="error"
              disabled={failure?.action === 'remove'}
              onClick={() => setConfirming(true)}
            >
              {t('rule.remove')}
            </Button>
          </Stack>
        )}
      </Stack>
      <Dialog open={confirming} onClose={() => setConfirming(false)} aria-labelledby="remove-title">
        <DialogTitle id="remove-title">{t('rule.question', { id })}</DialogTitle>
        <DialogContent>{rule.text}</DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)}>{t('bill.cancel')}</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setConfirming(false)
              void ruleActions.save(id, 'remove')
            }}
          >
            {t('rule.remove')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  )
}
