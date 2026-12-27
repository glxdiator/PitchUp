/**
 * The buttons for one request. A host sees accept/decline on a pending incoming request;
 * the player who sent it sees withdraw. Anything already answered shows nothing.
 */
function RequestActions({ request, isPending, onAccept, onDecline, onCancel }) {
  if (request.status !== 'pending') return null

  if (request.type === 'incoming') {
    return (
      <>
        <button
          type="button"
          disabled={isPending}
          onClick={() => onDecline(request.id)}
          className="press bg-surface border-2 border-outline-variant text-on-surface px-4 py-2.5 text-label-md font-label-md font-bold uppercase hover:border-tertiary hover:text-tertiary transition-colors disabled:opacity-60"
        >
          Decline
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => onAccept(request.id)}
          className="primary-btn press inline-flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2.5 text-label-md font-label-md font-bold uppercase hover:bg-primary-container transition-colors disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[18px]">check</span>
          Accept
        </button>
      </>
    )
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => onCancel(request.id)}
      className="press bg-surface border-2 border-tertiary text-tertiary px-4 py-2.5 text-label-md font-label-md font-bold uppercase hover:bg-tertiary hover:text-on-tertiary transition-colors disabled:opacity-60"
    >
      Withdraw
    </button>
  )
}

export default RequestActions
