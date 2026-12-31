import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, ArrowRightIcon, PlayIcon, ScoreIcon, XIcon } from '../components/Icons'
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

interface FutureModal {
  gameName: string
  slug: string
  feature: 'Play room' | 'Keep score'
}

export function RulesIndexPage() {
  const navigate = useNavigate()
  const [futureModal, setFutureModal] = useState<FutureModal | null>(null)

  useEffect(() => {
    if (!futureModal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFutureModal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [futureModal])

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
                  {game.hasSandbox ? (
                    <Link to={`/rules/${game.slug}#sandbox`} className="btn btn-sm">
                      <PlayIcon size={14} />
                      Play room
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ color: 'var(--text-muted)', borderStyle: 'dashed' }}
                      onClick={() =>
                        setFutureModal({
                          gameName: game.name,
                          slug: game.slug,
                          feature: 'Play room',
                        })
                      }
                    >
                      <PlayIcon size={14} />
                      Play room
                    </button>
                  )}
                  {game.hasScorekeeper ? (
                    <Link to={`/score/${game.slug}`} className="btn btn-sm">
                      <ScoreIcon size={14} />
                      Keep score
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm"
                      style={{ color: 'var(--text-muted)', borderStyle: 'dashed' }}
                      onClick={() =>
                        setFutureModal({
                          gameName: game.name,
                          slug: game.slug,
                          feature: 'Keep score',
                        })
                      }
                    >
                      <ScoreIcon size={14} />
                      Keep score
                    </button>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </section>

      {futureModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="future-modal-title"
          onClick={() => setFutureModal(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="stack-sm" style={{ gap: 4 }}>
                <span className="mono text-muted" style={{ fontSize: 12 }}>
                  {futureModal.gameName} — {futureModal.feature}
                </span>
                <h2 className="modal-title" id="future-modal-title">
                  Coming in a future build
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-icon btn-sm"
                aria-label="Close"
                onClick={() => setFutureModal(null)}
              >
                <XIcon size={15} />
              </button>
            </div>
            <p className="modal-desc">
              {futureModal.feature === 'Keep score'
                ? `Real-time ${futureModal.gameName.toLowerCase()} scorekeeping and phone chip-wallet rooms will come in a future build.`
                : `The playable ${futureModal.gameName.toLowerCase()} room will come in a future build. For now, you can explore the rules, round flow, and hand rankings.`}
            </p>
            <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                onClick={() => setFutureModal(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const target = futureModal.slug
                  setFutureModal(null)
                  navigate(`/rules/${target}`)
                }}
              >
                Open {futureModal.gameName} rules
                <ArrowRightIcon size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
