import { useState } from 'react'
import { useForm } from '../../hooks/useForm'
import { required, maxLength } from '../../utils/validators'
import TextField from '../form/TextField'
import SelectField from '../form/SelectField'
import FormError from '../form/FormError'
import SubmitButton from '../form/SubmitButton'
import { SKILL_LEVELS } from '../../constants/sports'

const SCHEMA = {
  name: [required('Full name'), maxLength(255, 'Full name')],
  program: [maxLength(255, 'Course')],
}

const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
]

/**
 * Admin edit dialog. An administrator cannot demote themselves while signed in, so the
 * role control is locked on their own row.
 */
function EditUserModal({ user, currentUserId, onSave, onCancel }) {
  const isSelf = Number(user.id) === Number(currentUserId)

  const form = useForm(
    {
      name: user.name || '',
      role: user.role || 'user',
      skillLevel: user.skillLevel || 'beginner',
      program: user.program || '',
      deleted: Boolean(user.deleted),
    },
    SCHEMA,
  )

  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const onSubmit = form.handleSubmit(async (values) => {
    setError('')
    setIsSaving(true)
    try {
      await onSave(user.id, values)
    } catch (saveError) {
      setError(saveError.message || 'Could not update the user.')
      setIsSaving(false)
    }
  })

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60"
      onClick={isSaving ? undefined : onCancel}
      role="presentation"
    >
      <form
        onSubmit={onSubmit}
        onClick={(event) => event.stopPropagation()}
        noValidate
        role="dialog"
        aria-modal="true"
        aria-label={`Edit ${user.name}`}
        className="animate-pop-in w-full max-w-md bg-surface-container-lowest rounded-lg border-2 border-primary shadow-court-lg p-stack-lg flex flex-col gap-stack-md max-h-[90vh] overflow-y-auto"
      >
        <h2 className="text-headline-sm font-headline-sm text-on-surface uppercase">Edit user</h2>

        <TextField {...form.fieldProps('name')} label="Full name" required />
        <SelectField
          {...form.fieldProps('role')}
          label="Role"
          options={ROLE_OPTIONS}
          disabled={isSelf}
          hint={isSelf ? 'You cannot change your own role.' : undefined}
        />
        <SelectField
          {...form.fieldProps('skillLevel')}
          label="Skill level"
          options={SKILL_LEVELS.map((level) => ({ value: level, label: level }))}
        />
        <TextField {...form.fieldProps('program')} label="Course" />

        <label className="flex items-center gap-2 text-label-md font-label-md text-on-surface-variant">
          <input
            type="checkbox"
            name="deleted"
            checked={Boolean(form.values.deleted)}
            onChange={form.handleChange}
            className="w-4 h-4 accent-[#123a5e]"
          />
          Account deactivated (soft-deleted)
        </label>

        <FormError message={error} />

        <div className="flex gap-stack-md">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 bg-surface border-2 border-outline-variant text-on-surface py-3 px-4 text-label-md font-label-md font-bold hover:bg-surface-container transition-colors disabled:opacity-60"
          >
            Cancel
          </button>
          <SubmitButton isLoading={isSaving} className="flex-1" icon={null}>
            Save
          </SubmitButton>
        </div>
      </form>
    </div>
  )
}

export default EditUserModal
