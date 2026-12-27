import { Link } from 'react-router-dom'
import SpotCounter from '../ui/SpotCounter'
import ChatAvatar from '../ui/ChatAvatar'
import GameActions from './GameActions'
import TeamSheet from './TeamSheet'

/** Sticky panel with capacity, the host, the viewer's call to action and the team sheet. */
function GameSidebar({ game, participants, isHost, myParticipant, pendingRequest, onRequest }) {
  return (
    <div className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg flex flex-col gap-stack-md">
      <div className="flex items-baseline justify-between">
        <span className="font-data-md text-data-lg text-primary">
          {game.spotsFilled}/{game.totalSpots}
        </span>
        <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">spots filled</span>
      </div>

      <SpotCounter filled={game.spotsFilled} total={game.totalSpots} size="lg" animate />

      {game.spotsLeft > 0 && game.status === 'open' && (
        <p className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
          <span className="material-symbols-outlined text-[16px] text-tertiary">group_add</span>
          {game.spotsLeft} spot{game.spotsLeft === 1 ? '' : 's'} still up for grabs
        </p>
      )}

      <Link
        to={`/users/${game.host.id}`}
        className="flex items-center justify-between gap-2 border-2 border-outline-variant rounded p-stack-md hover:border-primary hover:bg-surface-container transition-colors"
      >
        <span className="flex items-center gap-2">
          <ChatAvatar src={game.host.avatarUrl} name={game.host.name} size="lg" />
          <span className="flex flex-col">
            <span className="text-label-md font-label-md text-on-surface">{game.host.name}</span>
            <span className="text-label-sm font-label-sm text-on-surface-variant uppercase">Host</span>
          </span>
        </span>
        <span className="material-symbols-outlined text-[20px] text-primary">chevron_right</span>
      </Link>

      <GameActions
        game={game}
        isHost={isHost}
        myParticipant={myParticipant}
        pendingRequest={pendingRequest}
        onRequest={onRequest}
      />

      <TeamSheet participants={participants} spotsLeft={game.spotsLeft} />
    </div>
  )
}

export default GameSidebar
