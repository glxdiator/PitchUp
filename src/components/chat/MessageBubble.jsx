import ChatAvatar from '../ui/ChatAvatar'
import { formatClockTime } from '../../utils/formatters'
import { bubbleShape } from '../../utils/chatTimeline'

/** A single chat message, styled by whether it is the viewer's own and where it sits in a group. */
function MessageBubble({ message, isOwn, startsGroup, endsGroup, isRead, spacing }) {
  return (
    <div
      className={
        isOwn
          ? `animate-pop-in flex items-end gap-2 flex-row-reverse ${spacing}`
          : `animate-pop-in flex items-end gap-2 ${spacing}`
      }
    >
      {/* Only the last bubble of a block shows the avatar; the rest reserve the space. */}
      {!isOwn &&
        (endsGroup ? (
          <ChatAvatar src={message.sender?.avatarUrl} name={message.sender?.name} size="sm" />
        ) : (
          <span className="w-7 shrink-0" aria-hidden="true" />
        ))}

      <div
        className={
          isOwn
            ? `max-w-[75%] sm:max-w-md px-3 py-2 flex flex-wrap items-end justify-end gap-x-2 bg-primary text-on-primary ${bubbleShape(true, startsGroup, endsGroup)}`
            : `max-w-[75%] sm:max-w-md px-3 py-2 flex flex-wrap items-end justify-end gap-x-2 border border-outline-variant bg-surface-container-lowest text-on-surface ${bubbleShape(false, startsGroup, endsGroup)}`
        }
      >
        {!isOwn && startsGroup && (
          <span className="w-full text-label-sm font-label-sm text-primary">{message.sender?.name}</span>
        )}

        <span className="mr-auto font-body-md text-body-md whitespace-pre-line break-words">{message.body}</span>

        <span
          className={
            isOwn
              ? 'shrink-0 flex items-center gap-0.5 font-data-sm text-[11px] leading-none text-on-primary/70'
              : 'shrink-0 flex items-center gap-0.5 font-data-sm text-[11px] leading-none text-on-surface-variant/80'
          }
        >
          {formatClockTime(message.createdAt)}
          {isOwn && (
            <span
              role="img"
              aria-label={isRead ? 'Read' : 'Sent'}
              title={isRead ? 'Read' : 'Sent'}
              className="material-symbols-outlined text-[14px] leading-none"
            >
              {isRead ? 'done_all' : 'check'}
            </span>
          )}
        </span>
      </div>
    </div>
  )
}

export default MessageBubble
