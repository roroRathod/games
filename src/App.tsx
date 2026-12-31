import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { SiteHeader } from './components/SiteHeader'
import { HomePage } from './pages/HomePage'
import { RulesIndexPage } from './pages/RulesIndexPage'
import { ScoundrelPage } from './rules/scoundrel/ScoundrelPage'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <span>roro. Games — built with the financial-dashboard design system</span>
        <span className="mono" style={{ fontSize: 12 }}>
          Scoundrel © Zach Gage &amp; Kurt Bieg
        </span>
      </div>
    </footer>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter basename="/games">
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100dvh' }}>
          <SiteHeader />
          <div style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/rules" element={<RulesIndexPage />} />
              <Route path="/rules/" element={<RulesIndexPage />} />
              <Route path="/rules/scoundrel" element={<ScoundrelPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          <SiteFooter />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
