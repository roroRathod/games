// Single registry for all rulebooks — add one entry here to publish a new game under /games/rules/<slug>

export interface GameRuleEntry {
  slug: string
  name: string
  subtitle: string
  players: string
  deck: string
  duration: string
  status: 'live' | 'upcoming'
  hasScorekeeper?: boolean
  hasSandbox?: boolean
}

export const RULE_GAMES: GameRuleEntry[] = [
  {
    slug: 'scoundrel',
    name: 'Scoundrel',
    subtitle: 'Solo dungeon crawl played with 44 cards from a standard deck',
    players: '1 player',
    deck: '44 cards',
    duration: '10–15 min',
    status: 'live',
    hasScorekeeper: true,
    hasSandbox: true,
  },
  {
    slug: 'poker',
    name: 'Poker',
    subtitle: 'Texas Hold’em rules with toggles for Omaha, Five-Card Draw, and Seven-Card Stud',
    players: '2–9 players',
    deck: '52 cards',
    duration: '15–60 min',
    status: 'live',
    hasScorekeeper: false,
    hasSandbox: false,
  },
]
