export interface ScoreRun {
  id: string
  date: string
  outcome: 'win' | 'loss'
  score: number
  rooms: number
  source: 'table' | 'sandbox'
  playerId: string
  playerName: string
  note?: string
}

export interface TrackerState {
  hp: number
  maxHp: number
  room: number
  weaponValue: number | null // 2..10
  lastSlainValue: number | null // 2..14
  potionUsedThisRoom: boolean
  avoidedLastRoom: boolean
  avoidedThisRoom: boolean
}

export interface PlayerTracker {
  id: string
  name: string
  tracker: TrackerState
}

export interface MultiTrackerStore {
  players: PlayerTracker[]
  activePlayerId: string
}

const HISTORY_KEY = 'roro_scoundrel_history_v1'
const OLD_TRACKER_KEY = 'roro_scoundrel_tracker_v1'
const PLAYERS_KEY = 'roro_scoundrel_players_v1'

export const DEFAULT_TRACKER: TrackerState = {
  hp: 20,
  maxHp: 20,
  room: 1,
  weaponValue: null,
  lastSlainValue: null,
  potionUsedThisRoom: false,
  avoidedLastRoom: false,
  avoidedThisRoom: false,
}

function sanitizeTracker(raw: Partial<TrackerState> | undefined): TrackerState {
  if (!raw) return { ...DEFAULT_TRACKER }
  return {
    hp: typeof raw.hp === 'number' ? Math.max(0, Math.min(20, raw.hp)) : 20,
    maxHp: 20,
    room: typeof raw.room === 'number' ? Math.max(1, raw.room) : 1,
    weaponValue: typeof raw.weaponValue === 'number' ? raw.weaponValue : null,
    lastSlainValue: typeof raw.lastSlainValue === 'number' ? raw.lastSlainValue : null,
    potionUsedThisRoom: Boolean(raw.potionUsedThisRoom),
    avoidedLastRoom: Boolean(raw.avoidedLastRoom),
    avoidedThisRoom: Boolean(raw.avoidedThisRoom),
  }
}

export function createPlayer(name: string): PlayerTracker {
  return {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim() || 'Player',
    tracker: { ...DEFAULT_TRACKER },
  }
}

export function loadPlayersStore(): MultiTrackerStore {
  try {
    const raw = localStorage.getItem(PLAYERS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MultiTrackerStore>
      if (Array.isArray(parsed.players) && parsed.players.length > 0) {
        const players = parsed.players.map((p, i) => ({
          id: typeof p.id === 'string' && p.id ? p.id : `p-init-${i}`,
          name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `Player ${i + 1}`,
          tracker: sanitizeTracker(p.tracker),
        }))
        const activePlayerId = players.some((p) => p.id === parsed.activePlayerId)
          ? (parsed.activePlayerId as string)
          : players[0].id
        return { players, activePlayerId }
      }
    }

    // Migrate old single-player tracker if present
    const oldRaw = localStorage.getItem(OLD_TRACKER_KEY)
    const oldTracker = oldRaw
      ? sanitizeTracker(JSON.parse(oldRaw) as Partial<TrackerState>)
      : { ...DEFAULT_TRACKER }
    const initial: PlayerTracker = {
      id: 'p-default',
      name: 'Player 1',
      tracker: oldTracker,
    }
    return { players: [initial], activePlayerId: initial.id }
  } catch {
    const fallback: PlayerTracker = {
      id: 'p-default',
      name: 'Player 1',
      tracker: { ...DEFAULT_TRACKER },
    }
    return { players: [fallback], activePlayerId: fallback.id }
  }
}

export function savePlayersStore(store: MultiTrackerStore): void {
  try {
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(store))
    const active = store.players.find((p) => p.id === store.activePlayerId) ?? store.players[0]
    if (active) {
      localStorage.setItem(OLD_TRACKER_KEY, JSON.stringify(active.tracker))
    }
  } catch {
    // Ignore storage errors
  }
}

// Keep compatibility helper for ScoreIndexPage preview
export function loadTracker(): TrackerState {
  const store = loadPlayersStore()
  const active = store.players.find((p) => p.id === store.activePlayerId) ?? store.players[0]
  return active ? active.tracker : { ...DEFAULT_TRACKER }
}

export function loadHistory(): ScoreRun[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map((r: Partial<ScoreRun>) => ({
      id: String(r.id ?? `${Date.now()}`),
      date: String(r.date ?? new Date().toISOString()),
      outcome: r.outcome === 'win' ? 'win' : 'loss',
      score: typeof r.score === 'number' ? r.score : 0,
      rooms: typeof r.rooms === 'number' ? r.rooms : 1,
      source: r.source === 'sandbox' ? 'sandbox' : 'table',
      playerId: typeof r.playerId === 'string' && r.playerId ? r.playerId : 'p-default',
      playerName:
        typeof r.playerName === 'string' && r.playerName.trim()
          ? r.playerName.trim()
          : 'Player 1',
      note: typeof r.note === 'string' && r.note ? r.note : undefined,
    }))
  } catch {
    return []
  }
}

export function saveHistory(runs: ScoreRun[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(runs))
  } catch {
    // Ignore storage errors
  }
}

export function appendScoreRun(
  run: Omit<ScoreRun, 'id' | 'date' | 'playerId' | 'playerName'> & {
    playerId?: string
    playerName?: string
  }
): ScoreRun[] {
  const existing = loadHistory()
  const store = loadPlayersStore()
  const active = store.players.find((p) => p.id === store.activePlayerId) ?? store.players[0]
  const entry: ScoreRun = {
    outcome: run.outcome,
    score: run.score,
    rooms: run.rooms,
    source: run.source,
    note: run.note,
    playerId: run.playerId ?? active?.id ?? 'p-default',
    playerName: run.playerName ?? active?.name ?? 'Player 1',
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString(),
  }
  const next = [entry, ...existing].slice(0, 200)
  saveHistory(next)
  return next
}
