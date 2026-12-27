/** Centred service message ("X joined the game"), not attributed to a sender. */
function SystemNotice({ body, className = '' }) {
  return (
    <div className={`flex justify-center ${className}`}>
      <span className="max-w-sm px-3 py-1.5 rounded-full bg-surface-container-high text-center font-body-sm text-body-sm text-on-surface-variant">
        {body}
      </span>
    </div>
  )
}

export default SystemNotice
