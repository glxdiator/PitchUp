/** "Today" / "Yesterday" / a date, marking where the day changes in the timeline. */
function DateDivider({ label, className = '' }) {
  return (
    <div className={`flex justify-center ${className}`}>
      <span className="px-3 py-1 rounded-full bg-surface-container-high text-label-sm font-label-sm text-on-surface-variant uppercase">
        {label}
      </span>
    </div>
  )
}

export default DateDivider
