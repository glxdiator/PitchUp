import { Link } from 'react-router-dom'
import SportTag from '../ui/SportTag'
import { formatGameDate, formatMessageTime, formatTime } from '../../utils/formatters'
import { gameImage } from '../../constants/images'

/** One conversation in the chats list: the game, its latest message and when it landed. */
function ConversationRow({ room, currentUserId }) {
  const image = gameImage(room.game)
  const lastSenderIsMe = Number(room.lastMessage?.sender?.id) === Number(currentUserId)

  return (
    <li>
      <Link
        to={`/chat/${room.gameId}`}
        className="group zoom-frame flex items-center gap-stack-md px-stack-md py-stack-md hover:bg-surface-container transition-colors"
      >
        <div className="relative w-16 h-16 shrink-0 rounded bg-primary overflow-hidden border-2 border-outline-variant">
          {image ? (
            <img src={image} alt="" loading="lazy" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px] text-on-primary/40">
                {room.game?.sport?.icon || 'sports'}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-primary/20" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase truncate">{room.name}</h2>
            {room.game?.sport && <SportTag sport={room.game.sport} className="shrink-0" />}
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant truncate mt-1">
            {room.lastMessage
              ? `${lastSenderIsMe ? 'You' : room.lastMessage.sender?.name}: ${room.lastMessage.body}`
              : 'No messages yet'}
          </p>
          <p className="font-data-sm text-data-sm text-on-surface-variant mt-1">
            {formatGameDate(room.game?.date)} {formatTime(room.game?.startTime)} · {room.game?.venue}
          </p>
        </div>

        <span className="flex flex-col items-end gap-2 shrink-0">
          {room.lastMessage && (
            <span className="font-data-sm text-data-sm text-on-surface-variant">
              {formatMessageTime(room.lastMessage.createdAt)}
            </span>
          )}
          <span className="material-symbols-outlined text-[20px] text-primary transition-transform group-hover:translate-x-1">
            arrow_forward
          </span>
        </span>
      </Link>
    </li>
  )
}

export default ConversationRow
