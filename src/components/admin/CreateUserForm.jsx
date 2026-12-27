import { useState } from 'react'
import { useForm } from '../../hooks/useForm'
import { required, email, minLength, maxLength } from '../../utils/validators'
import TextField from '../form/TextField'
import SelectField from '../form/SelectField'
import FormError from '../form/FormError'
import SubmitButton from '../form/SubmitButton'
import { SKILL_LEVELS } from '../../constants/sports'

const EMPTY = { name: '', email: '', password: '', role: 'user', program: '', skillLevel: 'beginner' }

const SCHEMA = {
  name: [required('Full name'), maxLength(255, 'Full name')],
  email: [required('Email'), email()],
  password: [required('Password'), minLength(6, 'Password')],
  program: [maxLength(255, 'Course')],
}

const ROLE_OPTIONS = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
]

/** Admin-only form for creating an account directly, with live field validation. */
function CreateUserForm({ onCreate, onCancel }) {
  const form = useForm(EMPTY, SCHEMA)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = form.handleSubmit(async (values) => {
    setError('')
    setIsSubmitting(true)
    try {
      await onCreate(values)
      form.reset(EMPTY)
    } catch (createError) {
      setError(createError.message || 'Could not create the user.')
    } finally {
      setIsSubmitting(false)
    }
  })

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="animate-fade-up border-2 border-primary rounded-lg bg-surface-container-lowest p-stack-lg grid sm:grid-cols-2 gap-stack-md"
    >
      <TextField {...form.fieldProps('name')} label="Full name" required />
      <TextField {...form.fieldProps('email')} label="Email" type="email" required />
      <TextField
        {...form.fieldProps('password')}
        label="Password"
        type="password"
        required
        hint="At least 6 characters."
      />
      <SelectField {...form.fieldProps('role')} label="Role" options={ROLE_OPTIONS} />
      <TextField {...form.fieldProps('program')} label="Course" placeholder="Computer Science" />
      <SelectField
        {...form.fieldProps('skillLevel')}
        label="Skill level"
        options={SKILL_LEVELS.map((level) => ({ value: level, label: level }))}
      />

      <div className="sm:col-span-2">
        <FormError message={error} />
      </div>

      <div className="sm:col-span-2 flex justify-end gap-stack-md">
        <button
          type="button"
          onClick={onCancel}
          className="bg-surface border-2 border-outline-variant text-on-surface px-5 py-3 text-label-md font-label-md font-bold hover:bg-surface-container transition-colors"
        >
          Cancel
        </button>
        <SubmitButton isLoading={isSubmitting} loadingLabel="Creating...">
          Create user
        </SubmitButton>
      </div>
    </form>
  )
}

export default CreateUserForm
