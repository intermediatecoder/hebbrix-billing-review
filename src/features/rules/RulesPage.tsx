import { Alert, Typography } from '@mui/material'
import Sparkles from '@mui/icons-material/AutoAwesomeOutlined'
import Library from '@mui/icons-material/LibraryBooksOutlined'
import Check from '@mui/icons-material/CheckCircleOutlineRounded'
import { useTranslation } from 'react-i18next'
import { useClinic } from '../../context/ClinicProvider'
import { Metric } from '../../components/common/Metric'
import { ListStatus } from '../../components/common/ListStatus'
import { RuleCard } from './components/RuleCard'

export function RulesPage() {
  const { t } = useTranslation()
  const { rules, ruleActions } = useClinic()
  const page = t('rules')
  const items = rules.state.status === 'ready' ? rules.state.items : []
  const suggested = items.filter((rule) => rule.status === 'suggested')
  const confirmed = items.filter((rule) => rule.status === 'confirmed')
  const groups = [
    { status: 'suggested', rules: suggested },
    { status: 'confirmed', rules: confirmed },
  ]
  return (
    <>
      <title>{t('title', { page })}</title>
      <Typography variant="h1">{page}</Typography>
      <p className="subtitle">{t('ui.learned')}</p>
      {ruleActions.missingId && (
        <Alert severity="warning" closeText={t('bill.close')} onClose={ruleActions.dismissMissing}>
          {t('rule.missing', { id: ruleActions.missingId })}
        </Alert>
      )}
      <ListStatus resource="rules" list={rules} />
      {items.length > 0 && (
        <div className="metrics rule-metrics">
          <Metric tone="teal" label={t('ui.totalRules')} icon={<Library />} count={items.length} />
          <Metric
            tone="violet"
            label={t('rule.suggested')}
            icon={<Sparkles />}
            count={suggested.length}
          />
          <Metric
            tone="green"
            label={t('rule.confirmed')}
            icon={<Check />}
            count={confirmed.length}
          />
        </div>
      )}
      {groups.map(
        (group) =>
          group.rules.length > 0 && (
            <section className="rule-section" key={group.status}>
              <h2>
                {t('ui.' + group.status)} <span>{group.rules.length}</span>
              </h2>
              <div className="rule-grid">
                {group.rules.map((rule) => (
                  <RuleCard key={rule.id} rule={rule} />
                ))}
              </div>
            </section>
          ),
      )}
    </>
  )
}
