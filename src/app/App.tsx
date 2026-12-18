import { Route, Routes } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { BillsPage } from '../features/bills/BillsPage'
import { RulesPage } from '../features/rules/RulesPage'

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<BillsPage />} />
        <Route path="rules" element={<RulesPage />} />
      </Route>
    </Routes>
  )
}
