import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon } from '../components/Icons'
import { CardData, PlayingCard } from '../components/PlayingCard'
import { RULE_GAMES } from '../games/registry'

const SCOUNDREL_FAN: CardData[] = [
  { id: 'ri-s10', suit: 'spades', value: 10 },
  { id: 'ri-d6', suit: 'diamonds', value: 6 },
  { id: 'ri-h5', suit: 'hearts', value: 5 },
  { id: 'ri-cq', suit: 'clubs', value: 12 },
]

export function RulesIndexPage() {
  const navigate = useNavigate()

  return (
    <main className="container page-main enter">
      <div style={{ marginBottom: 20 }}>
        <Link to="/" className="btn btn-sm">
          <ArrowLeftIcon size={14} />
          Games
        </Link>
      </div>

      <div className="page-header-block">
        <h1 className="page-title">Rules</h1>
        <p className="page-sub">
          Pick a game below to open its interactive rulebook. Every new game added to the
          registry appears here automatically.
        </p>
      </div>

      <section className="poster-grid" aria-label="Game rulebooks">
        {RULE_GAMES.map((game) => (
          <button
            key={game.slug}
            type="button"
            className="poster-card poster-card-featured"
            onClick={() => navigate(`/rules/${game.slug}`)}
          >
            <div className="poster-stage" aria-hidden="true">
              <div className="card-fan">
                {SCOUNDREL_FAN.map((card, i) => (
                  <div
                    key={card.id}
                    className={`card-fan-item card-fan-item-${i}`}
                    style={{ zIndex: i }}
                  >
                    <PlayingCard card={card} showRole />
                  </div>
                ))}
              </div>
            </div>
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
              <h2 className="poster-title">{game.name}</h2>
              <p className="poster-desc">{game.subtitle}</p>
              <div className="poster-footer">
                <span>Open rulebook</span>
                <ArrowRightIcon size={16} />
              </div>
            </div>
          </button>
        ))}

        {/* Placeholder slot for future games */}
        <div
          className="poster-card poster-card-muted"
          style={{ cursor: 'default' }}
          aria-label="More games coming soon"
        >
          <div className="poster-stage" aria-hidden="true">
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 12,
                border: '1px dashed var(--border-strong)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
              }}
            >
              <PlusIcon size={20} />
            </div>
          </div>
          <div className="poster-body">
            <div className="poster-meta-row">
              <span className="poster-status">
                <span className="status-dot status-dot-muted" />
                Upcoming
              </span>
            </div>
            <h2 className="poster-title">More games soon</h2>
            <p className="poster-desc">
              Additional standard-deck rulebooks will live here alongside Scoundrel.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
