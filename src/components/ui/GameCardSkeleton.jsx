function GameCardSkeleton() {
  return (
    <div className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-hidden">
      <div className="skeleton h-44 w-full" />
      <div className="p-stack-md flex flex-col gap-stack-md">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="border-t-2 border-outline-variant pt-stack-md">
          <div className="skeleton h-3 w-full rounded" />
        </div>
      </div>
    </div>
  )
}

export default GameCardSkeleton
