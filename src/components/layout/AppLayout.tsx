import Calendar from '@mui/icons-material/CalendarTodayOutlined'
import Receipt from '@mui/icons-material/ReceiptLongOutlined'
import Sparkles from '@mui/icons-material/AutoAwesomeOutlined'
import { Button, Container } from '@mui/material'
import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ClinicLogo } from './ClinicLogo'

const links = [
  { to: '/', label: 'bills', Icon: Receipt },
  { to: '/rules', label: 'rulesLink', Icon: Sparkles },
]

export function AppLayout() {
  const { t, i18n } = useTranslation()
  const today = new Date().toLocaleDateString(i18n.language, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return (
    <>
      <Button
        component="a"
        className="skip"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('main-content')?.focus()
        }}
      >
        {t('skip')}
      </Button>
      <header className="masthead">
        <Container className="header-inner">
          <div className="brand">
            <ClinicLogo />
            <div>
              {t('clinic.name')}
              <small>{t('clinic.type')}</small>
            </div>
          </div>
          <nav aria-label={t('navigation')}>
            {links.map(({ to, label, Icon }) => (
              <NavLink key={to} to={to} end>
                <Icon fontSize="small" />
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div className="date">
            <Calendar fontSize="inherit" />
            {today}
          </div>
        </Container>
      </header>
      <Container component="main" tabIndex={-1} id="main-content" sx={{ pt: { xs: 2, sm: 2.5 }, pb: 4 }}>
        <Outlet />
      </Container>
    </>
  )
}
