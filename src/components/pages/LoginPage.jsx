import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import { useForm } from '../../hooks/useForm'
import { required, email, minLength, matches, maxLength } from '../../utils/validators'
import SkipToMain from '../layout/SkipToMain'
import AuthHero from '../auth/AuthHero'
import AuthModeTabs from '../auth/AuthModeTabs'
import PasswordStrength from '../auth/PasswordStrength'
import TextField from '../form/TextField'
import FormError from '../form/FormError'
import SubmitButton from '../form/SubmitButton'

const EMPTY = { name: '', email: '', password: '', confirmPassword: '', program: '' }

/**
 * Combined log-in / sign-up screen.
 *
 * Validation runs on every keystroke through useForm, but a message only appears once
 * the field has been blurred or submit has been pressed. The rule set is rebuilt when the
 * mode changes, because registering asks for more than signing in does.
 */
function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [mode, setMode] = useState(() => (searchParams.get('mode') === 'register' ? 'register' : 'login'))
  const isRegister = mode === 'register'

  const [formError, setFormError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const schema = useMemo(
    () =>
      isRegister
        ? {
            name: [required('Full name'), maxLength(255, 'Full name')],
            email: [required('Email'), email()],
            password: [required('Password'), minLength(6, 'Password')],
            confirmPassword: [required('Confirm password'), matches('password', 'Passwords')],
            program: [maxLength(255, 'Course')],
          }
        : {
            email: [required('Email'), email()],
            password: [required('Password')],
          },
    [isRegister],
  )

  const form = useForm(EMPTY, schema)

  function switchMode(nextMode) {
    setMode(nextMode)
    setFormError('')
    form.reset(EMPTY)
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError('')
    setIsLoading(true)
    try {
      if (isRegister) {
        await apiService.register({
          name: values.name,
          email: values.email,
          password: values.password,
          program: values.program,
        })
      } else {
        await apiService.login(values.email, values.password)
      }
      navigate('/games')
    } catch (error) {
      setFormError(error.message || (isRegister ? 'Could not create account.' : 'Login failed.'))
    } finally {
      setIsLoading(false)
    }
  })

  return (
    <div className="flex min-h-screen w-full">
      <SkipToMain />
      <AuthHero />

      <main
        id="main-content"
        tabIndex={-1}
        className="w-full lg:w-1/2 flex flex-col justify-center bg-surface px-margin-mobile py-stack-xl lg:px-24"
      >
        <div className="lg:hidden flex items-center gap-2 mb-stack-lg">
          <span className="font-headline-lg-mobile text-headline-lg-mobile text-primary uppercase">PitchUp</span>
        </div>

        <div className="animate-fade-up w-full max-w-md mx-auto flex flex-col gap-stack-lg">
          <AuthModeTabs mode={mode} onChange={switchMode} />

          <div>
            <h1 className="font-headline-lg text-headline-lg text-primary uppercase">
              {isRegister ? 'Create an account' : 'Welcome back'}
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-stack-sm">
              {isRegister
                ? 'Enter your details to join the board.'
                : 'Enter your details to get on the court.'}
            </p>
          </div>

          <form className="flex flex-col gap-stack-md" onSubmit={onSubmit} noValidate>
            {isRegister && (
              <TextField
                {...form.fieldProps('name')}
                label="Full name"
                placeholder="Jane Student"
                icon="person"
                autoComplete="name"
                required
              />
            )}

            <TextField
              {...form.fieldProps('email')}
              label="University email"
              type="email"
              placeholder="student@university.edu"
              icon="mail"
              autoComplete="email"
              required
            />

            <div className="flex flex-col gap-stack-sm">
              <TextField
                {...form.fieldProps('password')}
                label="Password"
                type="password"
                placeholder="••••••••"
                icon="lock"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                hint={isRegister ? 'Use at least 6 characters.' : undefined}
                required
              />
              {isRegister && <PasswordStrength password={form.values.password} />}
            </div>

            {isRegister && (
              <>
                <TextField
                  {...form.fieldProps('confirmPassword')}
                  label="Confirm password"
                  type="password"
                  placeholder="••••••••"
                  icon="lock_reset"
                  autoComplete="new-password"
                  required
                />
                <TextField
                  {...form.fieldProps('program')}
                  label="Course"
                  placeholder="Computer Science"
                  icon="school"
                />
              </>
            )}

            <FormError message={formError} />

            <SubmitButton
              isLoading={isLoading}
              loadingLabel={isRegister ? 'Creating account...' : 'Signing in...'}
              icon="arrow_forward"
              className="w-full py-4"
            >
              {isRegister ? 'Create account' : 'Log in'}
            </SubmitButton>
          </form>

          <Link to="/" className="text-center text-label-md font-label-md text-on-surface-variant hover:text-primary">
            Back to home
          </Link>
        </div>
      </main>
    </div>
  )
}

export default LoginPage
