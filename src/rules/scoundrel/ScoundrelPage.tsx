import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeftIcon, PlayIcon, RotateIcon, ScoreIcon, SuitIcon } from '../../components/Icons'
import { GameModeTabs } from '../../components/GameModeTabs'
import { CardData, PlayingCard, Suit, rankLabel } from '../../components/PlayingCard'
import { ScoundrelSandbox } from './ScoundrelSandbox'

const HERO_HAND: CardData[] = [
  { id: 'hero-s10', suit: 'spades', value: 10 },
  { id: 'hero-d6', suit: 'diamonds', value: 6 },
  { id: 'hero-h5', suit: 'hearts', value: 5 },
  { id: 'hero-cq', suit: 'clubs', value: 12 },
]

const DECK_SUITS: { suit: Suit; label: string; red: boolean }[] = [
  { suit: 'spades', label: 'Spades', red: false },
  { suit: 'clubs', label: 'Clubs', red: false },
  { suit: 'hearts', label: 'Hearts', red: true },
  { suit: 'diamonds', label: 'Diamonds', red: true },
]

const LAB_MONSTERS: CardData[] = [
  { id: 'lab-s10', suit: 'spades', value: 10 },
  { id: 'lab-c7', suit: 'clubs', value: 7 },
  { id: 'lab-s7', suit: 'spades', value: 7 },
  { id: 'lab-c4', suit: 'clubs', value: 4 },
]

export function ScoundrelPage() {
  const { hash } = useLocation()
  const [deckMode, setDeckMode] = useState<'dungeon' | 'full'>('dungeon')
  const [labSlain, setLabSlain] = useState<CardData[]>([])
  const [calcMode, setCalcMode] = useState<'win' | 'loss'>('win')
  const [calcHp, setCalcHp] = useState(14)
  const [calcLastPotion, setCalcLastPotion] = useState(false)
  const [calcPotionVal, setCalcPotionVal] = useState(8)
  const [calcRemaining, setCalcRemaining] = useState(32)

  useEffect(() => {
    if (hash === '#sandbox') {
      requestAnimationFrame(() => {
        document.getElementById('sandbox')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      })
    }
  }, [hash])

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const labLast = labSlain.length > 0 ? labSlain[labSlain.length - 1] : null

  const testLabMonster = (monster: CardData) => {
    if (labSlain.some((m) => m.id === monster.id)) return
    if (labLast && monster.value >= labLast.value) return
    setLabSlain((prev) => [...prev, monster])
  }

  const winScore = calcHp === 20 && calcLastPotion ? 20 + calcPotionVal : calcHp
  const displayScore = calcMode === 'win' ? winScore : -calcRemaining

  return (
    <main className="container page-main enter">
      <div className="page-top-row">
        <Link to="/rules/" className="btn btn-sm">
          <ArrowLeftIcon size={14} />
          All rules
        </Link>
        <GameModeTabs
          slug="scoundrel"
          active={hash === '#sandbox' ? 'play' : 'rules'}
          onPlayClick={() => scrollToId('sandbox')}
        />
      </div>

      {/* Hero split */}
      <section className="hero-split">
        <div>
          <p className="mono text-muted" style={{ fontSize: 12, margin: '0 0 8px' }}>
            Solo card game
          </p>
          <h1 className="page-title">Scoundrel</h1>
          <p className="page-sub">
            A single-player dungeon crawl played with 44 cards from a standard deck.
            Clear every room before your health hits zero, using Diamonds to blunt
            monsters and Hearts to recover.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => scrollToId('sandbox')}
            >
              <PlayIcon size={15} />
              Try live room
            </button>
            <Link to="/score/scoundrel" className="btn btn-lg">
              <ScoreIcon size={15} />
              Keep score
            </Link>
          </div>
        </div>

        <div className="hero-stage">
          <div className="card-fan" aria-label="Sample four-card Scoundrel room">
            {HERO_HAND.map((card, i) => (
              <div
                key={card.id}
                className={`card-fan-item card-fan-item-${i}`}
                style={{ zIndex: i }}
              >
                <PlayingCard card={card} showRole />
              </div>
            ))}
          </div>
          <div className="hero-stats-row">
            <div className="hero-stat">
              <span className="hero-stat-val">44</span>
              <span className="hero-stat-label">Dungeon cards</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-val">20</span>
              <span className="hero-stat-label">Starting HP</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-val">3 of 4</span>
              <span className="hero-stat-label">Cards per room</span>
            </div>
          </div>
        </div>
      </section>

      {/* Jump nav */}
      <nav className="jump-nav" aria-label="Rule sections">
        <a className="jump-link" href="#setup">Setup</a>
        <a className="jump-link" href="#suits">Card types</a>
        <a className="jump-link" href="#rooms">Room loop</a>
        <a className="jump-link" href="#combat">Weapons &amp; potions</a>
        <a className="jump-link" href="#sandbox">Live sandbox</a>
        <a className="jump-link" href="#scoring">Scoring</a>
        <Link className="jump-link" to="/score/scoundrel">Scorekeeper</Link>
      </nav>

      {/* Setup: 52 -> 44 */}
      <section className="rule-section" id="setup">
        <div className="section-head section-head-row">
          <div>
            <h2 className="section-title">1. Prepare the 44-card Dungeon</h2>
            <p className="section-desc">
              Remove both Jokers, all red face cards (J, Q, K of Hearts and Diamonds),
              and both red Aces. Shuffle the remaining 44 cards face down and set your
              health to 20.
            </p>
          </div>
          <div className="segmented" role="tablist" aria-label="Deck view">
            <button
              type="button"
              role="tab"
              aria-selected={deckMode === 'full'}
              className={`seg-btn ${deckMode === 'full' ? 'seg-btn-active' : ''}`}
              onClick={() => setDeckMode('full')}
            >
              52-card deck
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={deckMode === 'dungeon'}
              className={`seg-btn ${deckMode === 'dungeon' ? 'seg-btn-active' : ''}`}
              onClick={() => setDeckMode('dungeon')}
            >
              44-card Dungeon
            </button>
          </div>
        </div>

        <div className="deck-panel">
          {DECK_SUITS.map(({ suit, label, red }) => (
            <div className="deck-suit-row" key={suit}>
              <div className="deck-suit-label">
                <SuitIcon
                  suit={suit}
                  className={red ? 'text-neg' : undefined}
                />
                <span>{label}</span>
              </div>
              <div className="deck-chips">
                {Array.from({ length: 13 }, (_, idx) => idx + 2).map((val) => {
                  const removed = deckMode === 'dungeon' && red && val >= 11
                  return (
                    <span
                      key={val}
                      className={[
                        'deck-chip',
                        red ? 'deck-chip-red' : '',
                        removed ? 'deck-chip-removed' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {rankLabel(val)}
                    </span>
                  )
                })}
              </div>
            </div>
          ))}

          <div className="deck-summary-bar">
            <div className="deck-summary-item">
              <span className="deck-summary-num">
                {deckMode === 'dungeon' ? 44 : 52}
              </span>
              <span className="deck-summary-lbl">Cards in play</span>
            </div>
            <div className="deck-summary-item">
              <span className="deck-summary-num">26</span>
              <span className="deck-summary-lbl">Monsters (black suits)</span>
            </div>
            <div className="deck-summary-item">
              <span className="deck-summary-num">
                {deckMode === 'dungeon' ? 9 : 13}
              </span>
              <span className="deck-summary-lbl">Weapons (Diamonds)</span>
            </div>
            <div className="deck-summary-item">
              <span className="deck-summary-num">
                {deckMode === 'dungeon' ? 9 : 13}
              </span>
              <span className="deck-summary-lbl">Potions (Hearts)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Card meanings */}
      <section className="rule-section" id="suits">
        <div className="section-head">
          <h2 className="section-title">2. Card suits and values</h2>
          <p className="section-desc">
            Number cards equal their face value. Only black suits keep face cards and Aces.
          </p>
        </div>

        <div className="suit-grid">
          <div className="surface-card suit-card">
            <div className="suit-card-head">
              <h3 className="suit-card-title">Monsters</h3>
              <PlayingCard card={{ id: 'demo-s14', suit: 'spades', value: 14 }} size="sm" />
            </div>
            <p className="suit-card-body">
              All Spades and Clubs are monsters. Fight them barehanded for full damage,
              or subtract your equipped weapon value.
            </p>
            <div className="suit-card-meta">26 cards — values 2 to 14</div>
          </div>

          <div className="surface-card suit-card">
            <div className="suit-card-head">
              <h3 className="suit-card-title">Weapons</h3>
              <PlayingCard card={{ id: 'demo-d8', suit: 'diamonds', value: 8 }} size="sm" />
            </div>
            <p className="suit-card-body">
              Diamonds equip immediately and replace any old weapon. You can only hold
              one weapon at a time.
            </p>
            <div className="suit-card-meta">9 cards — values 2 to 10</div>
          </div>

          <div className="surface-card suit-card">
            <div className="suit-card-head">
              <h3 className="suit-card-title">Health potions</h3>
              <PlayingCard card={{ id: 'demo-h7', suit: 'hearts', value: 7 }} size="sm" />
            </div>
            <p className="suit-card-body">
              Hearts restore health up to 20. Only one potion works per room — a second
              Heart resolved in the same room is discarded.
            </p>
            <div className="suit-card-meta">9 cards — values 2 to 10</div>
          </div>
        </div>

        <div className="value-strip">
          <div className="value-cell">
            <span>Jack</span>
            <span className="mono text-muted">11</span>
          </div>
          <div className="value-cell">
            <span>Queen</span>
            <span className="mono text-muted">12</span>
          </div>
          <div className="value-cell">
            <span>King</span>
            <span className="mono text-muted">13</span>
          </div>
          <div className="value-cell">
            <span>Ace</span>
            <span className="mono text-muted">14</span>
          </div>
        </div>
      </section>

      {/* Room loop */}
      <section className="rule-section" id="rooms">
        <div className="section-head">
          <h2 className="section-title">3. Navigating a room</h2>
          <p className="section-desc">
            Every turn follows the same tight loop until the Dungeon deck is empty.
          </p>
        </div>

        <div className="suit-grid">
          <div className="surface-card suit-card">
            <span className="mono text-accent" style={{ fontSize: 12 }}>Step 1</span>
            <h3 className="suit-card-title">Reveal 4 cards</h3>
            <p className="suit-card-body">
              Flip cards off the top of the Dungeon until 4 face-up cards sit in front of
              you. That row is the current room.
            </p>
          </div>
          <div className="surface-card suit-card">
            <span className="mono text-accent" style={{ fontSize: 12 }}>Step 2</span>
            <h3 className="suit-card-title">Resolve 3, leave 1</h3>
            <p className="suit-card-body">
              Interact with 3 cards in any order. The 4th stays on the table and anchors
              the next room when you draw 3 new cards.
            </p>
          </div>
          <div className="surface-card suit-card">
            <span className="mono text-accent" style={{ fontSize: 12 }}>Option</span>
            <h3 className="suit-card-title">Avoid the room</h3>
            <p className="suit-card-body">
              Before acting, scoop all 4 cards to the bottom of the Dungeon and deal 4 new
              ones. You cannot avoid two rooms in a row.
            </p>
          </div>
        </div>
      </section>

      {/* Combat & durability interactive lab */}
      <section className="rule-section" id="combat">
        <div className="section-head">
          <h2 className="section-title">4. Weapon degradation &amp; potion cap</h2>
          <p className="section-desc">
            Once a weapon kills a monster, place it on the weapon. Each later monster
            fought with that weapon must be strictly lower in value than the last one slain.
          </p>
        </div>

        <div className="lab-grid">
          <div className="surface-card lab-card">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 className="suit-card-title">Try a 5♦ blade</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setLabSlain([])}
              >
                <RotateIcon size={13} />
                Reset
              </button>
            </div>
            <p className="section-desc">
              Click monsters in sequence. Notice how slaying 7♣ blocks both 7♠ (equal) and
              10♠ (higher), while 4♣ still works.
            </p>
            <div className="lab-monsters">
              {LAB_MONSTERS.map((m) => {
                const slain = labSlain.some((s) => s.id === m.id)
                const blocked = !slain && labLast !== null && m.value >= labLast.value
                return (
                  <PlayingCard
                    key={m.id}
                    card={m}
                    interactive={!slain && !blocked}
                    dim={slain || blocked}
                    onClick={() => testLabMonster(m)}
                  />
                )
              })}
            </div>
            <div className="score-result" style={{ alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                {labLast
                  ? `Last slain: ${rankLabel(labLast.value)} — next must be under ${labLast.value}`
                  : 'Fresh blade — can hit any monster (take max(0, monster − 5))'}
              </span>
              <span className="mono text-accent" style={{ fontSize: 13 }}>
                {labSlain.length} slain
              </span>
            </div>
          </div>

          <div className="surface-card lab-card">
            <h3 className="suit-card-title">Health potion rules</h3>
            <div className="stack-sm" style={{ gap: 12 }}>
              <div className="score-result" style={{ alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>Cap at 20 HP</div>
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    At 16 HP, drinking 8♥ heals only +4.
                  </div>
                </div>
                <span className="mono text-pos">16 → 20</span>
              </div>
              <div className="score-result" style={{ alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>One per room</div>
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    A second Heart in the same room is discarded.
                  </div>
                </div>
                <span className="mono text-muted">+0 HP</span>
              </div>
              <div className="score-result" style={{ alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>Barehanded option</div>
                  <div className="text-muted" style={{ fontSize: 13 }}>
                    You can always skip your weapon to preserve it for later.
                  </div>
                </div>
                <span className="mono">Allowed</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live playable sandbox */}
      <section className="rule-section" id="sandbox">
        <div className="section-head section-head-row">
          <div>
            <h2 className="section-title">5. Live room sandbox</h2>
            <p className="section-desc">
              Play through a real shuffled 44-card Dungeon to see rollover, weapon stacking,
              potion limits, and scoring in action.
            </p>
          </div>
          <Link to="/score/scoundrel" className="btn btn-sm">
            <ScoreIcon size={14} />
            Open scorekeeper
          </Link>
        </div>
        <ScoundrelSandbox />
      </section>

      {/* Scoring calculator */}
      <section className="rule-section" id="scoring">
        <div className="section-head section-head-row">
          <div>
            <h2 className="section-title">6. End of game &amp; scoring</h2>
            <p className="section-desc">
              All wins score positive (1 to 30). All losses score negative based on
              monsters left behind.
            </p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={`seg-btn ${calcMode === 'win' ? 'seg-btn-active' : ''}`}
              onClick={() => setCalcMode('win')}
            >
              Cleared Dungeon
            </button>
            <button
              type="button"
              className={`seg-btn ${calcMode === 'loss' ? 'seg-btn-active' : ''}`}
              onClick={() => setCalcMode('loss')}
            >
              HP hit 0
            </button>
          </div>
        </div>

        <div className="surface-card lab-card">
          {calcMode === 'win' ? (
            <>
              <div className="stack-sm">
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <label htmlFor="calc-hp" style={{ fontSize: 14 }}>
                    Remaining HP
                  </label>
                  <span className="mono">{calcHp}</span>
                </div>
                <input
                  id="calc-hp"
                  type="range"
                  min={1}
                  max={20}
                  value={calcHp}
                  className="range-input"
                  onChange={(e) => setCalcHp(Number(e.target.value))}
                />
              </div>

              <label className="row" style={{ fontSize: 14, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={calcLastPotion}
                  disabled={calcHp < 20}
                  onChange={(e) => setCalcLastPotion(e.target.checked)}
                />
                <span>
                  Last card was a Health Potion
                  {calcHp < 20 ? ' (only applies at 20 HP)' : ''}
                </span>
              </label>

              {calcHp === 20 && calcLastPotion && (
                <div className="stack-sm">
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <label htmlFor="calc-pot" style={{ fontSize: 14 }}>
                      Final potion value
                    </label>
                    <span className="mono">{calcPotionVal}</span>
                  </div>
                  <input
                    id="calc-pot"
                    type="range"
                    min={2}
                    max={10}
                    value={calcPotionVal}
                    className="range-input"
                    onChange={(e) => setCalcPotionVal(Number(e.target.value))}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="stack-sm">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="calc-rem" style={{ fontSize: 14 }}>
                  Sum of monsters left in Dungeon &amp; room
                </label>
                <span className="mono">{calcRemaining}</span>
              </div>
              <input
                id="calc-rem"
                type="range"
                min={2}
                max={208}
                value={calcRemaining}
                className="range-input"
                onChange={(e) => setCalcRemaining(Number(e.target.value))}
              />
            </div>
          )}

          <div className="score-result">
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
              {calcMode === 'win'
                ? calcHp === 20 && calcLastPotion
                  ? `20 HP + final ${calcPotionVal}♥ bonus`
                  : `Remaining HP (${calcHp})`
                : `0 − ${calcRemaining} remaining monster value`}
            </span>
            <span className={`score-num ${calcMode === 'win' ? 'text-pos' : 'text-neg'}`}>
              {displayScore}
            </span>
          </div>

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <Link to="/score/scoundrel" className="btn btn-primary">
              <ScoreIcon size={15} />
              Track a real game in Scorekeeper
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
