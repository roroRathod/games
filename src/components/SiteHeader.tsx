import { Link, useLocation } from 'react-router-dom'
import { RoroLogo } from './RoroLogo'
import { MoonIcon, SunIcon } from './Icons'
import { useTheme } from '../context/ThemeContext'
import { RULE_GAMES } from '../games/registry'

export function SiteHeader() {
  const { theme, toggleTheme } = useTheme()
  const { pathname } = useLocation()

  const isRulesIndex = pathname === '/rules' || pathname === '/rules/'
  const isScoreIndex = pathname === '/score' || pathname === '/score/'
  const ruleGame = RULE_GAMES.find((g) => pathname.startsWith(`/rules/${g.slug}`))
  const scoreGame = RULE_GAMES.find((g) => pathname.startsWith(`/score/${g.slug}`))

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <div className="header-left">
          <Link to="/" aria-label="roro Games home">
            <RoroLogo />
          </Link>
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumbs-sep">/</span>
            {pathname === '/' ? (
              <span className="crumbs-current">Games</span>
            ) : (
              <Link to="/">Games</Link>
            )}
            {(isRulesIndex || ruleGame) && (
              <>
                <span className="crumbs-sep">/</span>
                {isRulesIndex ? (
                  <span className="crumbs-current">Rules</span>
                ) : (
                  <Link to="/rules/">Rules</Link>
                )}
              </>
            )}
            {(isScoreIndex || scoreGame) && (
              <>
                <span className="crumbs-sep">/</span>
                {isScoreIndex ? (
                  <span className="crumbs-current">Score</span>
                ) : (
                  <Link to="/score/">Score</Link>
                )}
              </>
            )}
            {(ruleGame || scoreGame) && (
              <>
                <span className="crumbs-sep">/</span>
                <span className="crumbs-current">
                  {(ruleGame || scoreGame)?.name}
                </span>
              </>
            )}
          </nav>
        </div>

        <div className="header-right">
          <nav className="header-nav hide-mobile" aria-label="Primary">
            <Link
              to="/rules/"
              className={`header-nav-link ${
                isRulesIndex || ruleGame ? 'header-nav-link-active' : ''
              }`}
            >
              Rules
            </Link>
            <Link
              to="/score/"
              className={`header-nav-link ${
                isScoreIndex || scoreGame ? 'header-nav-link-active' : ''
              }`}
            >
              Score
            </Link>
          </nav>
          <button
            type="button"
            className="btn btn-icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          >
            {theme === 'dark' ? <SunIcon size={16} /> : <MoonIcon size={16} />}
          </button>
        </div>
      </div>
    </header>
  )
}
