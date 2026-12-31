import { Link } from 'react-router-dom'
import { BookOpenIcon, PlayIcon, ScoreIcon } from './Icons'

interface GameModeTabsProps {
  slug: string
  active: 'rules' | 'play' | 'score'
  onPlayClick?: () => void
}

export function GameModeTabs({ slug, active, onPlayClick }: GameModeTabsProps) {
  return (
    <nav className="mode-tabs" aria-label="Game views">
      <Link
        to={`/rules/${slug}`}
        className={`mode-tab ${active === 'rules' ? 'mode-tab-active' : ''}`}
      >
        <BookOpenIcon size={15} />
        Rules
      </Link>
      {onPlayClick ? (
        <button
          type="button"
          onClick={onPlayClick}
          className={`mode-tab ${active === 'play' ? 'mode-tab-active' : ''}`}
        >
          <PlayIcon size={15} />
          Play
        </button>
      ) : (
        <Link
          to={`/rules/${slug}#sandbox`}
          className={`mode-tab ${active === 'play' ? 'mode-tab-active' : ''}`}
        >
          <PlayIcon size={15} />
          Play
        </Link>
      )}
      <Link
        to={`/score/${slug}`}
        className={`mode-tab ${active === 'score' ? 'mode-tab-active' : ''}`}
      >
        <ScoreIcon size={15} />
        Keep score
      </Link>
    </nav>
  )
}
