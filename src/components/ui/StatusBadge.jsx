function StatusBadge({ status, spotsLeft, inline = false }) {
  const base = inline
    ? 'inline-flex px-2.5 py-1 rounded-sm font-label-sm text-label-sm items-center gap-1 uppercase'
    : 'absolute top-3 right-3 px-2.5 py-1 rounded-sm font-label-sm text-label-sm flex items-center gap-1 uppercase'

  if (status === 'cancelled') {
    return (
      <div className={`${base} bg-error-container text-on-error-container`}>
        <span className="material-symbols-outlined text-[14px]">block</span>
        Cancelled
      </div>
    )
  }

  if (status === 'finished') {
    return (
      <div className={`${base} bg-surface-variant text-on-surface-variant`}>
        <span className="material-symbols-outlined text-[14px]">flag</span>
        Finished
      </div>
    )
  }

  if (status === 'full') {
    return (
      <div className={`${base} bg-inverse-surface text-inverse-on-surface`}>
        <span className="material-symbols-outlined text-[14px]">group</span>
        Full
      </div>
    )
  }

  if (typeof spotsLeft === 'number' && spotsLeft > 0 && spotsLeft <= 2) {
    return (
      <div className={`${base} bg-accent text-on-accent animate-pulse-ring`}>
        <span className="material-symbols-outlined text-[14px]">bolt</span>
        {spotsLeft} left
      </div>
    )
  }

  return (
    <div className={`${base} bg-surface-container-lowest/95 text-primary`}>
      <span className="material-symbols-outlined text-[14px]">check_circle</span>
      Open
    </div>
  )
}

export default StatusBadge
