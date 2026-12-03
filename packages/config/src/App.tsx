import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { CatalogPage } from './pages/CatalogPage'
import { IntentsPage } from './pages/IntentsPage'
import { BrandingPage } from './pages/BrandingPage'
import { HandoffPage } from './pages/HandoffPage'
import { AnalyticsPage } from './pages/AnalyticsPage'

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/intents" element={<IntentsPage />} />
        <Route path="/branding" element={<BrandingPage />} />
        <Route path="/handoff" element={<HandoffPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
      </Routes>
    </Layout>
  )
}
