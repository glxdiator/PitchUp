import Skeleton from './Skeleton'

/** Alternating message-bubble placeholders shown while chat history loads. */
function ChatSkeleton({ rows = 6 }) {
  return (
    <div className="flex flex-col gap-stack-md" role="status" aria-label="Loading messages">
      {Array.from({ length: rows }, (unused, index) => {
        const isOwn = index % 3 === 0
        return (
          <div key={index} className={isOwn ? 'flex justify-end' : 'flex items-end gap-2'}>
            {!isOwn && <Skeleton className="w-7 h-7 shrink-0" rounded="rounded-full" />}
            <Skeleton
              className={`h-10 ${index % 2 === 0 ? 'w-48' : 'w-64'} max-w-[75%]`}
              rounded="rounded-2xl"
            />
          </div>
        )
      })}
      <span className="sr-only">Loading messages</span>
    </div>
  )
}

export default ChatSkeleton
