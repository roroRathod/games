import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { PlayingCard } from '../../components/PlayingCard'
import { RotateIcon, ScoreIcon, ShieldIcon, SkipIcon } from '../../components/Icons'
import {
  GameState,
  avoidRoom,
  canUseWeaponOn,
  cardShort,
  createInitialState,
  getAvoidBlockReason,
  isMonster,
  resolveCard,
  weaponBlockReason,
} from './engine'
import { appendScoreRun } from './scoreStore'

export function ScoundrelSandbox() {
  const [game, setGame] = useState<GameState>(() => createInitialState())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [savedRun, setSavedRun] = useState(false)

  const selectedCard = game.room.find((c) => c.id === selectedId) ?? null
  const avoidReason = getAvoidBlockReason(game)
  const hpPct = Math.max(0, Math.min(1, game.hp / game.maxHp))
  const cardsLeftToPick =
    game.deck.length > 0 ? Math.max(0, game.room.length - 1) : game.room.length

  const reset = useCallback(() => {
    setGame(createInitialState())
    setSelectedId(null)
    setSavedRun(false)
  }, [])

  const handleSaveScore = useCallback(() => {
    if (game.status === 'playing' || savedRun) return
    appendScoreRun({
      outcome: game.status === 'won' ? 'win' : 'loss',
      score: game.score,
      rooms: game.roomNumber,
      source: 'sandbox',
    })
    setSavedRun(true)
  }, [game.status, game.score, game.roomNumber, savedRun])

  const handleAvoid = useCallback(() => {
    setGame((prev) => avoidRoom(prev))
    setSelectedId(null)
  }, [])

  const handleResolve = useCallback(
    (cardId: string, mode: 'weapon' | 'barehanded' = 'weapon') => {
      setGame((prev) => resolveCard(prev, cardId, mode))
      setSelectedId(null)
    },
    []
  )

  // Keyboard shortcuts: 1-4 select, W weapon, B barehanded, A avoid, R reset
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      const key = e.key.toLowerCase()
      if (key === 'r') {
        reset()
        return
      }
      if (game.status !== 'playing') return
      if (key === 'a' && getAvoidBlockReason(game) === null) {
        handleAvoid()
        return
      }
      if (['1', '2', '3', '4'].includes(key)) {
        const idx = Number(key) - 1
        const card = game.room[idx]
        if (!card) return
        if (!isMonster(card)) {
          handleResolve(card.id, 'weapon')
        } else {
          setSelectedId(card.id)
        }
        return
      }
      if (selectedCard && isMonster(selectedCard)) {
        if (key === 'w' && canUseWeaponOn(game.weapon, selectedCard)) {
          handleResolve(selectedCard.id, 'weapon')
        } else if (key === 'b') {
          handleResolve(selectedCard.id, 'barehanded')
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [game, selectedCard, handleAvoid, handleResolve, reset])

  const handleCardClick = (cardId: string) => {
    if (game.status !== 'playing') return
    const card = game.room.find((c) => c.id === cardId)
    if (!card) return
    if (isMonster(card)) {
      setSelectedId((prev) => (prev === cardId ? null : cardId))
    } else {
      handleResolve(card.id, 'weapon')
    }
  }

  const monsterSelected = selectedCard && isMonster(selectedCard) ? selectedCard : null
  const weaponAllowed = monsterSelected ? canUseWeaponOn(game.weapon, monsterSelected) : false
  const weaponDamage =
    monsterSelected && game.weapon
      ? Math.max(0, monsterSelected.value - game.weapon.card.value)
      : 0

  return (
    <div className="sandbox-shell">
      {/* HUD */}
      <div className="sandbox-hud">
        <div className="hud-stat">
          <span className="hud-label">Health</span>
          <span className="hud-value">
            <span className={game.hp <= 6 ? 'text-neg' : undefined}>{game.hp}</span>
            <span className="hud-sub">/ {game.maxHp}</span>
          </span>
          <div className="hp-track" aria-hidden="true">
            <div
              className={`hp-fill ${game.hp <= 6 ? 'hp-fill-low' : ''}`}
              style={{ transform: `scaleX(${hpPct})` }}
            />
          </div>
        </div>
        <div className="hud-stat">
          <span className="hud-label">Dungeon deck</span>
          <span className="hud-value">
            {game.deck.length}
            <span className="hud-sub">cards left</span>
          </span>
        </div>
        <div className="hud-stat">
          <span className="hud-label">Room</span>
          <span className="hud-value">
            {game.roomNumber}
            <span className="hud-sub">
              {game.status === 'playing'
                ? `${cardsLeftToPick} to pick`
                : 'finished'}
            </span>
          </span>
        </div>
        <div className="hud-stat">
          <span className="hud-label">Potion this room</span>
          <span className="hud-value">
            <span className={game.potionUsedThisRoom ? 'text-muted' : 'text-pos'}>
              {game.potionUsedThisRoom ? 'Used' : 'Ready'}
            </span>
          </span>
        </div>
      </div>

      <div className="sandbox-grid">
        {/* Main room board */}
        <div className="sandbox-board">
          {game.status !== 'playing' ? (
            <div
              className={`outcome-banner ${
                game.status === 'won' ? 'outcome-win' : 'outcome-loss'
              }`}
            >
              <div className="stack-sm" style={{ gap: 4 }}>
                <span className="action-bar-title">
                  {game.status === 'won' ? 'Dungeon cleared' : 'Defeated'}
                </span>
                <span className="action-bar-sub">
                  {game.status === 'won'
                    ? game.bonusPotion > 0
                      ? `Final HP 20 + last card potion ${game.bonusPotion}`
                      : `Final score equals remaining HP (${game.hp})`
                    : `Remaining monster total: ${game.remainingMonsterSum} across deck and room`}
                </span>
              </div>
              <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
                <span
                  className={`score-num ${
                    game.status === 'won' ? 'text-pos' : 'text-neg'
                  }`}
                >
                  {game.score}
                </span>
                <button
                  type="button"
                  className="btn"
                  disabled={savedRun}
                  onClick={handleSaveScore}
                >
                  <ScoreIcon size={15} />
                  {savedRun ? 'Saved' : 'Save score'}
                </button>
                <Link to="/score/scoundrel" className="btn">
                  History
                </Link>
                <button type="button" className="btn btn-primary" onClick={reset}>
                  <RotateIcon size={15} />
                  New run
                </button>
              </div>
            </div>
          ) : (
            <div className="room-cards-grid">
              {game.room.map((card, idx) => {
                const isCarried = card.id === game.carriedCardId
                const isSelected = card.id === selectedId
                return (
                  <div className="room-slot" key={card.id}>
                    <div className="room-slot-tag">
                      <span className={isCarried ? 'carried-badge' : undefined}>
                        {isCarried ? 'Carried' : `Slot ${idx + 1}`}
                      </span>
                      <span className="keycap hide-mobile">{idx + 1}</span>
                    </div>
                    <PlayingCard
                      card={card}
                      interactive
                      showRole
                      selected={isSelected}
                      onClick={() => handleCardClick(card.id)}
                    />
                  </div>
                )
              })}
            </div>
          )}

          {/* Contextual action bar */}
          {game.status === 'playing' && (
            <div className="action-bar">
              {monsterSelected ? (
                <>
                  <div className="action-bar-text">
                    <span className="action-bar-title">
                      Fight {cardShort(monsterSelected)} (value {monsterSelected.value})
                    </span>
                    <span className="action-bar-sub">
                      {weaponAllowed && game.weapon
                        ? `Choose ${cardShort(game.weapon.card)} to reduce damage, or save durability barehanded`
                        : weaponBlockReason(game.weapon, monsterSelected)}
                    </span>
                  </div>
                  <div className="action-bar-buttons">
                    {weaponAllowed && game.weapon && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleResolve(monsterSelected.id, 'weapon')}
                      >
                        <ShieldIcon size={15} />
                        Use {cardShort(game.weapon.card)} ({weaponDamage === 0 ? '0 dmg' : `−${weaponDamage}`})
                        <span className="keycap keycap-on-accent hide-mobile">W</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={weaponAllowed ? 'btn' : 'btn btn-primary'}
                      onClick={() => handleResolve(monsterSelected.id, 'barehanded')}
                    >
                      Barehanded (−{monsterSelected.value})
                      <span className={`keycap hide-mobile ${weaponAllowed ? '' : 'keycap-on-accent'}`}>
                        B
                      </span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="action-bar-text">
                  <span className="action-bar-title">
                    {game.deck.length > 0
                      ? `Resolve ${cardsLeftToPick} more ${cardsLeftToPick === 1 ? 'card' : 'cards'} in Room ${game.roomNumber}`
                      : `Final room — clear ${cardsLeftToPick} remaining ${cardsLeftToPick === 1 ? 'card' : 'cards'}`}
                  </span>
                  <span className="action-bar-sub">
                    Click a potion to heal, a diamond to equip, or a black card to choose how to fight
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Controls row */}
          <div className="sandbox-controls">
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn"
                disabled={avoidReason !== null}
                onClick={handleAvoid}
                title={avoidReason ?? 'Move all 4 cards to bottom of deck'}
              >
                <SkipIcon size={15} />
                Avoid room
                <span className="keycap hide-mobile">A</span>
              </button>
              {avoidReason && game.status === 'playing' && (
                <span className="text-muted" style={{ fontSize: 12 }}>
                  {avoidReason}
                </span>
              )}
            </div>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <Link to="/score/scoundrel" className="btn btn-sm">
                <ScoreIcon size={14} />
                Keep score
              </Link>
              <button type="button" className="btn btn-sm" onClick={reset}>
                <RotateIcon size={14} />
                New run
                <span className="keycap hide-mobile">R</span>
              </button>
            </div>
          </div>
        </div>

        {/* Side tray: Equipped weapon + slain stack + turn log */}
        <aside className="sandbox-side">
          <div>
            <h3 className="side-block-title">
              <span>Equipped weapon</span>
              <span className="mono text-muted" style={{ fontSize: 12 }}>
                {game.weapon
                  ? game.weapon.slain.length > 0
                    ? `Max < ${game.weapon.slain[game.weapon.slain.length - 1].value}`
                    : 'Fresh'
                  : 'None'}
              </span>
            </h3>
            <div className={`weapon-tray ${game.weapon ? 'weapon-tray-active' : ''}`}>
              {game.weapon ? (
                <>
                  <PlayingCard card={game.weapon.card} size="sm" />
                  <div className="stack-sm" style={{ gap: 6, flex: 1, minWidth: 120 }}>
                    <span style={{ fontSize: 13, fontWeight: 500 }}>
                      {cardShort(game.weapon.card)} — blocks {game.weapon.card.value}
                    </span>
                    {game.weapon.slain.length === 0 ? (
                      <span className="text-muted" style={{ fontSize: 12 }}>
                        No monsters slain yet
                      </span>
                    ) : (
                      <div className="slain-stack">
                        {game.weapon.slain.map((m) => (
                          <span className="slain-pill" key={m.id}>
                            {cardShort(m)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <span className="text-muted" style={{ fontSize: 13 }}>
                  Pick a Diamond card to equip a weapon
                </span>
              )}
            </div>
          </div>

          <div>
            <h3 className="side-block-title">
              <span>Turn log</span>
              <span className="mono text-muted" style={{ fontSize: 12 }}>
                {game.log.length}
              </span>
            </h3>
            <div className="log-list">
              {game.log.slice(0, 8).map((entry) => (
                <div className="log-row" key={entry.id}>
                  <span>{entry.text}</span>
                  {entry.delta && (
                    <span
                      className={`mono ${
                        entry.tone === 'pos'
                          ? 'log-row-pos'
                          : entry.tone === 'neg'
                          ? 'log-row-neg'
                          : 'text-muted'
                      }`}
                    >
                      {entry.delta}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
