import Skeleton from './Skeleton'

/** Skeleton for a list of rows with an avatar and two lines of text. */
function ListSkeleton({ rows = 4 }) {
  return (
    <ul className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest divide-y-2 divide-outline-variant overflow-hidden" role="status" aria-label="Loading list">
      {Array.from({ length: rows }, (unused, index) => (
        <li key={index} className="flex items-center gap-stack-md px-stack-md py-stack-md">
          <Skeleton className="w-16 h-16 shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </li>
      ))}
      <span className="sr-only">Loading</span>
    </ul>
  )
}

export default ListSkeleton
