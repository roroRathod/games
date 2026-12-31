import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  PlayIcon,
  RotateIcon,
  ShieldIcon,
  SkipIcon,
  TrashIcon,
} from '../../components/Icons'
import { GameModeTabs } from '../../components/GameModeTabs'
import { rankLabel } from '../../components/PlayingCard'
import {
  DEFAULT_TRACKER,
  ScoreRun,
  TrackerState,
  appendScoreRun,
  loadHistory,
  loadTracker,
  saveHistory,
  saveTracker,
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
  const [tracker, setTracker] = useState<TrackerState>(() => loadTracker())
  const [history, setHistory] = useState<ScoreRun[]>(() => loadHistory())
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
    saveTracker(tracker)
  }, [tracker])

  const weaponEligible =
    tracker.weaponValue !== null &&
    (tracker.lastSlainValue === null || combatRank < tracker.lastSlainValue)

  const damageWithWeapon =
    tracker.weaponValue !== null ? Math.max(0, combatRank - tracker.weaponValue) : combatRank

  const hpPct = Math.max(0, Math.min(1, tracker.hp / tracker.maxHp))

  const flash = (msg: string) => {
    setFeedback(msg)
  }

  const adjustHp = (delta: number) => {
    setTracker((prev) => ({
      ...prev,
      hp: Math.max(0, Math.min(prev.maxHp, prev.hp + delta)),
    }))
  }

  const applyMonster = (useWeapon: boolean) => {
    if (useWeapon && weaponEligible && tracker.weaponValue !== null) {
      const dmg = damageWithWeapon
      setTracker((prev) => ({
        ...prev,
        hp: Math.max(0, prev.hp - dmg),
        lastSlainValue: combatRank,
      }))
      flash(
        `Slew ${rankLabel(combatRank)} with ${tracker.weaponValue}♦ (−${dmg} HP). Next weapon hit must be under ${combatRank}`
      )
    } else {
      setTracker((prev) => ({
        ...prev,
        hp: Math.max(0, prev.hp - combatRank),
      }))
      flash(`Fought ${rankLabel(combatRank)} barehanded (−${combatRank} HP)`)
    }
  }

  const applyPotion = () => {
    if (tracker.potionUsedThisRoom) {
      flash(`Potion ${potionRank}♥ discarded — already used one this room`)
      return
    }
    const gained = Math.min(potionRank, tracker.maxHp - tracker.hp)
    setTracker((prev) => ({
      ...prev,
      hp: Math.min(prev.maxHp, prev.hp + potionRank),
      potionUsedThisRoom: true,
    }))
    flash(
      gained < potionRank
        ? `Drank ${potionRank}♥ (+${gained} HP, capped at 20)`
        : `Drank ${potionRank}♥ (+${gained} HP)`
    )
  }

  const nextRoom = () => {
    setTracker((prev) => ({
      ...prev,
      room: prev.room + 1,
      potionUsedThisRoom: false,
      avoidedLastRoom: prev.avoidedThisRoom,
      avoidedThisRoom: false,
    }))
    flash(`Moved to Room ${tracker.room + 1}`)
  }

  const avoidRoom = () => {
    if (tracker.avoidedLastRoom) {
      flash('Cannot avoid two rooms in a row')
      return
    }
    setTracker((prev) => ({
      ...prev,
      room: prev.room + 1,
      potionUsedThisRoom: false,
      avoidedLastRoom: true,
      avoidedThisRoom: false,
    }))
    flash(`Avoided Room ${tracker.room} — entered Room ${tracker.room + 1} (cannot avoid next)`)
  }

  const resetTracker = () => {
    setTracker({ ...DEFAULT_TRACKER })
    setFeedback('Started fresh run at 20 HP')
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
      note: note.trim() || undefined,
    })
    setHistory(next)
    setNote('')
    setRemainingSum(0)
    setFinalPotionBonus(false)
    flash(`Saved ${endMode === 'win' ? 'win' : 'loss'} (${computedScore}) to history`)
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

  const wins = history.filter((r) => r.outcome === 'win').length
  const best = history.length ? Math.max(...history.map((r) => r.score)) : null
  const avg = history.length
    ? Math.round(history.reduce((s, r) => s + r.score, 0) / history.length)
    : null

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
          Tabletop companion — saved locally in this browser
        </p>
        <h1 className="page-title">Scoundrel scorekeeper</h1>
        <p className="page-sub">
          Track health, weapon durability, room actions, and final scores while playing
          with a real deck of cards.
        </p>
      </div>

      {/* Main tracker grid */}
      <section className="score-layout">
        {/* Left column: Health + Combat + Potion */}
        <div className="stack-md">
          <div className="surface-card tracker-card">
            <div className="tracker-hp-head">
              <div>
                <span className="hud-label">Health</span>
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

          {/* Resolve card against physical deck */}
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
                  {tracker.potionUsedThisRoom ? 'Used this room' : `+${Math.min(potionRank, tracker.maxHp - tracker.hp)} HP`}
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

          {/* Weapon selector */}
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
                  setTracker((prev) => ({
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
                    setTracker((prev) => ({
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

        {/* Right column: Log final score & cross-links */}
        <div className="stack-md">
          <div className="surface-card lab-card">
            <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <h2 className="suit-card-title">Log final score</h2>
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
                    onChange={(e) => setRemainingSum(Math.max(0, Number(e.target.value) || 0))}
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
                Final score
              </span>
              <span className={`score-num ${endMode === 'win' ? 'text-pos' : 'text-neg'}`}>
                {computedScore}
              </span>
            </div>

            <button type="button" className="btn btn-primary btn-lg" onClick={handleSaveRun}>
              Save run to history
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

      {/* Run history & stats */}
      <section className="rule-section">
        <div className="section-head section-head-row">
          <div>
            <h2 className="section-title">Run history</h2>
            <p className="section-desc">
              Scores from both physical games and the live room sandbox are stored here.
            </p>
          </div>
          {history.length > 0 && (
            <div className="row">
              {confirmClear ? (
                <>
                  <button type="button" className="btn btn-sm" onClick={() => setConfirmClear(false)}>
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
                <button type="button" className="btn btn-sm" onClick={() => setConfirmClear(true)}>
                  <TrashIcon size={14} />
                  Clear history
                </button>
              )}
            </div>
          )}
        </div>

        <div className="history-stats">
          <div className="surface-card history-stat-card">
            <span className="hud-label">Runs</span>
            <span className="score-num">{history.length}</span>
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

        {history.length === 0 ? (
          <div className="surface-card" style={{ padding: 24, marginTop: 16 }}>
            <span className="text-muted" style={{ fontSize: 14 }}>
              No saved runs yet. Finish a game above or in the{' '}
              <Link to="/rules/scoundrel#sandbox" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                live room sandbox
              </Link>{' '}
              to log your first score.
            </span>
          </div>
        ) : (
          <div className="history-table-wrap surface-card">
            <table className="history-table">
              <thead>
                <tr>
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
                {history.map((run) => (
                  <tr key={run.id}>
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
