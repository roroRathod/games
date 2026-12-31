import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  PlayIcon,
  PlusIcon,
  RotateIcon,
  ShieldIcon,
  SkipIcon,
  TrashIcon,
  XIcon,
} from '../../components/Icons'
import { GameModeTabs } from '../../components/GameModeTabs'
import { rankLabel } from '../../components/PlayingCard'
import {
  DEFAULT_TRACKER,
  MultiTrackerStore,
  ScoreRun,
  TrackerState,
  appendScoreRun,
  createPlayer,
  loadHistory,
  loadPlayersStore,
  saveHistory,
  savePlayersStore,
} from './scoreStore'

const WEAPON_VALUES = [2, 3, 4, 5, 6, 7, 8, 9, 10]
const MONSTER_VALUES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]

function formatRunDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export function ScoundrelScorePage() {
  const [store, setStore] = useState<MultiTrackerStore>(() => loadPlayersStore())
  const [history, setHistory] = useState<ScoreRun[]>(() => loadHistory())
  const [newPlayerName, setNewPlayerName] = useState('')
  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [historyFilter, setHistoryFilter] = useState<string>('all')

  const [combatRank, setCombatRank] = useState<number>(8)
  const [potionRank, setPotionRank] = useState<number>(5)
  const [endMode, setEndMode] = useState<'win' | 'loss'>('win')
  const [finalPotionBonus, setFinalPotionBonus] = useState(false)
  const [finalPotionVal, setFinalPotionVal] = useState(6)
  const [remainingSum, setRemainingSum] = useState<number>(0)
  const [note, setNote] = useState('')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  useEffect(() => {
    savePlayersStore(store)
  }, [store])

  const activePlayer =
    store.players.find((p) => p.id === store.activePlayerId) ?? store.players[0]
  const tracker = activePlayer.tracker

  const updateActiveTracker = (updater: (prev: TrackerState) => TrackerState) => {
    setStore((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === activePlayer.id ? { ...p, tracker: updater(p.tracker) } : p
      ),
    }))
  }

  const selectPlayer = (id: string) => {
    setStore((prev) => ({ ...prev, activePlayerId: id }))
    const found = store.players.find((p) => p.id === id)
    if (found) setFeedback(`Switched to ${found.name}`)
  }

  const addPlayer = () => {
    const trimmed = newPlayerName.trim()
    const nextName = trimmed || `Player ${store.players.length + 1}`
    const player = createPlayer(nextName)
    setStore((prev) => ({
      players: [...prev.players, player],
      activePlayerId: player.id,
    }))
    setNewPlayerName('')
    setFeedback(`Added ${player.name} at 20 HP`)
  }

  const startRename = (id: string, name: string) => {
    setEditingPlayerId(id)
    setEditingName(name)
  }

  const commitRename = () => {
    if (!editingPlayerId) return
    const nextName = editingName.trim()
    if (nextName) {
      setStore((prev) => ({
        ...prev,
        players: prev.players.map((p) =>
          p.id === editingPlayerId ? { ...p, name: nextName } : p
        ),
      }))
    }
    setEditingPlayerId(null)
    setEditingName('')
  }

  const removePlayer = (id: string) => {
    if (store.players.length <= 1) return
    const target = store.players.find((p) => p.id === id)
    setStore((prev) => {
      const remaining = prev.players.filter((p) => p.id !== id)
      const nextActive =
        prev.activePlayerId === id ? remaining[0].id : prev.activePlayerId
      return { players: remaining, activePlayerId: nextActive }
    })
    if (historyFilter === id) setHistoryFilter('all')
    if (target) setFeedback(`Removed ${target.name}`)
  }

  const weaponEligible =
    tracker.weaponValue !== null &&
    (tracker.lastSlainValue === null || combatRank < tracker.lastSlainValue)

  const damageWithWeapon =
    tracker.weaponValue !== null ? Math.max(0, combatRank - tracker.weaponValue) : combatRank

  const hpPct = Math.max(0, Math.min(1, tracker.hp / tracker.maxHp))

  const adjustHp = (delta: number) => {
    updateActiveTracker((prev) => ({
      ...prev,
      hp: Math.max(0, Math.min(prev.maxHp, prev.hp + delta)),
    }))
  }

  const applyMonster = (useWeapon: boolean) => {
    if (useWeapon && weaponEligible && tracker.weaponValue !== null) {
      const dmg = damageWithWeapon
      updateActiveTracker((prev) => ({
        ...prev,
        hp: Math.max(0, prev.hp - dmg),
        lastSlainValue: combatRank,
      }))
      setFeedback(
        `${activePlayer.name}: slew ${rankLabel(combatRank)} with ${tracker.weaponValue}♦ (−${dmg} HP). Next weapon hit must be under ${combatRank}`
      )
    } else {
      updateActiveTracker((prev) => ({
        ...prev,
        hp: Math.max(0, prev.hp - combatRank),
      }))
      setFeedback(
        `${activePlayer.name}: fought ${rankLabel(combatRank)} barehanded (−${combatRank} HP)`
      )
    }
  }

  const applyPotion = () => {
    if (tracker.potionUsedThisRoom) {
      setFeedback(`${activePlayer.name}: ${potionRank}♥ discarded — already used one this room`)
      return
    }
    const gained = Math.min(potionRank, tracker.maxHp - tracker.hp)
    updateActiveTracker((prev) => ({
      ...prev,
      hp: Math.min(prev.maxHp, prev.hp + potionRank),
      potionUsedThisRoom: true,
    }))
    setFeedback(
      gained < potionRank
        ? `${activePlayer.name}: drank ${potionRank}♥ (+${gained} HP, capped at 20)`
        : `${activePlayer.name}: drank ${potionRank}♥ (+${gained} HP)`
    )
  }

  const nextRoom = () => {
    updateActiveTracker((prev) => ({
      ...prev,
      room: prev.room + 1,
      potionUsedThisRoom: false,
      avoidedLastRoom: prev.avoidedThisRoom,
      avoidedThisRoom: false,
    }))
    setFeedback(`${activePlayer.name}: moved to Room ${tracker.room + 1}`)
  }

  const avoidRoom = () => {
    if (tracker.avoidedLastRoom) {
      setFeedback(`${activePlayer.name}: cannot avoid two rooms in a row`)
      return
    }
    updateActiveTracker((prev) => ({
      ...prev,
      room: prev.room + 1,
      potionUsedThisRoom: false,
      avoidedLastRoom: true,
      avoidedThisRoom: false,
    }))
    setFeedback(
      `${activePlayer.name}: avoided Room ${tracker.room} — entered Room ${tracker.room + 1} (cannot avoid next)`
    )
  }

  const resetTracker = () => {
    updateActiveTracker(() => ({ ...DEFAULT_TRACKER }))
    setFeedback(`${activePlayer.name}: reset to 20 HP, Room 1`)
  }

  const resetAllPlayers = () => {
    setStore((prev) => ({
      ...prev,
      players: prev.players.map((p) => ({ ...p, tracker: { ...DEFAULT_TRACKER } })),
    }))
    setFeedback('Reset all players to 20 HP, Room 1')
  }

  const computedScore =
    endMode === 'win'
      ? tracker.hp === 20 && finalPotionBonus
        ? 20 + finalPotionVal
        : Math.max(1, tracker.hp)
      : -Math.max(0, remainingSum)

  const handleSaveRun = () => {
    const next = appendScoreRun({
      outcome: endMode,
      score: computedScore,
      rooms: tracker.room,
      source: 'table',
      playerId: activePlayer.id,
      playerName: activePlayer.name,
      note: note.trim() || undefined,
    })
    setHistory(next)
    setNote('')
    setRemainingSum(0)
    setFinalPotionBonus(false)
    setFeedback(`Saved ${activePlayer.name}'s ${endMode} (${computedScore})`)
  }

  const deleteRun = (id: string) => {
    const next = history.filter((r) => r.id !== id)
    setHistory(next)
    saveHistory(next)
  }

  const clearHistory = () => {
    setHistory([])
    saveHistory([])
    setConfirmClear(false)
  }

  const filteredHistory =
    historyFilter === 'all'
      ? history
      : history.filter((r) => r.playerId === historyFilter)

  const wins = filteredHistory.filter((r) => r.outcome === 'win').length
  const best = filteredHistory.length
    ? Math.max(...filteredHistory.map((r) => r.score))
    : null
  const avg = filteredHistory.length
    ? Math.round(
        filteredHistory.reduce((s, r) => s + r.score, 0) / filteredHistory.length
      )
    : null

  // Per-player leaderboard from saved history
  const leaderboard = store.players
    .map((p) => {
      const runs = history.filter((r) => r.playerId === p.id)
      const pBest = runs.length ? Math.max(...runs.map((r) => r.score)) : null
      const pWins = runs.filter((r) => r.outcome === 'win').length
      return { player: p, count: runs.length, wins: pWins, best: pBest }
    })
    .sort((a, b) => (b.best ?? -9999) - (a.best ?? -9999))

  return (
    <main className="container page-main enter">
      <div className="page-top-row">
        <Link to="/score/" className="btn btn-sm">
          <ArrowLeftIcon size={14} />
          All scorekeepers
        </Link>
        <GameModeTabs slug="scoundrel" active="score" />
      </div>

      <div className="page-header-block">
        <p className="mono text-muted" style={{ fontSize: 12, margin: '0 0 8px' }}>
          Multi-player tabletop tracker — saved locally in this browser
        </p>
        <h1 className="page-title">Scoundrel scorekeeper</h1>
        <p className="page-sub">
          Add everyone at the table so each player gets their own health, weapon, room,
          and score history.
        </p>
      </div>

      {/* Player switcher strip */}
      <section className="players-bar surface-card" aria-label="Players">
        <div className="players-chips">
          {store.players.map((p) => {
            const isActive = p.id === activePlayer.id
            const isEditing = editingPlayerId === p.id
            return (
              <div
                key={p.id}
                className={`player-chip ${isActive ? 'player-chip-active' : ''}`}
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      commitRename()
                    }}
                    className="row"
                    style={{ gap: 4 }}
                  >
                    <input
                      type="text"
                      value={editingName}
                      maxLength={18}
                      autoFocus
                      className="player-rename-input"
                      onChange={(e) => setEditingName(e.target.value)}
                      onBlur={commitRename}
                    />
                  </form>
                ) : (
                  <button
                    type="button"
                    className="player-chip-btn"
                    onClick={() => selectPlayer(p.id)}
                    onDoubleClick={() => startRename(p.id, p.name)}
                    title="Click to switch, double-click to rename"
                  >
                    <span className="player-chip-name">{p.name}</span>
                    <span className="mono player-chip-meta">
                      {p.tracker.hp} HP
                      {p.tracker.weaponValue !== null ? ` · ${p.tracker.weaponValue}♦` : ''}
                    </span>
                  </button>
                )}
                {store.players.length > 1 && !isEditing && (
                  <button
                    type="button"
                    className="player-chip-remove"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => removePlayer(p.id)}
                  >
                    <XIcon size={12} />
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <form
          className="add-player-form"
          onSubmit={(e) => {
            e.preventDefault()
            addPlayer()
          }}
        >
          <input
            type="text"
            placeholder="Add player name"
            value={newPlayerName}
            maxLength={18}
            className="text-input"
            style={{ height: 34, minWidth: 150, maxWidth: 200 }}
            onChange={(e) => setNewPlayerName(e.target.value)}
          />
          <button type="submit" className="btn btn-sm">
            <PlusIcon size={14} />
            Add player
          </button>
          {store.players.length > 1 && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={resetAllPlayers}
              title="Reset every player back to 20 HP and Room 1"
            >
              Reset all
            </button>
          )}
        </form>
      </section>

      {/* Side-by-side live overview when 2+ players */}
      {store.players.length > 1 && (
        <section className="players-overview" aria-label="All players live status">
          {leaderboard.map(({ player: p, best: pBest, wins: pWins, count }) => {
            const isActive = p.id === activePlayer.id
            const pct = Math.max(0, Math.min(1, p.tracker.hp / p.tracker.maxHp))
            return (
              <button
                key={p.id}
                type="button"
                className={`surface-card player-overview-card ${
                  isActive ? 'player-overview-active' : ''
                }`}
                onClick={() => selectPlayer(p.id)}
              >
                <div className="row" style={{ justifyContent: 'space-between', width: '100%' }}>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>{p.name}</span>
                  <span className="mono" style={{ fontSize: 13 }}>
                    <span className={p.tracker.hp <= 6 ? 'text-neg' : ''}>
                      {p.tracker.hp}
                    </span>
                    <span className="text-muted">/20</span>
                  </span>
                </div>
                <div className="hp-track" style={{ height: 5 }}>
                  <div
                    className={`hp-fill ${p.tracker.hp <= 6 ? 'hp-fill-low' : ''}`}
                    style={{ transform: `scaleX(${pct})` }}
                  />
                </div>
                <div
                  className="row mono text-muted"
                  style={{ justifyContent: 'space-between', width: '100%', fontSize: 11 }}
                >
                  <span>
                    R{p.tracker.room}
                    {p.tracker.weaponValue !== null ? ` · ${p.tracker.weaponValue}♦` : ''}
                    {p.tracker.lastSlainValue !== null
                      ? ` (<${p.tracker.lastSlainValue})`
                      : ''}
                  </span>
                  <span>
                    {count > 0 ? `Best ${pBest} · ${pWins}W` : 'No runs'}
                  </span>
                </div>
              </button>
            )
          })}
        </section>
      )}

      {/* Main tracker grid for active player */}
      <section className="score-layout">
        <div className="stack-md">
          <div className="surface-card tracker-card">
            <div className="tracker-hp-head">
              <div>
                <div className="row" style={{ gap: 8 }}>
                  <span className="hud-label">{activePlayer.name} — Health</span>
                  <button
                    type="button"
                    className="link-inline"
                    onClick={() => startRename(activePlayer.id, activePlayer.name)}
                  >
                    Rename
                  </button>
                </div>
                <div className="tracker-hp-num">
                  <span className={tracker.hp <= 6 ? 'text-neg' : undefined}>
                    {tracker.hp}
                  </span>
                  <span className="hud-sub" style={{ fontSize: 16 }}>
                    / {tracker.maxHp}
                  </span>
                </div>
              </div>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-sm" onClick={() => adjustHp(-5)}>
                  −5
                </button>
                <button type="button" className="btn btn-sm" onClick={() => adjustHp(-1)}>
                  −1
                </button>
                <button type="button" className="btn btn-sm" onClick={() => adjustHp(1)}>
                  +1
                </button>
                <button type="button" className="btn btn-sm" onClick={() => adjustHp(5)}>
                  +5
                </button>
              </div>
            </div>

            <div className="hp-track" style={{ height: 8 }} aria-hidden="true">
              <div
                className={`hp-fill ${tracker.hp <= 6 ? 'hp-fill-low' : ''}`}
                style={{ transform: `scaleX(${hpPct})` }}
              />
            </div>

            <div className="tracker-room-row">
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <span className="mono" style={{ fontSize: 14, fontWeight: 500 }}>
                  Room {tracker.room}
                </span>
                <span
                  className={`status-chip ${
                    tracker.potionUsedThisRoom ? '' : 'status-chip-pos'
                  }`}
                >
                  Potion {tracker.potionUsedThisRoom ? 'used' : 'ready'}
                </span>
                {tracker.avoidedLastRoom && (
                  <span className="status-chip status-chip-neg">No avoid</span>
                )}
              </div>
              <div className="row" style={{ flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={tracker.avoidedLastRoom}
                  onClick={avoidRoom}
                  title={
                    tracker.avoidedLastRoom
                      ? 'Cannot avoid two rooms in a row'
                      : 'Skip this room and advance'
                  }
                >
                  <SkipIcon size={14} />
                  Avoid
                </button>
                <button type="button" className="btn btn-primary btn-sm" onClick={nextRoom}>
                  Next room
                  <ArrowRightIcon size={14} />
                </button>
                <button type="button" className="btn btn-sm" onClick={resetTracker}>
                  <RotateIcon size={14} />
                  Reset
                </button>
              </div>
            </div>

            {feedback && (
              <div className="tracker-feedback" role="status">
                {feedback}
              </div>
            )}
          </div>

          <div className="score-subgrid">
            <div className="surface-card lab-card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h2 className="suit-card-title">Monster (♠ / ♣)</h2>
                <span className="mono text-muted" style={{ fontSize: 12 }}>
                  {rankLabel(combatRank)} = {combatRank}
                </span>
              </div>
              <div className="rank-grid">
                {MONSTER_VALUES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`rank-btn ${combatRank === v ? 'rank-btn-active' : ''}`}
                    onClick={() => setCombatRank(v)}
                  >
                    {rankLabel(v)}
                  </button>
                ))}
              </div>
              <div className="row" style={{ flexWrap: 'wrap', marginTop: 4 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!weaponEligible}
                  onClick={() => applyMonster(true)}
                >
                  <ShieldIcon size={15} />
                  {weaponEligible
                    ? `Weapon (${damageWithWeapon === 0 ? '0 dmg' : `−${damageWithWeapon}`})`
                    : tracker.weaponValue === null
                    ? 'No weapon'
                    : `Need < ${tracker.lastSlainValue}`}
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => applyMonster(false)}
                >
                  Barehanded (−{combatRank})
                </button>
              </div>
            </div>

            <div className="surface-card lab-card">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <h2 className="suit-card-title">Health potion (♥)</h2>
                <span className="mono text-muted" style={{ fontSize: 12 }}>
                  {tracker.potionUsedThisRoom
                    ? 'Used this room'
                    : `+${Math.min(potionRank, tracker.maxHp - tracker.hp)} HP`}
                </span>
              </div>
              <div className="rank-grid">
                {WEAPON_VALUES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`rank-btn ${potionRank === v ? 'rank-btn-active' : ''}`}
                    onClick={() => setPotionRank(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="row" style={{ flexWrap: 'wrap', marginTop: 4 }}>
                <button
                  type="button"
                  className={`btn ${tracker.potionUsedThisRoom ? '' : 'btn-primary'}`}
                  onClick={applyPotion}
                >
                  {tracker.potionUsedThisRoom
                    ? `Discard ${potionRank}♥ (limit 1)`
                    : `Drink ${potionRank}♥`}
                </button>
              </div>
            </div>
          </div>

          <div className="surface-card lab-card">
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <h2 className="suit-card-title">Equipped weapon (♦)</h2>
              <span className="mono text-muted" style={{ fontSize: 12 }}>
                {tracker.weaponValue !== null
                  ? tracker.lastSlainValue !== null
                    ? `${tracker.weaponValue}♦ — last slew ${rankLabel(tracker.lastSlainValue)} (next < ${tracker.lastSlainValue})`
                    : `${tracker.weaponValue}♦ — fresh`
                  : 'None equipped'}
              </span>
            </div>
            <div className="rank-grid">
              <button
                type="button"
                className={`rank-btn ${tracker.weaponValue === null ? 'rank-btn-active' : ''}`}
                onClick={() =>
                  updateActiveTracker((prev) => ({
                    ...prev,
                    weaponValue: null,
                    lastSlainValue: null,
                  }))
                }
              >
                None
              </button>
              {WEAPON_VALUES.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`rank-btn ${tracker.weaponValue === v ? 'rank-btn-active' : ''}`}
                  onClick={() =>
                    updateActiveTracker((prev) => ({
                      ...prev,
                      weaponValue: v,
                      lastSlainValue: null,
                    }))
                  }
                >
                  {v}♦
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="stack-md">
          <div className="surface-card lab-card">
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <h2 className="suit-card-title">Log {activePlayer.name}&apos;s score</h2>
              <div className="segmented">
                <button
                  type="button"
                  className={`seg-btn ${endMode === 'win' ? 'seg-btn-active' : ''}`}
                  onClick={() => setEndMode('win')}
                >
                  Won
                </button>
                <button
                  type="button"
                  className={`seg-btn ${endMode === 'loss' ? 'seg-btn-active' : ''}`}
                  onClick={() => setEndMode('loss')}
                >
                  Lost
                </button>
              </div>
            </div>

            {endMode === 'win' ? (
              <div className="stack-sm" style={{ gap: 12 }}>
                <div className="score-result" style={{ alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Remaining HP (adjust above if needed)
                  </span>
                  <span className="mono" style={{ fontSize: 16, fontWeight: 500 }}>
                    {Math.max(1, tracker.hp)}
                  </span>
                </div>
                <label className="row" style={{ fontSize: 13, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={finalPotionBonus}
                    disabled={tracker.hp < 20}
                    onChange={(e) => setFinalPotionBonus(e.target.checked)}
                  />
                  <span>
                    Last card was a Health Potion
                    {tracker.hp < 20 ? ' (only at 20 HP)' : ''}
                  </span>
                </label>
                {tracker.hp === 20 && finalPotionBonus && (
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <label htmlFor="final-pot" style={{ fontSize: 13 }}>
                      Final potion value
                    </label>
                    <select
                      id="final-pot"
                      className="select-input mono"
                      value={finalPotionVal}
                      onChange={(e) => setFinalPotionVal(Number(e.target.value))}
                    >
                      {WEAPON_VALUES.map((v) => (
                        <option key={v} value={v}>
                          {v}♥ (+{v})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            ) : (
              <div className="stack-sm" style={{ gap: 10 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <label htmlFor="rem-sum" style={{ fontSize: 13 }}>
                    Remaining monsters total
                  </label>
                  <input
                    id="rem-sum"
                    type="number"
                    min={0}
                    max={208}
                    value={remainingSum}
                    className="num-input mono"
                    onChange={(e) =>
                      setRemainingSum(Math.max(0, Number(e.target.value) || 0))
                    }
                  />
                </div>
                <span className="text-muted" style={{ fontSize: 12 }}>
                  Tap cards left in the Dungeon to add them up:
                </span>
                <div className="rank-grid">
                  {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((v) => (
                    <button
                      key={v}
                      type="button"
                      className="rank-btn"
                      onClick={() => setRemainingSum((s) => Math.min(208, s + v))}
                    >
                      +{rankLabel(v)}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="rank-btn"
                    onClick={() => setRemainingSum(0)}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <input
              type="text"
              placeholder="Optional note (e.g. saved 8♦ to the end)"
              value={note}
              maxLength={60}
              className="text-input"
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="score-result">
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                {activePlayer.name}&apos;s final score
              </span>
              <span className={`score-num ${endMode === 'win' ? 'text-pos' : 'text-neg'}`}>
                {computedScore}
              </span>
            </div>

            <button type="button" className="btn btn-primary btn-lg" onClick={handleSaveRun}>
              Save run for {activePlayer.name}
            </button>
          </div>

          <div className="surface-card lab-card">
            <h2 className="suit-card-title">Switch view</h2>
            <div className="stack-sm">
              <Link to="/rules/scoundrel" className="quick-link-row">
                <span className="row">
                  <BookOpenIcon size={16} className="text-muted" />
                  <span>Scoundrel rules</span>
                </span>
                <ArrowRightIcon size={15} className="text-muted" />
              </Link>
              <Link to="/rules/scoundrel#sandbox" className="quick-link-row">
                <span className="row">
                  <PlayIcon size={16} className="text-muted" />
                  <span>Play digital room</span>
                </span>
                <ArrowRightIcon size={15} className="text-muted" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Run history & filter */}
      <section className="rule-section">
        <div className="section-head section-head-row">
          <div>
            <h2 className="section-title">Run history</h2>
            <p className="section-desc">
              Filter by player to compare everyone&apos;s runs, wins, and best scores.
            </p>
          </div>
          <div className="row" style={{ flexWrap: 'wrap' }}>
            {store.players.length > 1 && (
              <div className="segmented" role="tablist" aria-label="Filter history">
                <button
                  type="button"
                  className={`seg-btn ${historyFilter === 'all' ? 'seg-btn-active' : ''}`}
                  onClick={() => setHistoryFilter('all')}
                >
                  All
                </button>
                {store.players.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`seg-btn ${historyFilter === p.id ? 'seg-btn-active' : ''}`}
                    onClick={() => setHistoryFilter(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
            {history.length > 0 &&
              (confirmClear ? (
                <>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setConfirmClear(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ borderColor: 'var(--negative)', color: 'var(--negative)' }}
                    onClick={clearHistory}
                  >
                    Clear all
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setConfirmClear(true)}
                >
                  <TrashIcon size={14} />
                  Clear
                </button>
              ))}
          </div>
        </div>

        <div className="history-stats">
          <div className="surface-card history-stat-card">
            <span className="hud-label">Runs</span>
            <span className="score-num">{filteredHistory.length}</span>
          </div>
          <div className="surface-card history-stat-card">
            <span className="hud-label">Wins</span>
            <span className="score-num text-pos">{wins}</span>
          </div>
          <div className="surface-card history-stat-card">
            <span className="hud-label">Best score</span>
            <span className={`score-num ${best !== null && best > 0 ? 'text-accent' : ''}`}>
              {best === null ? '—' : best}
            </span>
          </div>
          <div className="surface-card history-stat-card">
            <span className="hud-label">Average</span>
            <span className="score-num">{avg === null ? '—' : avg}</span>
          </div>
        </div>

        {filteredHistory.length === 0 ? (
          <div className="surface-card" style={{ padding: 24, marginTop: 16 }}>
            <span className="text-muted" style={{ fontSize: 14 }}>
              No saved runs yet for this filter. Log a game above or in the{' '}
              <Link
                to="/rules/scoundrel#sandbox"
                style={{ color: 'var(--accent)', textDecoration: 'underline' }}
              >
                live room sandbox
              </Link>
              .
            </span>
          </div>
        ) : (
          <div className="history-table-wrap surface-card">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Player</th>
                  <th>Date</th>
                  <th>Outcome</th>
                  <th>Source</th>
                  <th>Rooms</th>
                  <th>Note</th>
                  <th style={{ textAlign: 'right' }}>Score</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((run) => (
                  <tr key={run.id}>
                    <td style={{ fontWeight: 500 }}>{run.playerName}</td>
                    <td className="mono text-muted">{formatRunDate(run.date)}</td>
                    <td>
                      <span
                        className={`status-chip ${
                          run.outcome === 'win' ? 'status-chip-pos' : 'status-chip-neg'
                        }`}
                      >
                        {run.outcome === 'win' ? 'Win' : 'Loss'}
                      </span>
                    </td>
                    <td className="text-muted">
                      {run.source === 'sandbox' ? 'Sandbox' : 'Table'}
                    </td>
                    <td className="mono">{run.rooms}</td>
                    <td className="text-muted">{run.note || '—'}</td>
                    <td
                      className={`mono ${run.outcome === 'win' ? 'text-pos' : 'text-neg'}`}
                      style={{ textAlign: 'right', fontWeight: 500 }}
                    >
                      {run.score}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-icon btn-sm"
                        aria-label="Delete run"
                        onClick={() => deleteRun(run.id)}
                      >
                        <TrashIcon size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
