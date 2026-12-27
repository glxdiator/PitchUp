import ChatAvatar from '../ui/ChatAvatar'
import UserStatusBadge from './UserStatusBadge'

/**
 * One row of the admin user table.
 * An administrator cannot delete their own account from here — that would lock them out
 * mid-session — so the control is disabled for the signed-in user.
 */
function UserRow({ user, isCurrentUser, onEdit, onDelete }) {
  return (
    <tr className="border-b border-outline-variant last:border-0 hover:bg-surface-container/60 transition-colors">
      <td className="px-stack-md py-stack-md">
        <span className="flex items-center gap-2">
          <ChatAvatar src={user.avatarUrl} name={user.name} />
          <span className="flex flex-col">
            <span className="text-label-md font-label-md text-on-surface">{user.name}</span>
            <span className="font-data-sm text-data-sm text-on-surface-variant uppercase">{user.skillLevel}</span>
          </span>
        </span>
      </td>
      <td className="px-stack-md py-stack-md font-body-sm text-body-sm text-on-surface-variant">{user.email}</td>
      <td className="px-stack-md py-stack-md font-body-sm text-body-sm text-on-surface capitalize">{user.role}</td>
      <td className="px-stack-md py-stack-md">
        <UserStatusBadge deleted={user.deleted} />
      </td>
      <td className="px-stack-md py-stack-md">
        <span className="flex justify-end gap-stack-md">
          <button
            type="button"
            onClick={() => onEdit(user)}
            className="bg-surface border-2 border-primary text-primary px-3 py-1.5 text-label-md font-label-md font-bold hover:bg-surface-container-high transition-colors"
          >
            Edit
          </button>
            {user.role !== 'admin' &&
            <button
                type="button"
                disabled={isCurrentUser}
                title={isCurrentUser ? 'You cannot delete your own account here' : undefined}
                onClick={() => onDelete(user)}
                className="bg-surface border-2 border-tertiary text-tertiary px-3 py-1.5 text-label-md font-label-md font-bold hover:bg-tertiary/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
                Delete
            </button>
            }
        </span>
      </td>
    </tr>
  )
}

export default UserRow
