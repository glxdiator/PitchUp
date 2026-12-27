/** Active / soft-deleted pill in the admin table. */
function UserStatusBadge({ deleted }) {
  return (
    <span
      className={
        deleted
          ? 'px-2 py-1 rounded-sm bg-error-container text-on-error-container text-label-sm font-label-sm uppercase'
          : 'px-2 py-1 rounded-sm bg-primary text-on-primary text-label-sm font-label-sm uppercase'
      }
    >
      {deleted ? 'Deleted' : 'Active'}
    </span>
  )
}

export default UserStatusBadge
