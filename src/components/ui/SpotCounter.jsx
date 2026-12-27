function SpotCounter({ filled, total, size = 'md', animate = false }) {
  const dotClass = size === 'lg' ? 'w-3 h-3' : 'w-2 h-2'
  const dots = Array.from({ length: total }, (unused, index) => index < filled)

  return (
    <div className="flex items-center gap-1 flex-wrap" aria-label={`${filled} of ${total} spots filled`}>
      {dots.map((isFilled, index) => (
        <span
          key={index}
          style={animate && isFilled ? { animationDelay: `${index * 45}ms` } : undefined}
          className={
            isFilled
              ? `${dotClass} rounded-full bg-indicator shrink-0 ${animate ? 'animate-dot-fill' : ''}`
              : `${dotClass} rounded-full border border-outline shrink-0`
          }
        />
      ))}
    </div>
  )
}

export default SpotCounter
