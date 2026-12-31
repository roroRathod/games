export interface ScoreRun {
  id: string
  date: string
  outcome: 'win' | 'loss'
  score: number
  rooms: number
  source: 'table' | 'sandbox'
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

const HISTORY_KEY = 'roro_scoundrel_history_v1'
const TRACKER_KEY = 'roro_scoundrel_tracker_v1'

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

export function loadTracker(): TrackerState {
  try {
    const raw = localStorage.getItem(TRACKER_KEY)
    if (!raw) return { ...DEFAULT_TRACKER }
    const parsed = JSON.parse(raw) as Partial<TrackerState>
    return {
      hp: typeof parsed.hp === 'number' ? Math.max(0, Math.min(20, parsed.hp)) : 20,
      maxHp: 20,
      room: typeof parsed.room === 'number' ? Math.max(1, parsed.room) : 1,
      weaponValue:
        typeof parsed.weaponValue === 'number' ? parsed.weaponValue : null,
      lastSlainValue:
        typeof parsed.lastSlainValue === 'number' ? parsed.lastSlainValue : null,
      potionUsedThisRoom: Boolean(parsed.potionUsedThisRoom),
      avoidedLastRoom: Boolean(parsed.avoidedLastRoom),
      avoidedThisRoom: Boolean(parsed.avoidedThisRoom),
    }
  } catch {
    return { ...DEFAULT_TRACKER }
  }
}

export function saveTracker(state: TrackerState): void {
  try {
    localStorage.setItem(TRACKER_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage errors
  }
}

export function loadHistory(): ScoreRun[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as ScoreRun[]) : []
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

export function appendScoreRun(run: Omit<ScoreRun, 'id' | 'date'>): ScoreRun[] {
  const existing = loadHistory()
  const entry: ScoreRun = {
    ...run,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: new Date().toISOString(),
  }
  const next = [entry, ...existing].slice(0, 100)
  saveHistory(next)
  return next
}
