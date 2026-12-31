import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon, PlayIcon, ScoreIcon, XIcon } from '../../components/Icons'
import { CardData, PlayingCard } from '../../components/PlayingCard'

type VariantId = 'holdem' | 'omaha' | 'draw' | 'stud'

interface StreetStep {
  label: string
  meta: string
  detail: string
  holeRevealed: number
  boardRevealed: number
}

interface VariantSpec {
  id: VariantId
  name: string
  short: string
  tagline: string
  players: string
  holeCount: number
  boardCount: number
  handRule: string
  forcedBet: string
  keyRule: string
  holeCards: CardData[]
  boardCards: CardData[]
  boardLabel: string
  holeLabel: string
  streets: StreetStep[]
}

const VARIANTS: VariantSpec[] = [
  {
    id: 'holdem',
    name: 'Texas Hold’em',
    short: 'Hold’em',
    tagline:
      'Two private hole cards and five shared community cards. Build the strongest five-card hand using any combination of the seven cards available.',
    players: '2–9',
    holeCount: 2,
    boardCount: 5,
    handRule: 'Any 5 of 7',
    forcedBet: 'Small & big blind',
    keyRule: 'You may use both, one, or zero of your hole cards (playing the board).',
    holeCards: [
      { id: 'he-h1', suit: 'spades', value: 14 },
      { id: 'he-h2', suit: 'spades', value: 13 },
    ],
    boardCards: [
      { id: 'he-b1', suit: 'spades', value: 12 },
      { id: 'he-b2', suit: 'hearts', value: 10 },
      { id: 'he-b3', suit: 'spades', value: 4 },
      { id: 'he-b4', suit: 'spades', value: 11 },
      { id: 'he-b5', suit: 'diamonds', value: 2 },
    ],
    holeLabel: 'Your hole cards (private)',
    boardLabel: 'Community board (shared)',
    streets: [
      {
        label: 'Pre-flop',
        meta: '2 hole cards',
        detail:
          'Small blind and big blind post forced bets. Each player gets 2 face-down cards. Action starts left of the big blind.',
        holeRevealed: 2,
        boardRevealed: 0,
      },
      {
        label: 'Flop',
        meta: '3 board cards',
        detail:
          'Burn one card, deal 3 face-up community cards. Betting starts with the first active player left of the dealer button.',
        holeRevealed: 2,
        boardRevealed: 3,
      },
      {
        label: 'Turn',
        meta: '4th board card',
        detail:
          'Burn one card, deal the 4th community card (Fourth Street). Another round of betting follows.',
        holeRevealed: 2,
        boardRevealed: 4,
      },
      {
        label: 'River',
        meta: '5th board card',
        detail:
          'Burn one card, deal the final community card (Fifth Street). Final round of betting before showdown.',
        holeRevealed: 2,
        boardRevealed: 5,
      },
      {
        label: 'Showdown',
        meta: 'Best 5 win',
        detail:
          'If 2+ players remain, reveal hands. The highest five-card hand wins the pot (ties split equally).',
        holeRevealed: 2,
        boardRevealed: 5,
      },
    ],
  },
  {
    id: 'omaha',
    name: 'Omaha',
    short: 'Omaha',
    tagline:
      'Four private hole cards and five shared community cards. You must use exactly two cards from your hand and exactly three from the board.',
    players: '2–9',
    holeCount: 4,
    boardCount: 5,
    handRule: 'Exactly 2 + 3',
    forcedBet: 'Small & big blind',
    keyRule: 'Cannot use 1 or 3 hole cards — even four of a suit on the board needs a second suited card in hand.',
    holeCards: [
      { id: 'om-h1', suit: 'hearts', value: 14 },
      { id: 'om-h2', suit: 'hearts', value: 12 },
      { id: 'om-h3', suit: 'clubs', value: 10 },
      { id: 'om-h4', suit: 'diamonds', value: 9 },
    ],
    boardCards: [
      { id: 'om-b1', suit: 'hearts', value: 13 },
      { id: 'om-b2', suit: 'hearts', value: 7 },
      { id: 'om-b3', suit: 'spades', value: 10 },
      { id: 'om-b4', suit: 'hearts', value: 3 },
      { id: 'om-b5', suit: 'clubs', value: 2 },
    ],
    holeLabel: 'Your 4 hole cards (pick 2)',
    boardLabel: 'Community board (pick 3)',
    streets: [
      {
        label: 'Pre-flop',
        meta: '4 hole cards',
        detail:
          'Identical blind structure to Texas Hold’em, except each player receives 4 private cards instead of 2.',
        holeRevealed: 4,
        boardRevealed: 0,
      },
      {
        label: 'Flop',
        meta: '3 board cards',
        detail:
          'Three shared cards land face up. Remember: only 2 of your 4 hole cards can play with 3 board cards.',
        holeRevealed: 4,
        boardRevealed: 3,
      },
      {
        label: 'Turn',
        meta: '4th board card',
        detail:
          'Deal the 4th community card. Most Omaha games play pot-limit (maximum raise equals the current pot).',
        holeRevealed: 4,
        boardRevealed: 4,
      },
      {
        label: 'River',
        meta: '5th board card',
        detail:
          'Final shared card and last betting round. Stronger hands are much more common than in Hold’em.',
        holeRevealed: 4,
        boardRevealed: 5,
      },
      {
        label: 'Showdown',
        meta: 'Strict 2 + 3',
        detail:
          'Form your best five-card hand using exactly 2 hole cards + 3 board cards. Highest hand takes the pot.',
        holeRevealed: 4,
        boardRevealed: 5,
      },
    ],
  },
  {
    id: 'draw',
    name: 'Five-Card Draw',
    short: '5-Card Draw',
    tagline:
      'Every player holds five private cards with no community board. Bet, swap unwanted cards once, bet again, and compare hands.',
    players: '2–6',
    holeCount: 5,
    boardCount: 0,
    handRule: 'Your 5 cards',
    forcedBet: 'Antes or blinds',
    keyRule: 'Usually played with antes; players may keep all 5 ("stand pat") or discard 1 to 5 to draw replacements.',
    holeCards: [
      { id: 'dr-h1', suit: 'diamonds', value: 14 },
      { id: 'dr-h2', suit: 'clubs', value: 14 },
      { id: 'dr-h3', suit: 'hearts', value: 8 },
      { id: 'dr-h4', suit: 'spades', value: 8 },
      { id: 'dr-h5', suit: 'clubs', value: 3 },
    ],
    boardCards: [],
    holeLabel: 'Your private 5-card hand',
    boardLabel: '',
    streets: [
      {
        label: 'Deal',
        meta: '5 private cards',
        detail:
          'Players post antes (or blinds). Everyone receives 5 face-down cards. First betting round follows.',
        holeRevealed: 5,
        boardRevealed: 0,
      },
      {
        label: 'Draw',
        meta: 'Discard & replace',
        detail:
          'Remaining players discard 0 to 5 cards face down and receive the same number of replacements from the deck.',
        holeRevealed: 5,
        boardRevealed: 0,
      },
      {
        label: 'Final bet',
        meta: 'After the draw',
        detail:
          'Second betting round starts left of the dealer button. Players can read how many cards opponents replaced.',
        holeRevealed: 5,
        boardRevealed: 0,
      },
      {
        label: 'Showdown',
        meta: 'Best 5 win',
        detail:
          'No community cards to share — simply reveal all 5 cards. Standard hand rankings decide the winner.',
        holeRevealed: 5,
        boardRevealed: 0,
      },
    ],
  },
  {
    id: 'stud',
    name: 'Seven-Card Stud',
    short: '7-Card Stud',
    tagline:
      'No community cards or blinds. Each player builds their own seven-card hand from three hidden cards and four face-up cards.',
    players: '2–8',
    holeCount: 7,
    boardCount: 0,
    handRule: 'Any 5 of 7',
    forcedBet: 'Ante + bring-in',
    keyRule: 'Lowest visible upcard posts the bring-in on Third Street; highest visible hand acts first thereafter.',
    holeCards: [
      { id: 'st-1', suit: 'hearts', value: 12 },
      { id: 'st-2', suit: 'diamonds', value: 12 },
      { id: 'st-3', suit: 'clubs', value: 12 },
      { id: 'st-4', suit: 'spades', value: 9 },
      { id: 'st-5', suit: 'hearts', value: 9 },
      { id: 'st-6', suit: 'diamonds', value: 4 },
      { id: 'st-7', suit: 'spades', value: 2 },
    ],
    boardCards: [],
    holeLabel: 'Your 7-card personal layout (3 down, 4 up)',
    boardLabel: '',
    streets: [
      {
        label: 'Third Street',
        meta: '2 down, 1 up',
        detail:
          'Everyone antes, then receives 2 face-down cards and 1 face-up card. Lowest upcard posts the bring-in bet.',
        holeRevealed: 3,
        boardRevealed: 0,
      },
      {
        label: 'Fourth Street',
        meta: '2nd upcard',
        detail:
          'Each player gets 1 more face-up card. The highest visible poker hand acts first from this street onward.',
        holeRevealed: 4,
        boardRevealed: 0,
      },
      {
        label: 'Fifth Street',
        meta: '3rd upcard',
        detail:
          'Deal 1 more face-up card. In fixed-limit Stud, bet size doubles starting on Fifth Street.',
        holeRevealed: 5,
        boardRevealed: 0,
      },
      {
        label: 'Sixth Street',
        meta: '4th upcard',
        detail:
          'Deal the 4th and final face-up card. Another betting round follows.',
        holeRevealed: 6,
        boardRevealed: 0,
      },
      {
        label: 'Seventh Street',
        meta: 'Final downcard',
        detail:
          'Last card dealt face down (so 3 hidden, 4 visible total). Final bet, then best 5 of 7 wins at showdown.',
        holeRevealed: 7,
        boardRevealed: 0,
      },
    ],
  },
]

interface HandRank {
  rank: number
  name: string
  summary: string
  tiebreaker: string
  cards: CardData[]
}

const HAND_RANKINGS: HandRank[] = [
  {
    rank: 1,
    name: 'Royal flush',
    summary: 'A, K, Q, J, 10 of the same suit',
    tiebreaker: 'Two royal flushes always split the pot.',
    cards: [
      { id: 'rf-1', suit: 'spades', value: 14 },
      { id: 'rf-2', suit: 'spades', value: 13 },
      { id: 'rf-3', suit: 'spades', value: 12 },
      { id: 'rf-4', suit: 'spades', value: 11 },
      { id: 'rf-5', suit: 'spades', value: 10 },
    ],
  },
  {
    rank: 2,
    name: 'Straight flush',
    summary: 'Five consecutive cards of the same suit',
    tiebreaker: 'Highest top card wins (A-2-3-4-5 is the lowest straight flush).',
    cards: [
      { id: 'sf-1', suit: 'hearts', value: 9 },
      { id: 'sf-2', suit: 'hearts', value: 8 },
      { id: 'sf-3', suit: 'hearts', value: 7 },
      { id: 'sf-4', suit: 'hearts', value: 6 },
      { id: 'sf-5', suit: 'hearts', value: 5 },
    ],
  },
  {
    rank: 3,
    name: 'Four of a kind',
    summary: 'Four cards of the same rank plus one kicker',
    tiebreaker: 'Higher quad wins; if tied (shared board), higher 5th kicker wins.',
    cards: [
      { id: 'fk-1', suit: 'spades', value: 11 },
      { id: 'fk-2', suit: 'hearts', value: 11 },
      { id: 'fk-3', suit: 'diamonds', value: 11 },
      { id: 'fk-4', suit: 'clubs', value: 11 },
      { id: 'fk-5', suit: 'spades', value: 14 },
    ],
  },
  {
    rank: 4,
    name: 'Full house',
    summary: 'Three of a kind plus a pair',
    tiebreaker: 'Higher three-of-a-kind wins first, then the higher pair.',
    cards: [
      { id: 'fh-1', suit: 'spades', value: 13 },
      { id: 'fh-2', suit: 'hearts', value: 13 },
      { id: 'fh-3', suit: 'clubs', value: 13 },
      { id: 'fh-4', suit: 'diamonds', value: 9 },
      { id: 'fh-5', suit: 'hearts', value: 9 },
    ],
  },
  {
    rank: 5,
    name: 'Flush',
    summary: 'Any five cards of the same suit (not in sequence)',
    tiebreaker: 'Compare highest card, then 2nd, 3rd, 4th, and 5th highest.',
    cards: [
      { id: 'fl-1', suit: 'diamonds', value: 14 },
      { id: 'fl-2', suit: 'diamonds', value: 11 },
      { id: 'fl-3', suit: 'diamonds', value: 8 },
      { id: 'fl-4', suit: 'diamonds', value: 6 },
      { id: 'fl-5', suit: 'diamonds', value: 3 },
    ],
  },
  {
    rank: 6,
    name: 'Straight',
    summary: 'Five consecutive cards of mixed suits',
    tiebreaker: 'Highest top card wins. Ace can be high (10-J-Q-K-A) or low (A-2-3-4-5).',
    cards: [
      { id: 'st-1', suit: 'clubs', value: 10 },
      { id: 'st-2', suit: 'diamonds', value: 9 },
      { id: 'st-3', suit: 'spades', value: 8 },
      { id: 'st-4', suit: 'hearts', value: 7 },
      { id: 'st-5', suit: 'clubs', value: 6 },
    ],
  },
  {
    rank: 7,
    name: 'Three of a kind',
    summary: 'Three cards of the same rank plus two kickers',
    tiebreaker: 'Higher trips win; if tied, compare the two kickers from highest down.',
    cards: [
      { id: 'tk-1', suit: 'spades', value: 8 },
      { id: 'tk-2', suit: 'hearts', value: 8 },
      { id: 'tk-3', suit: 'diamonds', value: 8 },
      { id: 'tk-4', suit: 'clubs', value: 13 },
      { id: 'tk-5', suit: 'hearts', value: 4 },
    ],
  },
  {
    rank: 8,
    name: 'Two pair',
    summary: 'Two different pairs plus one kicker',
    tiebreaker: 'Higher top pair wins, then second pair, then the 5th kicker card.',
    cards: [
      { id: 'tp-1', suit: 'spades', value: 12 },
      { id: 'tp-2', suit: 'hearts', value: 12 },
      { id: 'tp-3', suit: 'clubs', value: 5 },
      { id: 'tp-4', suit: 'diamonds', value: 5 },
      { id: 'tp-5', suit: 'spades', value: 14 },
    ],
  },
  {
    rank: 9,
    name: 'One pair',
    summary: 'Two cards of the same rank plus three kickers',
    tiebreaker: 'Higher pair wins; if tied, compare remaining three kickers in order.',
    cards: [
      { id: 'op-1', suit: 'hearts', value: 14 },
      { id: 'op-2', suit: 'clubs', value: 14 },
      { id: 'op-3', suit: 'spades', value: 10 },
      { id: 'op-4', suit: 'diamonds', value: 7 },
      { id: 'op-5', suit: 'hearts', value: 2 },
    ],
  },
  {
    rank: 10,
    name: 'High card',
    summary: 'No matching ranks, straight, or flush',
    tiebreaker: 'Compare cards from highest to lowest until one player has a higher card.',
    cards: [
      { id: 'hc-1', suit: 'spades', value: 14 },
      { id: 'hc-2', suit: 'diamonds', value: 11 },
      { id: 'hc-3', suit: 'clubs', value: 9 },
      { id: 'hc-4', suit: 'hearts', value: 6 },
      { id: 'hc-5', suit: 'spades', value: 3 },
    ],
  },
]

const BETTING_ACTIONS = [
  {
    name: 'Fold',
    body: 'Surrender your cards and exit the hand. Any chips already bet stay in the pot.',
  },
  {
    name: 'Check',
    body: 'Pass the action without betting. Only allowed when no one has bet in the current round.',
  },
  {
    name: 'Call',
    body: 'Match the highest current bet in front of you to stay in the hand.',
  },
  {
    name: 'Bet',
    body: 'Place the first wager in a round (typically at least the size of one big blind).',
  },
  {
    name: 'Raise',
    body: 'Increase the current bet. In no-limit games, the raise must be at least the previous raise amount.',
  },
  {
    name: 'All-in',
    body: 'Bet all remaining chips. If someone bets more, a side pot separates the extra chips.',
  },
]

function CardBack({ label }: { label?: string }) {
  return (
    <div className="playing-card playing-card-back" aria-hidden="true">
      <div className="playing-card-back-inner">{label ?? '?'}</div>
    </div>
  )
}

export function PokerPage() {
  const [variantId, setVariantId] = useState<VariantId>('holdem')
  const [streetIdx, setStreetIdx] = useState(1) // Start on Flop for immediate clarity
  const [futureFeature, setFutureFeature] = useState<'Play room' | 'Keep score' | null>(null)

  const variant = VARIANTS.find((v) => v.id === variantId) ?? VARIANTS[0]
  const safeStreetIdx = Math.min(streetIdx, variant.streets.length - 1)
  const street = variant.streets[safeStreetIdx]

  const switchVariant = (id: VariantId) => {
    setVariantId(id)
    setStreetIdx(id === 'draw' ? 0 : 1)
  }

  return (
    <main className="container page-main enter">
      <div className="page-top-row">
        <Link to="/rules/" className="btn btn-sm">
          <ArrowLeftIcon size={14} />
          All rules
        </Link>

        {/* Variant switcher toggle */}
        <div className="mode-tabs" role="tablist" aria-label="Poker variants">
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={v.id === variantId}
              className={`mode-tab ${v.id === variantId ? 'mode-tab-active' : ''}`}
              onClick={() => switchVariant(v.id)}
            >
              {v.short}
            </button>
          ))}
        </div>
      </div>

      {/* Hero split */}
      <section className="hero-split">
        <div>
          <p className="mono text-muted" style={{ fontSize: 12, margin: '0 0 8px' }}>
            Poker rules — switch variants above
          </p>
          <h1 className="page-title">{variant.name}</h1>
          <p className="page-sub">{variant.tagline}</p>
          <div className="hero-actions">
            <a href="#streets" className="btn btn-primary btn-lg">
              Round flow
            </a>
            <a href="#rankings" className="btn btn-lg">
              Hand rankings
            </a>
            <button
              type="button"
              className="btn btn-lg"
              style={{ color: 'var(--text-muted)', borderStyle: 'dashed' }}
              onClick={() => setFutureFeature('Play room')}
            >
              <PlayIcon size={15} />
              Play room
            </button>
            <button
              type="button"
              className="btn btn-lg"
              style={{ color: 'var(--text-muted)', borderStyle: 'dashed' }}
              onClick={() => setFutureFeature('Keep score')}
            >
              <ScoreIcon size={15} />
              Keep score
            </button>
          </div>
          <p className="mono text-muted" style={{ fontSize: 12, margin: '14px 0 0' }}>
            Play room and real-time scorekeeping will come in a future build.
          </p>
        </div>

        <div className="hero-stage">
          <div className="poker-board-group" style={{ width: '100%', alignItems: 'center' }}>
            <div className="poker-cards-row" style={{ justifyContent: 'center' }}>
              {variant.holeCards.slice(0, Math.min(5, variant.holeCards.length)).map((c) => (
                <div className="poker-card-slot" key={c.id}>
                  <PlayingCard card={c} />
                </div>
              ))}
            </div>
          </div>
          <div className="hero-stats-row">
            <div className="hero-stat">
              <span className="hero-stat-val">{variant.players}</span>
              <span className="hero-stat-label">Players</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-val">{variant.handRule}</span>
              <span className="hero-stat-label">Best hand</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-val">{variant.forcedBet}</span>
              <span className="hero-stat-label">Forced bet</span>
            </div>
          </div>
        </div>
      </section>

      {/* Jump nav */}
      <nav className="jump-nav" aria-label="Rule sections">
        <a className="jump-link" href="#streets">Round flow</a>
        <a className="jump-link" href="#rankings">Hand rankings</a>
        <a className="jump-link" href="#actions">Betting actions</a>
        <a className="jump-link" href="#compare">Compare variants</a>
      </nav>

      {/* Interactive round / street step-through */}
      <section className="rule-section" id="streets">
        <div className="section-head section-head-row">
          <div>
            <h2 className="section-title">1. {variant.name} round flow</h2>
            <p className="section-desc">{variant.keyRule}</p>
          </div>
          <span className="mono text-muted" style={{ fontSize: 12 }}>
            {variant.holeCount} personal · {variant.boardCount} shared
          </span>
        </div>

        <div className="poker-streets-layout">
          <div className="poker-table-strip">
            <div className="poker-board-group">
              <span className="poker-group-label">{variant.holeLabel}</span>
              <div className="poker-cards-row">
                {variant.holeCards.map((c, idx) => {
                  const visible = idx < street.holeRevealed
                  return (
                    <div className="poker-card-slot" key={c.id}>
                      {visible ? (
                        <PlayingCard card={c} />
                      ) : (
                        <CardBack label={`#${idx + 1}`} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {variant.boardCards.length > 0 && (
              <div className="poker-board-group">
                <span className="poker-group-label">{variant.boardLabel}</span>
                <div className="poker-cards-row">
                  {variant.boardCards.map((c, idx) => {
                    const visible = idx < street.boardRevealed
                    return (
                      <div className="poker-card-slot" key={c.id}>
                        {visible ? (
                          <PlayingCard card={c} />
                        ) : (
                          <CardBack label={idx < 3 ? 'Flop' : idx === 3 ? 'Turn' : 'River'} />
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="score-result" style={{ alignItems: 'center' }}>
              <div className="stack-sm" style={{ gap: 2 }}>
                <span style={{ fontWeight: 500, fontSize: 14 }}>{street.label}</span>
                <span className="text-muted" style={{ fontSize: 13 }}>
                  {street.detail}
                </span>
              </div>
              <span className="mono text-accent" style={{ fontSize: 12, flexShrink: 0 }}>
                {street.meta}
              </span>
            </div>
          </div>

          <div className="poker-step-list" role="tablist" aria-label="Betting streets">
            {variant.streets.map((st, idx) => (
              <button
                key={st.label}
                type="button"
                role="tab"
                aria-selected={idx === safeStreetIdx}
                className={`poker-step-btn ${
                  idx === safeStreetIdx ? 'poker-step-btn-active' : ''
                }`}
                onClick={() => setStreetIdx(idx)}
              >
                <div className="stack-sm" style={{ gap: 2 }}>
                  <span style={{ fontSize: 14, fontWeight: 500 }}>
                    {idx + 1}. {st.label}
                  </span>
                  <span className="text-muted" style={{ fontSize: 13 }}>
                    {st.detail}
                  </span>
                </div>
                <span className="mono text-muted" style={{ fontSize: 11, flexShrink: 0 }}>
                  {st.meta}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Hand Rankings */}
      <section className="rule-section" id="rankings">
        <div className="section-head">
          <h2 className="section-title">2. Standard hand rankings</h2>
          <p className="section-desc">
            Strongest to weakest, shared across Texas Hold’em, Omaha, Five-Card Draw, and
            Seven-Card Stud.
          </p>
        </div>

        <div className="surface-card poker-ranks-card">
          {HAND_RANKINGS.map((hand) => (
            <div className="poker-rank-item" key={hand.rank}>
              <div className="poker-rank-info">
                <span className="mono text-accent poker-rank-num">#{hand.rank}</span>
                <div className="poker-rank-text">
                  <div className="poker-rank-title-row">
                    <span className="poker-rank-name">{hand.name}</span>
                    <span className="poker-rank-summary">{hand.summary}</span>
                  </div>
                  <span className="poker-rank-tie">{hand.tiebreaker}</span>
                </div>
              </div>
              <div className="poker-rank-cards" aria-label={`Example ${hand.name}`}>
                {hand.cards.map((c) => (
                  <PlayingCard key={c.id} card={c} size="sm" className="poker-mini-card" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Betting actions */}
      <section className="rule-section" id="actions">
        <div className="section-head">
          <h2 className="section-title">3. Betting actions &amp; side pots</h2>
          <p className="section-desc">
            Betting proceeds clockwise. A round ends once every remaining player has acted
            and matched the highest bet (or gone all-in).
          </p>
        </div>

        <div className="actions-grid">
          {BETTING_ACTIONS.map((a) => (
            <div className="surface-card suit-card" key={a.name} style={{ gap: 8 }}>
              <h3 className="suit-card-title">{a.name}</h3>
              <p className="suit-card-body">{a.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Variant comparison table */}
      <section className="rule-section" id="compare">
        <div className="section-head">
          <h2 className="section-title">4. Compare all variants</h2>
          <p className="section-desc">
            Click any variant name below to switch the whole page to its rules.
          </p>
        </div>

        <div className="history-table-wrap surface-card">
          <table className="history-table">
            <thead>
              <tr>
                <th>Variant</th>
                <th>Hole / Personal</th>
                <th>Community board</th>
                <th>Hand rule</th>
                <th>Forced bet</th>
              </tr>
            </thead>
            <tbody>
              {VARIANTS.map((v) => (
                <tr
                  key={v.id}
                  className={v.id === variantId ? 'variant-tr-active' : undefined}
                >
                  <td>
                    <button
                      type="button"
                      className="variant-row-btn"
                      onClick={() => {
                        switchVariant(v.id)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }}
                    >
                      {v.name}
                    </button>
                  </td>
                  <td className="mono">{v.holeCount}</td>
                  <td className="mono">{v.boardCount}</td>
                  <td>{v.handRule}</td>
                  <td className="text-muted">{v.forcedBet}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {futureFeature && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="poker-future-title"
          onClick={() => setFutureFeature(null)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className="stack-sm" style={{ gap: 4 }}>
                <span className="mono text-muted" style={{ fontSize: 12 }}>
                  Poker — {futureFeature}
                </span>
                <h2 className="modal-title" id="poker-future-title">
                  Coming in a future build
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-icon btn-sm"
                aria-label="Close"
                onClick={() => setFutureFeature(null)}
              >
                <XIcon size={15} />
              </button>
            </div>
            <p className="modal-desc">
              {futureFeature === 'Keep score'
                ? 'Real-time poker scorekeeping and phone chip-wallet rooms will come in a future build.'
                : 'The playable poker room will come in a future build. For now, use the round flow and hand rankings above.'}
            </p>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setFutureFeature(null)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
