import { formatMessageTime } from '../../utils/formatters'

/** Sidebar list of the viewer's rooms; clicking one switches the open conversation. */
function ChatRoomList({ conversations, activeGameId, onSelect }) {
  return (
    <aside className="hidden md:flex md:w-80 flex-col border-r-2 border-primary bg-surface-container-lowest overflow-y-auto">
      <div className="px-stack-md py-stack-md border-b border-outline-variant">
        <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">Messages</h2>
      </div>

      {conversations.map((room) => {
        const isActive = Number(room.gameId) === Number(activeGameId)
        return (
          <button
            key={room.id}
            type="button"
            onClick={() => onSelect(room.gameId)}
            aria-current={isActive ? 'true' : undefined}
            className={
              isActive
                ? 'text-left px-stack-md py-stack-md border-b border-outline-variant bg-surface-container-high border-l-4 border-l-primary'
                : 'text-left px-stack-md py-stack-md border-b border-outline-variant hover:bg-surface-container transition-colors'
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-label-md font-label-md text-on-surface truncate">{room.name}</span>
              {room.lastMessage && (
                <span className="font-data-sm text-data-sm text-on-surface-variant shrink-0">
                  {formatMessageTime(room.lastMessage.createdAt)}
                </span>
              )}
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant truncate mt-1">
              {room.lastMessage ? room.lastMessage.body : 'No messages yet'}
            </p>
          </button>
        )
      })}
    </aside>
  )
}

export default ChatRoomList
