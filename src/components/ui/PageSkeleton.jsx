import Skeleton from './Skeleton'

/**
 * Generic "content is loading" screen: a heading placeholder followed by a few blocks.
 * Used by pages whose layout is a single column of panels.
 */
function PageSkeleton({ rows = 3, withHeader = true }) {
  return (
    <div className="flex flex-col gap-stack-lg" role="status" aria-label="Loading content">
      {withHeader && (
        <div className="flex flex-col gap-stack-sm">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-56" />
        </div>
      )}
      {Array.from({ length: rows }, (unused, index) => (
        <Skeleton key={index} className="h-28 w-full" rounded="rounded-lg" />
      ))}
      <span className="sr-only">Loading</span>
    </div>
  )
}

export default PageSkeleton
