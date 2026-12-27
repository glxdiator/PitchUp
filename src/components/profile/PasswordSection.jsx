import TextField from '../form/TextField'
import PasswordStrength from '../auth/PasswordStrength'

/**
 * Optional password change. Both fields validate live, so a mismatch is flagged while
 * typing the confirmation rather than on submit.
 */
function PasswordSection({ form }) {
  return (
    <section className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg grid sm:grid-cols-2 gap-stack-md">
      <h2 className="sm:col-span-2 text-label-md font-label-md text-on-surface-variant uppercase">
        Change password (optional)
      </h2>

      <div className="flex flex-col gap-stack-sm">
        <TextField
          {...form.fieldProps('password')}
          label="New password"
          type="password"
          autoComplete="new-password"
          hint="Leave blank to keep your current password."
        />
        <PasswordStrength password={form.values.password} />
      </div>

      <TextField
        {...form.fieldProps('confirmPassword')}
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
      />
    </section>
  )
}

export default PasswordSection
