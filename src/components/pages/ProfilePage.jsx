import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import { useForm } from '../../hooks/useForm'
import { required, minLength, maxLength, matches } from '../../utils/validators'
import PageShell from '../layout/PageShell'
import ErrorState from '../layout/ErrorState'
import PageSkeleton from '../ui/PageSkeleton'
import SuccessBanner from '../ui/SuccessBanner'
import ConfirmModal from '../modals/ConfirmModal'
import ProfileHeader from '../profile/ProfileHeader'
import ProfileDetailsSection from '../profile/ProfileDetailsSection'
import PasswordSection from '../profile/PasswordSection'
import HostedGamesSection from '../profile/HostedGamesSection'
import FormError from '../form/FormError'
import SubmitButton from '../form/SubmitButton'

// Password rules only apply once something has been typed, since changing it is optional.
const SCHEMA = {
  name: [required('Full name'), maxLength(255, 'Full name')],
  program: [maxLength(255, 'Course')],
  bio: [maxLength(500, 'Bio')],
  password: [(value) => (value ? minLength(6, 'Password')(value) : '')],
  confirmPassword: [(value, form) => (form.password ? matches('password', 'Passwords')(value, form) : '')],
}

/** The signed-in user's own profile: details, password and hosted games. */
function ProfilePage() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [myGames, setMyGames] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const initialValues = useMemo(
    () => ({ name: '', program: '', bio: '', password: '', confirmPassword: '' }),
    [],
  )
  const form = useForm(initialValues, SCHEMA)
  const { setAllValues } = form

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const [currentUser, games] = await Promise.all([
          apiService.getCurrentUser(),
          apiService.getMyGames(),
        ])
        if (!active) return
        setUser(currentUser)
        setMyGames(games)
        setAllValues({
          name: currentUser.name,
          program: currentUser.program || '',
          bio: currentUser.bio || '',
        })
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load your profile.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [setAllValues])

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError('')
    setSuccessMessage('')
    setIsSaving(true)
    try {
      const payload = { name: values.name, program: values.program, bio: values.bio }
      if (values.password) payload.password = values.password

      const updated = await apiService.updateUser(user.id, payload)
      setUser(updated)
      form.setValue('password', '')
      form.setValue('confirmPassword', '')
      setSuccessMessage('Profile updated.')
    } catch (error) {
      setFormError(error.message || 'Could not save your profile.')
    } finally {
      setIsSaving(false)
    }
  })

  async function handleDeleteAccount() {
    setDeleteError('')
    setIsDeleting(true)
    try {
      await apiService.deleteMyAccount()
      await apiService.logout()
      navigate('/login')
    } catch (error) {
      setDeleteError(error.message || 'Could not delete your account.')
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return (
      <PageShell width="max-w-3xl">
        <PageSkeleton rows={3} />
      </PageShell>
    )
  }

  if (loadError || !user) {
    return (
      <PageShell centered>
        <ErrorState title="Profile unavailable" message={loadError || 'Profile unavailable.'} />
      </PageShell>
    )
  }

  return (
    <PageShell width="max-w-3xl">
      <div className="animate-fade-up">
        <p className="text-label-sm font-label-sm text-tertiary uppercase">Your locker</p>
        <h1 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">Profile</h1>
      </div>
      <hr className="court-divider mt-stack-md animate-draw-line" />

      {successMessage && (
        <div className="mt-stack-lg">
          <SuccessBanner message={successMessage} onDismiss={() => setSuccessMessage('')} />
        </div>
      )}

      <div className="mt-stack-lg">
        <ProfileHeader user={user} hostedCount={myGames.length} />
      </div>

      <form onSubmit={onSubmit} className="mt-stack-lg flex flex-col gap-stack-lg" noValidate>
        <ProfileDetailsSection form={form} email={user.email} />
        <PasswordSection form={form} />

        <FormError message={formError} />

        <div className="flex flex-wrap items-center justify-between gap-stack-md">
          <button
            type="button"
            onClick={() => setDeleteOpen(true)}
            className="press inline-flex items-center gap-2 bg-surface border-2 border-tertiary text-tertiary px-5 py-3 text-label-md font-label-md font-bold uppercase hover:bg-tertiary hover:text-on-tertiary transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">delete</span>
            Delete my account
          </button>
          <SubmitButton isLoading={isSaving}>Save changes</SubmitButton>
        </div>
      </form>

      <HostedGamesSection games={myGames} />

      <ConfirmModal
        open={deleteOpen}
        title="Delete your account?"
        message="Your account will be deactivated and hidden from other players. This cannot be undone from the app."
        error={deleteError}
        confirmLabel="Delete account"
        isLoading={isDeleting}
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteOpen(false)}
      />
    </PageShell>
  )
}

export default ProfilePage
