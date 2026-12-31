import { CardData, Suit, rankLabel } from '../../components/PlayingCard'

export type CombatMode = 'weapon' | 'barehanded'

export interface EquippedWeapon {
  card: CardData
  slain: CardData[]
}

export interface LogEntry {
  id: number
  room: number
  text: string
  delta?: string
  tone?: 'pos' | 'neg' | 'neutral'
}

export interface GameState {
  hp: number
  maxHp: number
  deck: CardData[]
  room: CardData[]
  roomNumber: number
  roomResolvedCount: number
  carriedCardId: string | null
  weapon: EquippedWeapon | null
  potionUsedThisRoom: boolean
  avoidedLastRoom: boolean
  lastResolvedCard: CardData | null
  status: 'playing' | 'won' | 'lost'
  score: number
  bonusPotion: number
  remainingMonsterSum: number
  log: LogEntry[]
  nextLogId: number
}

export function suitGlyph(suit: Suit): string {
  if (suit === 'spades') return '♠'
  if (suit === 'clubs') return '♣'
  if (suit === 'hearts') return '♥'
  return '♦'
}

export function cardShort(card: CardData): string {
  return `${rankLabel(card.value)}${suitGlyph(card.suit)}`
}

export function isMonster(card: CardData): boolean {
  return card.suit === 'spades' || card.suit === 'clubs'
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function createDungeon(): CardData[] {
  const cards: CardData[] = []
  const blackSuits: Suit[] = ['spades', 'clubs']
  const redSuits: Suit[] = ['hearts', 'diamonds']

  for (const suit of blackSuits) {
    for (let v = 2; v <= 14; v++) {
      cards.push({ id: `${suit}-${v}`, suit, value: v })
    }
  }
  for (const suit of redSuits) {
    for (let v = 2; v <= 10; v++) {
      cards.push({ id: `${suit}-${v}`, suit, value: v })
    }
  }
  return shuffle(cards)
}

export function createInitialState(): GameState {
  const deck = createDungeon()
  const room = deck.splice(0, 4)
  return {
    hp: 20,
    maxHp: 20,
    deck,
    room,
    roomNumber: 1,
    roomResolvedCount: 0,
    carriedCardId: null,
    weapon: null,
    potionUsedThisRoom: false,
    avoidedLastRoom: false,
    lastResolvedCard: null,
    status: 'playing',
    score: 0,
    bonusPotion: 0,
    remainingMonsterSum: 0,
    log: [
      {
        id: 1,
        room: 1,
        text: 'Entered Room 1. Pick 3 of 4 cards or avoid.',
        tone: 'neutral',
      },
    ],
    nextLogId: 2,
  }
}

export function canUseWeaponOn(
  weapon: EquippedWeapon | null,
  monster: CardData
): boolean {
  if (!weapon) return false
  if (weapon.slain.length === 0) return true
  const lastSlain = weapon.slain[weapon.slain.length - 1]
  return monster.value < lastSlain.value
}

export function weaponBlockReason(
  weapon: EquippedWeapon | null,
  monster: CardData
): string | null {
  if (!weapon) return 'No weapon equipped'
  if (weapon.slain.length === 0) return null
  const lastSlain = weapon.slain[weapon.slain.length - 1]
  if (monster.value >= lastSlain.value) {
    return `Last slew ${cardShort(lastSlain)} (${lastSlain.value}) — need under ${lastSlain.value}`
  }
  return null
}

export function getAvoidBlockReason(state: GameState): string | null {
  if (state.status !== 'playing') return 'Run finished'
  if (state.roomResolvedCount > 0) return 'Already resolved a card in this room'
  if (state.avoidedLastRoom) return 'Cannot avoid two rooms in a row'
  if (state.deck.length === 0) return 'No more cards in the Dungeon'
  return null
}

export function remainingMonstersTotal(cards: CardData[]): number {
  return cards.reduce((sum, c) => (isMonster(c) ? sum + c.value : sum), 0)
}

export function avoidRoom(state: GameState): GameState {
  if (getAvoidBlockReason(state) !== null) return state
  const nextDeck = [...state.deck, ...state.room]
  const nextRoom = nextDeck.splice(0, Math.min(4, nextDeck.length))
  const entry: LogEntry = {
    id: state.nextLogId,
    room: state.roomNumber,
    text: `Avoided Room ${state.roomNumber} — cards placed on bottom`,
    tone: 'neutral',
  }
  return {
    ...state,
    deck: nextDeck,
    room: nextRoom,
    roomNumber: state.roomNumber + 1,
    roomResolvedCount: 0,
    carriedCardId: null,
    potionUsedThisRoom: false,
    avoidedLastRoom: true,
    log: [entry, ...state.log],
    nextLogId: state.nextLogId + 1,
  }
}

export function resolveCard(
  state: GameState,
  cardId: string,
  mode: CombatMode = 'weapon'
): GameState {
  if (state.status !== 'playing') return state
  const idx = state.room.findIndex((c) => c.id === cardId)
  if (idx === -1) return state

  const card = state.room[idx]
  const remainingRoom = state.room.filter((c) => c.id !== cardId)
  const nextDeck = [...state.deck]
  let hp = state.hp
  let weapon = state.weapon
    ? { card: state.weapon.card, slain: [...state.weapon.slain] }
    : null
  let potionUsedThisRoom = state.potionUsedThisRoom
  let nextLogId = state.nextLogId
  const newLogs: LogEntry[] = []

  if (card.suit === 'hearts') {
    if (potionUsedThisRoom) {
      newLogs.push({
        id: nextLogId++,
        room: state.roomNumber,
        text: `Discarded ${cardShort(card)} — one potion per room`,
        delta: '+0',
        tone: 'neutral',
      })
    } else {
      const gained = Math.min(card.value, state.maxHp - hp)
      hp += gained
      potionUsedThisRoom = true
      newLogs.push({
        id: nextLogId++,
        room: state.roomNumber,
        text:
          gained < card.value
            ? `Drank ${cardShort(card)} (capped at 20 HP)`
            : `Drank ${cardShort(card)}`,
        delta: `+${gained}`,
        tone: gained > 0 ? 'pos' : 'neutral',
      })
    }
  } else if (card.suit === 'diamonds') {
    const replaced = weapon ? cardShort(weapon.card) : null
    weapon = { card, slain: [] }
    newLogs.push({
      id: nextLogId++,
      room: state.roomNumber,
      text: replaced
        ? `Equipped ${cardShort(card)} (dropped ${replaced})`
        : `Equipped ${cardShort(card)}`,
      tone: 'neutral',
    })
  } else {
    const usingWeapon = mode === 'weapon' && canUseWeaponOn(weapon, card)
    if (usingWeapon && weapon) {
      const damage = Math.max(0, card.value - weapon.card.value)
      hp = Math.max(0, hp - damage)
      weapon.slain.push(card)
      newLogs.push({
        id: nextLogId++,
        room: state.roomNumber,
        text: `Slew ${cardShort(card)} with ${cardShort(weapon.card)}`,
        delta: damage === 0 ? '0' : `−${damage}`,
        tone: damage === 0 ? 'pos' : 'neg',
      })
    } else {
      const damage = card.value
      hp = Math.max(0, hp - damage)
      newLogs.push({
        id: nextLogId++,
        room: state.roomNumber,
        text: `Fought ${cardShort(card)} barehanded`,
        delta: `−${damage}`,
        tone: 'neg',
      })
    }
  }

  let status: GameState['status'] = 'playing'
  let score = 0
  let bonusPotion = 0
  let remainingMonsterSum = 0
  let roomNumber = state.roomNumber
  let roomResolvedCount = state.roomResolvedCount + 1
  let carriedCardId = state.carriedCardId === card.id ? null : state.carriedCardId
  let avoidedLastRoom = state.avoidedLastRoom

  if (hp <= 0) {
    status = 'lost'
    remainingMonsterSum = remainingMonstersTotal([...remainingRoom, ...nextDeck])
    score = -remainingMonsterSum
    newLogs.push({
      id: nextLogId++,
      room: state.roomNumber,
      text: `Defeated — ${remainingMonsterSum} monster value left`,
      delta: String(score),
      tone: 'neg',
    })
  } else if (remainingRoom.length === 0 && nextDeck.length === 0) {
    status = 'won'
    if (hp === state.maxHp && card.suit === 'hearts') {
      bonusPotion = card.value
    }
    score = hp + bonusPotion
    newLogs.push({
      id: nextLogId++,
      room: state.roomNumber,
      text:
        bonusPotion > 0
          ? `Dungeon cleared with final potion bonus (+${bonusPotion})`
          : 'Dungeon cleared',
      delta: String(score),
      tone: 'pos',
    })
  } else if (remainingRoom.length === 1 && nextDeck.length > 0) {
    const carried = remainingRoom[0]
    carriedCardId = carried.id
    const drawCount = Math.min(3, nextDeck.length)
    const drawn = nextDeck.splice(0, drawCount)
    remainingRoom.push(...drawn)
    roomNumber += 1
    roomResolvedCount = 0
    potionUsedThisRoom = false
    avoidedLastRoom = false
    newLogs.push({
      id: nextLogId++,
      room: roomNumber,
      text: `${cardShort(carried)} carries into Room ${roomNumber}`,
      tone: 'neutral',
    })
  }

  return {
    ...state,
    hp,
    deck: nextDeck,
    room: remainingRoom,
    roomNumber,
    roomResolvedCount,
    carriedCardId,
    weapon,
    potionUsedThisRoom,
    avoidedLastRoom,
    lastResolvedCard: card,
    status,
    score,
    bonusPotion,
    remainingMonsterSum,
    log: [...newLogs.reverse(), ...state.log].slice(0, 24),
    nextLogId,
  }
}
