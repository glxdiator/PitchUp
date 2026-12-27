/** Inline loading spinner with an accessible label. */
function Spinner({ label = 'Loading', size = 24 }) {
  return (
    <span className="inline-flex items-center gap-2 text-on-surface-variant" role="status" aria-live="polite">
      <span className="material-symbols-outlined animate-spin" style={{ fontSize: `${size}px` }}>
        progress_activity
      </span>
      <span className="font-body-md text-body-md">{label}</span>
    </span>
  )
}

export default Spinner
