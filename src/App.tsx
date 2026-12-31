import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { SiteHeader } from './components/SiteHeader'
import { HomePage } from './pages/HomePage'
import { RulesIndexPage } from './pages/RulesIndexPage'
import { ScoreIndexPage } from './pages/ScoreIndexPage'
import { ScoundrelPage } from './rules/scoundrel/ScoundrelPage'
import { ScoundrelScorePage } from './rules/scoundrel/ScoundrelScorePage'
import { PokerPage } from './rules/poker/PokerPage'

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <span>roro. Games</span>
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
              <Route path="/rules/poker" element={<PokerPage />} />
              <Route path="/score" element={<ScoreIndexPage />} />
              <Route path="/score/" element={<ScoreIndexPage />} />
              <Route path="/score/scoundrel" element={<ScoundrelScorePage />} />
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
