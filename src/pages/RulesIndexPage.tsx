import { Link } from 'react-router-dom'
import { ArrowLeftIcon, ArrowRightIcon, PlayIcon, ScoreIcon } from '../components/Icons'
import { CardData, PlayingCard } from '../components/PlayingCard'
import { RULE_GAMES } from '../games/registry'

const CARD_FANS: Record<string, CardData[]> = {
  scoundrel: [
    { id: 'ri-s10', suit: 'spades', value: 10 },
    { id: 'ri-d6', suit: 'diamonds', value: 6 },
    { id: 'ri-h5', suit: 'hearts', value: 5 },
    { id: 'ri-cq', suit: 'clubs', value: 12 },
  ],
  poker: [
    { id: 'pk-sa', suit: 'spades', value: 14 },
    { id: 'pk-sk', suit: 'spades', value: 13 },
    { id: 'pk-sq', suit: 'spades', value: 12 },
    { id: 'pk-sj', suit: 'spades', value: 11 },
  ],
}

export function RulesIndexPage() {
  return (
    <main className="container page-main enter">
      <div style={{ marginBottom: 14 }}>
        <Link to="/" className="btn btn-sm">
          <ArrowLeftIcon size={14} />
          Games
        </Link>
      </div>

      <div className="page-header-block">
        <h1 className="page-title">Rules</h1>
        <p className="page-sub">
          Pick a game below to open its interactive rulebook.
        </p>
      </div>

      <section className="poster-grid" aria-label="Game rulebooks">
        {RULE_GAMES.map((game) => {
          const fan = CARD_FANS[game.slug] ?? CARD_FANS.scoundrel
          return (
            <article key={game.slug} className="poster-card poster-card-featured">
              <Link
                to={`/rules/${game.slug}`}
                className="poster-stage"
                aria-label={`Open ${game.name} rules`}
              >
                <div className="card-fan">
                  {fan.map((card, i) => (
                    <div
                      key={card.id}
                      className={`card-fan-item card-fan-item-${i}`}
                      style={{ zIndex: i }}
                    >
                      <PlayingCard card={card} showRole={game.slug === 'scoundrel'} />
                    </div>
                  ))}
                </div>
              </Link>
              <div className="poster-body">
                <div className="poster-meta-row">
                  <span className="poster-status">
                    <span className="status-dot" />
                    {game.players} · {game.deck}
                  </span>
                  <span className="mono text-muted" style={{ fontSize: 12 }}>
                    {game.duration}
                  </span>
                </div>
                <Link to={`/rules/${game.slug}`}>
                  <h2 className="poster-title">{game.name}</h2>
                </Link>
                <p className="poster-desc">{game.subtitle}</p>
                <div className="poster-actions-row">
                  <Link to={`/rules/${game.slug}`} className="btn btn-primary btn-sm">
                    Open rules
                    <ArrowRightIcon size={14} />
                  </Link>
                  {game.hasSandbox && (
                    <Link to={`/rules/${game.slug}#sandbox`} className="btn btn-sm">
                      <PlayIcon size={14} />
                      Play room
                    </Link>
                  )}
                  {game.hasScorekeeper && (
                    <Link to={`/score/${game.slug}`} className="btn btn-sm">
                      <ScoreIcon size={14} />
                      Keep score
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
