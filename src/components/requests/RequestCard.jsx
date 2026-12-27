import { Link } from 'react-router-dom'
import ChatAvatar from '../ui/ChatAvatar'
import RequestStatusPill from './RequestStatusPill'
import RequestActions from './RequestActions'
import { formatGameDate, formatTime, timeAgo } from '../../utils/formatters'

/** One row of the request inbox: the game it concerns, who sent it, and what can be done. */
function RequestCard({ request, isPending, onAccept, onDecline, onCancel }) {
  const isIncoming = request.type === 'incoming'

  return (
    <article className="card-lift border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden">
      <Link
        to={`/games/${request.gameId}`}
        className="group flex items-center justify-between gap-stack-md bg-surface-container-high px-stack-md py-stack-md hover:bg-surface-container transition-colors"
      >
        <span>
          <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">{request.gameTitle}</h2>
          <p className="font-data-sm text-data-sm text-on-surface-variant mt-1">
            {formatGameDate(request.gameDate)} {formatTime(request.gameStartTime)} · {request.gameVenue}
          </p>
        </span>
        <span className="material-symbols-outlined text-[20px] text-primary shrink-0 transition-transform group-hover:translate-x-1">
          arrow_forward
        </span>
      </Link>

      <div className="p-stack-md flex flex-col sm:flex-row sm:items-center gap-stack-md">
        <div className="flex items-start gap-stack-md flex-1">
          {isIncoming && <ChatAvatar src={request.player?.avatarUrl} name={request.player?.name} size="lg" />}

          <div className="flex flex-col gap-1">
            {isIncoming && (
              <Link
                to={`/users/${request.player?.id}`}
                className="text-label-md font-label-md text-primary hover:underline"
              >
                {request.player?.name}
              </Link>
            )}
            {isIncoming && request.player?.program && (
              <span className="font-data-sm text-data-sm text-on-surface-variant uppercase">
                {request.player.program}
              </span>
            )}
            {request.message && (
              <p className="font-body-md text-body-md text-on-surface-variant italic">
                &ldquo;{request.message}&rdquo;
              </p>
            )}
            <span className="font-data-sm text-data-sm text-on-surface-variant uppercase">
              {timeAgo(request.createdAt)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-stack-md shrink-0">
          <RequestStatusPill status={request.status} />
          <RequestActions
            request={request}
            isPending={isPending}
            onAccept={onAccept}
            onDecline={onDecline}
            onCancel={onCancel}
          />
        </div>
      </div>
    </article>
  )
}

export default RequestCard
