import FieldShell from './FieldShell'

/** Multi-line field with the same inline validation treatment, plus a character counter. */
function TextAreaField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  rows = 3,
  maxLength,
  placeholder,
  required,
  className = '',
  ...rest
}) {
  const fieldId = id || name
  const base =
    'block w-full px-3 py-3 border bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 transition-shadow'
  const state = error
    ? 'border-error focus:ring-error focus:border-error'
    : 'border-outline-variant focus:ring-primary focus:border-primary'

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={className}>
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${base} ${state}`}
        {...rest}
      />
      {maxLength && (
        <span className="self-end font-data-sm text-data-sm text-on-surface-variant">
          {String(value || '').length}/{maxLength}
        </span>
      )}
    </FieldShell>
  )
}

export default TextAreaField
