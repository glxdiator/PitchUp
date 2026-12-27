import { useEffect } from 'react'

const AUTO_DISMISS_MS = 4000

/**
 * Transient confirmation banner. It clears itself after a few seconds so a stale
 * "saved!" never lingers over the page, and can also be dismissed by hand.
 */
function SuccessBanner({ message, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, AUTO_DISMISS_MS)
    return () => clearTimeout(timer)
  }, [onDismiss])

  if (!message) return null

  return (
    <div
      role="status"
      className="flex items-center gap-2 bg-accent text-on-accent border border-primary/20 rounded-lg px-4 py-3"
    >
      <span className="material-symbols-outlined text-[20px] shrink-0">check_circle</span>
      <p className="text-body-md font-body-md flex-1">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full hover:bg-primary/10 transition-colors"
      >
        <span className="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  )
}

export default SuccessBanner
