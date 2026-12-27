import UserRow from './UserRow'

const COLUMNS = ['User', 'Email', 'Role', 'Status']

/** The admin user list. Scrolls horizontally rather than squashing on narrow screens. */
function UserTable({ users, currentUserId, onEdit, onDelete }) {
  return (
    <div className="animate-fade-up border-2 border-outline-variant rounded-lg bg-surface-container-lowest overflow-x-auto">
      <table className="w-full text-left min-w-[36rem]">
        <thead className="bg-surface-container border-b-2 border-outline-variant">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} className="px-stack-md py-stack-md text-label-sm font-label-sm text-on-surface-variant uppercase">
                {column}
              </th>
            ))}
            <th className="px-stack-md py-stack-md text-label-sm font-label-sm text-on-surface-variant uppercase text-right">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <UserRow
              key={user.id}
              user={user}
              isCurrentUser={Number(user.id) === Number(currentUserId)}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default UserTable
