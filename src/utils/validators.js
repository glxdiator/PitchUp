/**
 * Field-level validation rules shared by every form.
 *
 * Each rule takes the field's value (and optionally the whole form) and returns an error
 * string, or '' when the value is acceptable. They mirror what the API enforces, so the
 * user is told about a problem while typing instead of after a round trip — the server
 * still re-validates everything, since client-side checks are a convenience, not a
 * security boundary.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const required = (label) => (value) =>
  value === undefined || value === null || String(value).trim() === '' ? `${label} is required` : ''

export const minLength = (length, label) => (value) =>
  value && String(value).length < length ? `${label} must be at least ${length} characters` : ''

export const maxLength = (length, label) => (value) =>
  value && String(value).length > length ? `${label} must be under ${length} characters` : ''

export const email = () => (value) =>
  value && !EMAIL_RE.test(String(value).trim()) ? 'Enter a valid email address, e.g. you@university.edu' : ''

/** Confirms this field matches another one — used for "repeat your password". */
export const matches = (otherField, label) => (value, form) =>
  value !== form[otherField] ? `${label} do not match` : ''

export const isNumber = (label) => (value) =>
  value !== '' && Number.isNaN(Number(value)) ? `${label} must be a number` : ''

export const min = (limit, label) => (value) =>
  value !== '' && Number(value) < limit ? `${label} must be at least ${limit}` : ''

export const max = (limit, label) => (value) =>
  value !== '' && Number(value) > limit ? `${label} cannot be more than ${limit}` : ''

export const integer = (label) => (value) =>
  value !== '' && !Number.isInteger(Number(value)) ? `${label} must be a whole number` : ''

/** Rejects a date in the past — a game cannot be scheduled for a day that has gone. */
export const notInPast = (label) => (value) => {
  if (!value) return ''
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const chosen = new Date(`${value}T00:00:00`)
  if (Number.isNaN(chosen.getTime())) return `${label} is not a valid date`
  return chosen < today ? `${label} cannot be in the past` : ''
}

export const time = (label) => (value) => {
  if (!value) return ''
  const match = /^(\d{2}):(\d{2})$/.exec(value)
  if (!match) return `${label} must look like 18:30`
  const [, hours, minutes] = match
  return Number(hours) > 23 || Number(minutes) > 59 ? `${label} is not a real time` : ''
}

/** Coordinates "48.2, 16.3" or an http(s) link — matches the API's own map-link rule. */
export const mapLink = () => (value) => {
  if (!value || String(value).trim() === '') return ''
  const trimmed = String(value).trim()
  const coords = /^-?\d{1,3}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/
  const url = /^https?:\/\/\S+$/i
  if (coords.test(trimmed) || url.test(trimmed)) return ''
  return 'Use coordinates like 48.2082, 16.3738 or a link starting with http'
}

/**
 * Run a list of rules and return the first failure. Stopping at the first keeps the
 * message under a field focused on one thing to fix.
 */
export function runRules(rules, value, form) {
  for (const rule of rules) {
    const error = rule(value, form)
    if (error) return error
  }
  return ''
}
