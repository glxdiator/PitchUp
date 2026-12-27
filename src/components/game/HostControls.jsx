import { Link } from 'react-router-dom'

/**
 * Management panel shown only to the host of the game or to an administrator.
 * The API enforces the same rule, so hiding this is about not offering controls that
 * would be refused rather than about security.
 */
function HostControls({ game, isHost, onCancel }) {
  const buttonClass =
    'press w-full flex items-center justify-center gap-2 bg-surface border-2 border-primary text-primary py-3 px-4 text-label-md font-label-md font-bold uppercase hover:bg-primary hover:text-on-primary transition-colors'

  return (
    <div className="border-2 border-primary rounded-lg bg-surface-container p-stack-lg flex flex-col gap-stack-md">
      <span className="self-start inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-primary text-on-primary text-label-sm font-label-sm uppercase">
        <span className="material-symbols-outlined text-[14px]">{isHost ? 'sports' : 'shield_person'}</span>
        {isHost ? 'Host view' : 'Admin view'}
      </span>
      <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">Manage this game</h2>

      <Link to="/inbox" className={buttonClass}>
        <span className="material-symbols-outlined text-[18px]">inbox</span>
        Review requests
      </Link>
      <Link to={`/games/${game.id}/edit`} className={buttonClass}>
        <span className="material-symbols-outlined text-[18px]">edit</span>
        Edit game
      </Link>

      {game.status !== 'cancelled' && (
        <button
          type="button"
          onClick={onCancel}
          className="press w-full flex items-center justify-center gap-2 bg-surface border-2 border-tertiary text-tertiary py-3 px-4 text-label-md font-label-md font-bold uppercase hover:bg-tertiary hover:text-on-tertiary transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">block</span>
          Cancel game
        </button>
      )}
    </div>
  )
}

export default HostControls
