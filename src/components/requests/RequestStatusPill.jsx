const STATUS_STYLES = {
  pending: 'bg-accent text-on-accent',
  accepted: 'bg-primary text-on-primary',
  declined: 'bg-error-container text-on-error-container',
}

/** Accepted / declined badge. Pending requests show their action buttons instead. */
function RequestStatusPill({ status }) {
  if (status === 'pending') return null

  return (
    <span className={`px-2 py-1 rounded-sm text-label-sm font-label-sm uppercase ${STATUS_STYLES[status] || ''}`}>
      {status}
    </span>
  )
}

export default RequestStatusPill
