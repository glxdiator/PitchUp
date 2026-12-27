import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import PageShell from '../layout/PageShell'
import PageHeader from '../layout/PageHeader'
import TableSkeleton from '../ui/TableSkeleton'
import SuccessBanner from '../ui/SuccessBanner'
import FormError from '../form/FormError'
import ConfirmModal from '../modals/ConfirmModal'
import UserTable from '../admin/UserTable'
import CreateUserForm from '../admin/CreateUserForm'
import EditUserModal from '../admin/EditUserModal'

/**
 * Administrator-only user management: list, create, update and delete.
 *
 * The route is guarded twice — the API refuses non-admins outright, and this page also
 * redirects a regular user who reaches the URL directly, so the controls never render
 * for somebody who cannot use them.
 */
function AdminUsersPage() {
  const navigate = useNavigate()

  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [showCreate, setShowCreate] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadUsers() {
      try {
        const [data, user] = await Promise.all([apiService.getAllUsers(), apiService.getCurrentUser()])
        if (!active) return
        if (user.role !== 'admin') {
          navigate('/games', { replace: true })
          return
        }
        setUsers(data)
        setCurrentUser(user)
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load users.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadUsers()
    return () => {
      active = false
    }
  }, [navigate])

  async function refreshUsers() {
    setUsers(await apiService.getAllUsers())
  }

  // Errors are re-thrown so the child form can show them next to its own fields.
  async function handleCreate(values) {
    await apiService.createUser(values)
    await refreshUsers()
    setShowCreate(false)
    setSuccessMessage('User created.')
  }

  async function handleSaveEdit(userId, values) {
    await apiService.updateUser(userId, values)
    await refreshUsers()
    setEditingUser(null)
    setSuccessMessage('User updated.')
  }

  async function handleDelete() {
    setDeleteError('')
    setIsDeleting(true)
    try {
      await apiService.deleteUser(deletingUser.id)
      await refreshUsers()
      setDeletingUser(null)
      setSuccessMessage('User deleted.')
    } catch (error) {
      setDeleteError(error.message || 'Could not delete the user.')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <PageShell width="max-w-5xl">
      <PageHeader
        eyebrow="Admin only"
        icon="shield_person"
        title="Users"
        actions={
          <button
            type="button"
            onClick={() => setShowCreate((open) => !open)}
            className="primary-btn press inline-flex items-center gap-1.5 bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold uppercase hover:bg-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">{showCreate ? 'close' : 'person_add'}</span>
            {showCreate ? 'Close' : 'Add user'}
          </button>
        }
      />

      {successMessage && (
        <div className="mt-stack-lg">
          <SuccessBanner message={successMessage} onDismiss={() => setSuccessMessage('')} />
        </div>
      )}

      {loadError && (
        <div className="mt-stack-lg">
          <FormError message={loadError} />
        </div>
      )}

      {showCreate && (
        <div className="mt-stack-lg">
          <CreateUserForm onCreate={handleCreate} onCancel={() => setShowCreate(false)} />
        </div>
      )}

      <div className="mt-stack-lg">
        {isLoading ? (
          <TableSkeleton rows={5} />
        ) : (
          <UserTable
            users={users}
            currentUserId={currentUser?.id}
            onEdit={setEditingUser}
            onDelete={(user) => {
              setDeleteError('')
              setDeletingUser(user)
            }}
          />
        )}
      </div>

      {editingUser && (
        <EditUserModal
          user={editingUser}
          currentUserId={currentUser?.id}
          onSave={handleSaveEdit}
          onCancel={() => setEditingUser(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(deletingUser)}
        title="Delete this user?"
        message={`This permanently deletes ${deletingUser?.name}'s account and everything they hosted.`}
        error={deleteError}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingUser(null)}
      />
    </PageShell>
  )
}

export default AdminUsersPage
