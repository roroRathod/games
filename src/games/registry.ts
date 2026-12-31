// Single registry for all rulebooks — add one entry here to publish a new game under /games/rules/<slug>

export interface GameRuleEntry {
  slug: string
  name: string
  subtitle: string
  players: string
  deck: string
  duration: string
  status: 'live' | 'upcoming'
  designers?: string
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
    designers: 'Zach Gage & Kurt Bieg, 2011',
  },
]
