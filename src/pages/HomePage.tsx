import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRightIcon, BookOpenIcon, PlayIcon, ScoreIcon, XIcon } from '../components/Icons'
import { CardData, PlayingCard } from '../components/PlayingCard'
import { RULE_GAMES } from '../games/registry'

const RULES_PREVIEW_CARDS: CardData[] = [
  { id: 'hp-s14', suit: 'spades', value: 14 },
  { id: 'hp-d8', suit: 'diamonds', value: 8 },
  { id: 'hp-h10', suit: 'hearts', value: 10 },
  { id: 'hp-ck', suit: 'clubs', value: 13 },
]

export function HomePage() {
  const navigate = useNavigate()
  const [comingSoonOpen, setComingSoonOpen] = useState(false)

  useEffect(() => {
    if (!comingSoonOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setComingSoonOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [comingSoonOpen])

  const liveCount = RULE_GAMES.filter((g) => g.status === 'live').length
  const trackerCount = RULE_GAMES.filter((g) => g.hasScorekeeper).length

  return (
    <main className="container page-main enter">
      <div className="page-header-block">
        <h1 className="page-title">Games</h1>
        <p className="page-sub">
          Interactive rulebooks, tabletop scorekeepers, and card games for a standard
          52-card deck.
        </p>
      </div>

      <section className="poster-grid poster-grid-3" aria-label="Sections">
        {/* Card 1: Rules */}
        <button
          type="button"
          className="poster-card poster-card-featured"
          onClick={() => navigate('/rules/')}
        >
          <div className="poster-stage" aria-hidden="true">
            <div className="card-fan">
              {RULES_PREVIEW_CARDS.map((card, i) => (
                <div
                  key={card.id}
                  className={`card-fan-item card-fan-item-${i}`}
                  style={{ zIndex: i }}
                >
                  <PlayingCard card={card} />
                </div>
              ))}
            </div>
          </div>
          <div className="poster-body">
            <div className="poster-meta-row">
              <span className="poster-status">
                <span className="status-dot" />
                {liveCount} {liveCount === 1 ? 'rulebook' : 'rulebooks'}
              </span>
              <BookOpenIcon size={16} className="text-muted" />
            </div>
            <h2 className="poster-title">Rules</h2>
            <p className="poster-desc">
              Step-by-step interactive guides for Scoundrel and Poker (Texas Hold’em &amp;
              variants).
            </p>
            <div className="poster-footer">
              <span>Browse rules</span>
              <ArrowRightIcon size={16} />
            </div>
          </div>
        </button>

        {/* Card 2: Scorekeeping */}
        <button
          type="button"
          className="poster-card poster-card-featured"
          onClick={() => navigate('/score/')}
        >
          <div className="poster-stage" aria-hidden="true">
            <div className="score-preview-mock">
              <div className="score-preview-row">
                <span className="mono text-muted" style={{ fontSize: 11 }}>HP</span>
                <span className="mono" style={{ fontSize: 22, fontWeight: 500 }}>16 / 20</span>
              </div>
              <div className="hp-track" style={{ height: 6 }}>
                <div className="hp-fill" style={{ transform: 'scaleX(0.8)' }} />
              </div>
              <div className="score-preview-meta">
                <span className="status-chip status-chip-pos">Potion ready</span>
                <span className="mono text-muted" style={{ fontSize: 11 }}>Room 4 · 6♦</span>
              </div>
            </div>
          </div>
          <div className="poster-body">
            <div className="poster-meta-row">
              <span className="poster-status">
                <span className="status-dot" />
                {trackerCount} {trackerCount === 1 ? 'tracker' : 'trackers'}
              </span>
              <ScoreIcon size={16} className="text-muted" />
            </div>
            <h2 className="poster-title">Score</h2>
            <p className="poster-desc">
              Keep health, weapons, rooms, and saved run history while playing with a
              physical deck of cards.
            </p>
            <div className="poster-footer">
              <span>Open scorekeepers</span>
              <ArrowRightIcon size={16} />
            </div>
          </div>
        </button>

        {/* Card 3: Game (coming soon) */}
        <button
          type="button"
          className="poster-card poster-card-muted"
          onClick={() => setComingSoonOpen(true)}
        >
          <div className="poster-stage" aria-hidden="true">
            <div
              style={{
                width: 112,
                height: 152,
                borderRadius: 12,
                border: '1px dashed var(--border-strong)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                color: 'var(--text-muted)',
              }}
            >
              <PlayIcon size={24} />
              <span className="mono" style={{ fontSize: 11 }}>
                Next release
              </span>
            </div>
          </div>
          <div className="poster-body">
            <div className="poster-meta-row">
              <span className="poster-status">
                <span className="status-dot status-dot-muted" />
                Coming soon
              </span>
              <PlayIcon size={16} className="text-muted" />
            </div>
            <h2 className="poster-title">Game</h2>
            <p className="poster-desc">
              Full playable matches with run history, high-score tracking, and tabletop
              themes.
            </p>
            <div className="poster-footer">
              <span>Feature coming up</span>
              <ArrowRightIcon size={16} />
            </div>
          </div>
        </button>
      </section>

      {comingSoonOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
          onClick={() => setComingSoonOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="stack-sm" style={{ gap: 4 }}>
                <span className="mono text-muted" style={{ fontSize: 12 }}>
                  Play mode
                </span>
                <h2 className="modal-title" id="coming-soon-title">
                  Feature coming up
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-icon btn-sm"
                aria-label="Close"
                onClick={() => setComingSoonOpen(false)}
              >
                <XIcon size={15} />
              </button>
            </div>
            <p className="modal-desc">
              Dedicated full-screen games are queued up next. You can already play a
              shuffled 44-card room inside Scoundrel rules or track a physical game in
              the scorekeeper.
            </p>
            <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setComingSoonOpen(false)
                  navigate('/score/scoundrel')
                }}
              >
                Keep score
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setComingSoonOpen(false)
                  navigate('/rules/scoundrel#sandbox')
                }}
              >
                Play room sandbox
                <ArrowRightIcon size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
