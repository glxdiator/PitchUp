/**
 * Live feedback on a new password. Deliberately advisory rather than blocking — the only
 * hard rule is the six-character minimum both the form and the API enforce.
 */
function scorePassword(password) {
  if (!password) return 0
  let score = 0
  if (password.length >= 6) score += 1
  if (password.length >= 10) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1
  return score
}

const LEVELS = [
  { label: '', color: '' },
  { label: 'Weak', color: 'bg-error' },
  { label: 'Fair', color: 'bg-tertiary' },
  { label: 'Good', color: 'bg-primary' },
  { label: 'Strong', color: 'bg-primary' },
]

function PasswordStrength({ password }) {
  if (!password) return null

  const score = scorePassword(password)
  const level = LEVELS[score]

  return (
    <div className="flex items-center gap-2" aria-live="polite">
      <div className="flex gap-1 flex-1">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1 flex-1 rounded-full transition-colors ${step <= score ? level.color : 'bg-outline-variant'}`}
          />
        ))}
      </div>
      <span className="text-label-sm font-label-sm text-on-surface-variant w-12 text-right">{level.label}</span>
    </div>
  )
}

export default PasswordStrength
