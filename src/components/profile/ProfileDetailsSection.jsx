import TextField from '../form/TextField'
import TextAreaField from '../form/TextAreaField'

/** The name / email / course / bio panel of the profile form. */
function ProfileDetailsSection({ form, email }) {
  return (
    <section className="border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg grid sm:grid-cols-2 gap-stack-md">
      <TextField {...form.fieldProps('name')} label="Full name" required />

      {/* Read-only: changing the sign-in address is deliberately not part of this form. */}
      <TextField
        id="email"
        name="email"
        label="Email"
        type="email"
        value={email}
        onChange={() => {}}
        disabled
        hint="Contact an administrator to change your sign-in address."
      />

      <TextField {...form.fieldProps('program')} label="Course" placeholder="Computer Science" />

      <TextAreaField
        {...form.fieldProps('bio')}
        label="Bio"
        rows={3}
        maxLength={500}
        placeholder="Tell other players what you play and how often."
        className="sm:col-span-2"
      />
    </section>
  )
}

export default ProfileDetailsSection
