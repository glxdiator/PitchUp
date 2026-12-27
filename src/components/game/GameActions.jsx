import { Link } from 'react-router-dom'

/**
 * The one call to action that applies to this viewer for this game.
 * Exactly one branch renders, decided by whether they host it, already play in it, have
 * a request outstanding, or the game is closed to them.
 */
function GameActions({ game, isHost, myParticipant, pendingRequest, onRequest }) {
  const canRequest = !isHost && !myParticipant && !pendingRequest && game.status === 'open' && game.spotsLeft > 0
  const isClosed = !isHost && !myParticipant && !pendingRequest && game.status !== 'open'
  const isFull =
    !isHost && !myParticipant && !pendingRequest && game.status === 'open' && game.spotsLeft <= 0

  const disabledClass =
    'w-full bg-surface border-2 border-outline-variant text-on-surface-variant py-3 px-4 text-label-md font-label-md font-bold disabled:opacity-60'

  return (
    <div className="flex flex-col gap-stack-md">
      {canRequest && (
        <button
          type="button"
          onClick={onRequest}
          className="primary-btn press w-full flex items-center justify-center gap-2 bg-primary text-on-primary py-4 px-4 text-label-md font-label-md font-bold uppercase hover:bg-primary-container transition-colors"
        >
          Request a spot
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
      )}

      {pendingRequest && (
        <button type="button" disabled className={disabledClass}>
          Request pending
        </button>
      )}

      {myParticipant && (
        <Link
          to={`/chat/${game.id}`}
          className="press w-full flex items-center justify-center gap-2 bg-surface border-2 border-primary text-primary py-4 px-4 text-label-md font-label-md font-bold uppercase hover:bg-primary hover:text-on-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">forum</span>
          Message the group
        </Link>
      )}

      {isClosed && (
        <button type="button" disabled className={`${disabledClass} capitalize`}>
          Game is {game.status}
        </button>
      )}

      {isFull && (
        <button type="button" disabled className={disabledClass}>
          Game is full
        </button>
      )}
    </div>
  )
}

export default GameActions
