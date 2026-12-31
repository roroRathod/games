import { SuitIcon } from './Icons'

export type Suit = 'spades' | 'clubs' | 'hearts' | 'diamonds'

export interface CardData {
  id: string
  suit: Suit
  value: number // 2..14 (J=11, Q=12, K=13, A=14)
}

export function rankLabel(value: number): string {
  if (value === 11) return 'J'
  if (value === 12) return 'Q'
  if (value === 13) return 'K'
  if (value === 14) return 'A'
  return String(value)
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds'
}

export function suitName(suit: Suit): string {
  if (suit === 'spades') return 'Spades'
  if (suit === 'clubs') return 'Clubs'
  if (suit === 'hearts') return 'Hearts'
  return 'Diamonds'
}

export function cardRole(suit: Suit): string {
  if (suit === 'hearts') return 'Potion'
  if (suit === 'diamonds') return 'Weapon'
  return 'Monster'
}

interface PlayingCardProps {
  card: CardData
  size?: 'sm' | 'md' | 'lg'
  selected?: boolean
  dim?: boolean
  removed?: boolean
  interactive?: boolean
  showRole?: boolean
  onClick?: () => void
  className?: string
}

export function PlayingCard({
  card,
  size = 'md',
  selected = false,
  dim = false,
  removed = false,
  interactive = false,
  showRole = false,
  onClick,
  className = '',
}: PlayingCardProps) {
  const red = isRedSuit(card.suit)
  const cls = [
    'playing-card',
    size === 'sm' ? 'playing-card-sm' : size === 'lg' ? 'playing-card-lg' : '',
    red ? 'playing-card-red' : '',
    selected ? 'playing-card-selected' : '',
    dim ? 'playing-card-dim' : '',
    removed ? 'playing-card-removed' : '',
    interactive ? 'playing-card-interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      <span className="playing-card-corner">
        <span className="playing-card-rank">{rankLabel(card.value)}</span>
        <SuitIcon suit={card.suit} className="playing-card-suit-sm" />
      </span>
      <span className="playing-card-center">
        <SuitIcon suit={card.suit} className="playing-card-suit-lg" />
        {showRole && size !== 'sm' && (
          <span className="playing-card-role">{cardRole(card.suit)}</span>
        )}
      </span>
      <span className="playing-card-corner playing-card-corner-br" aria-hidden="true">
        <span className="playing-card-rank">{rankLabel(card.value)}</span>
        <SuitIcon suit={card.suit} className="playing-card-suit-sm" />
      </span>
    </>
  )

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cls}
        aria-label={`${rankLabel(card.value)} of ${suitName(card.suit)} (${cardRole(card.suit)}, value ${card.value})`}
      >
        {content}
      </button>
    )
  }

  return (
    <div
      className={cls}
      aria-label={`${rankLabel(card.value)} of ${suitName(card.suit)}`}
    >
      {content}
    </div>
  )
}
