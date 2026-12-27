import Skeleton from './Skeleton'

/** Skeleton matching the admin users table while its data loads. */
function TableSkeleton({ rows = 5, columns = 5 }) {
  return (
    <div className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden" role="status" aria-label="Loading table">
      <div className="bg-surface-container border-b-2 border-outline-variant px-stack-md py-stack-md">
        <Skeleton className="h-4 w-40" />
      </div>
      {Array.from({ length: rows }, (unused, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-stack-md px-stack-md py-stack-md border-b border-outline-variant last:border-0">
          <Skeleton className="w-9 h-9 shrink-0" rounded="rounded-full" />
          {Array.from({ length: columns - 1 }, (u, colIndex) => (
            <Skeleton key={colIndex} className="h-4 flex-1" />
          ))}
        </div>
      ))}
      <span className="sr-only">Loading</span>
    </div>
  )
}

export default TableSkeleton
