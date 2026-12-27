import { Link } from 'react-router-dom'
import SpotCounter from '../ui/SpotCounter'
import BackButton from '../ui/BackButton'
import { formatGameDate, formatTime } from '../../utils/formatters'

/** Title bar of the open conversation, with the live connection indicator. */
function ChatHeader({ game, gameId, connected }) {
  return (
    <div className="flex items-center justify-between gap-stack-md px-stack-md py-stack-md border-b-2 border-primary bg-surface-container-lowest">
      <div className="min-w-0">
        <BackButton to="/chats" label="Chats" className="md:hidden mb-stack-sm" />
        <h1 className="font-headline-sm text-headline-sm text-on-surface uppercase truncate">{game?.title}</h1>
        <p className="font-data-sm text-data-sm text-on-surface-variant mt-1">
          {game?.venue} · {formatGameDate(game?.date)} {formatTime(game?.startTime)}
        </p>
      </div>

      <div className="flex items-center gap-stack-md shrink-0">
        <div className="hidden sm:flex items-center gap-2">
          <SpotCounter filled={game?.spotsFilled || 0} total={game?.totalSpots || 0} />
          <span className="font-data-sm text-data-sm text-on-surface-variant">
            {game?.spotsFilled}/{game?.totalSpots}
          </span>
        </div>

        <span
          title={connected ? 'Connected' : 'Connecting...'}
          aria-label={connected ? 'Chat connected' : 'Chat connecting'}
          role="status"
          className={connected ? 'w-2.5 h-2.5 rounded-full bg-primary' : 'w-2.5 h-2.5 rounded-full bg-outline animate-pulse'}
        />

        <Link
          to={`/games/${gameId}`}
          className="bg-surface border-2 border-primary text-primary px-3 py-2 text-label-md font-label-md font-bold hover:bg-surface-container-high transition-colors"
        >
          View game
        </Link>
      </div>
    </div>
  )
}

export default ChatHeader
