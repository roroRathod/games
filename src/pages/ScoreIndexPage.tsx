import { Link } from 'react-router-dom'
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, PlayIcon } from '../components/Icons'
import { RULE_GAMES } from '../games/registry'
import { loadHistory, loadTracker } from '../rules/scoundrel/scoreStore'

export function ScoreIndexPage() {
  const tracker = loadTracker()
  const history = loadHistory()
  const best = history.length ? Math.max(...history.map((r) => r.score)) : null
  const scoreGames = RULE_GAMES.filter((g) => g.hasScorekeeper)

  return (
    <main className="container page-main enter">
      <div style={{ marginBottom: 14 }}>
        <Link to="/" className="btn btn-sm">
          <ArrowLeftIcon size={14} />
          Games
        </Link>
      </div>

      <div className="page-header-block">
        <h1 className="page-title">Score</h1>
        <p className="page-sub">
          Track health, weapons, and finished runs in your browser while playing with a
          physical deck of cards.
        </p>
      </div>

      <section className="poster-grid" aria-label="Scorekeepers">
        {scoreGames.map((game) => (
          <article key={game.slug} className="poster-card poster-card-featured">
            <Link to={`/score/${game.slug}`} className="poster-stage" aria-label={`Open ${game.name} scorekeeper`}>
              <div className="score-preview-mock">
                <div className="score-preview-row">
                  <span className="mono text-muted" style={{ fontSize: 11 }}>
                    Current HP
                  </span>
                  <span className="mono" style={{ fontSize: 22, fontWeight: 500 }}>
                    {tracker.hp} / {tracker.maxHp}
                  </span>
                </div>
                <div className="hp-track" style={{ height: 6 }}>
                  <div
                    className={`hp-fill ${tracker.hp <= 6 ? 'hp-fill-low' : ''}`}
                    style={{ transform: `scaleX(${Math.max(0, Math.min(1, tracker.hp / tracker.maxHp))})` }}
                  />
                </div>
                <div className="score-preview-meta">
                  <span className="mono text-muted" style={{ fontSize: 11 }}>
                    Room {tracker.room} · {history.length} saved
                  </span>
                  <span className="mono text-accent" style={{ fontSize: 11 }}>
                    Best {best === null ? '—' : best}
                  </span>
                </div>
              </div>
            </Link>
            <div className="poster-body">
              <div className="poster-meta-row">
                <span className="poster-status">
                  <span className="status-dot" />
                  Saved locally
                </span>
                <span className="mono text-muted" style={{ fontSize: 12 }}>
                  {history.length} {history.length === 1 ? 'run' : 'runs'}
                </span>
              </div>
              <Link to={`/score/${game.slug}`}>
                <h2 className="poster-title">{game.name}</h2>
              </Link>
              <p className="poster-desc">
                Health counter, weapon durability tracker, one-potion-per-room guard, and
                persistent run history.
              </p>
              <div className="poster-actions-row">
                <Link to={`/score/${game.slug}`} className="btn btn-primary btn-sm">
                  Open scorekeeper
                  <ArrowRightIcon size={14} />
                </Link>
                <Link to={`/rules/${game.slug}`} className="btn btn-sm">
                  <BookOpenIcon size={14} />
                  Rules
                </Link>
                {game.hasSandbox && (
                  <Link to={`/rules/${game.slug}#sandbox`} className="btn btn-sm">
                    <PlayIcon size={14} />
                    Play room
                  </Link>
                )}
              </div>
            </div>
          </article>
        ))}

        <article className="poster-card poster-card-muted" aria-label="Poker scorekeeping coming in a later build">
          <div className="poster-stage" aria-hidden="true">
            <div className="score-preview-mock" style={{ opacity: 0.72 }}>
              <div className="score-preview-row">
                <span className="mono text-muted" style={{ fontSize: 11 }}>
                  Table pot
                </span>
                <span className="mono" style={{ fontSize: 20, fontWeight: 500 }}>
                  —
                </span>
              </div>
              <div className="score-preview-meta">
                <span className="status-chip">Chip wallet</span>
                <span className="mono text-muted" style={{ fontSize: 11 }}>
                  Later build
                </span>
              </div>
            </div>
          </div>
          <div className="poster-body">
            <div className="poster-meta-row">
              <span className="poster-status">
                <span className="status-dot status-dot-muted" />
                Coming in a later build
              </span>
            </div>
            <h2 className="poster-title">Poker</h2>
            <p className="poster-desc">
              Real-time scorekeeping and phone-wallet rooms are planned for a later build.
            </p>
            <div className="poster-actions-row">
              <Link to="/rules/poker" className="btn btn-sm">
                <BookOpenIcon size={14} />
                Open rules
              </Link>
            </div>
          </div>
        </article>
      </section>
    </main>
  )
}
