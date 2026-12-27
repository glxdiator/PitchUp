import FieldShell from './FieldShell'

/**
 * Labelled <select>. `options` is a list of { value, label }, so callers never hand-roll
 * <option> markup and every dropdown in the app looks and behaves the same.
 */
function SelectField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  options = [],
  placeholder,
  required,
  disabled,
  className = '',
  ...rest
}) {
  const fieldId = id || name
  const base =
    'block w-full px-3 py-3 border bg-surface-container-lowest text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 transition-shadow disabled:opacity-60'
  const state = error
    ? 'border-error focus:ring-error focus:border-error'
    : 'border-outline-variant focus:ring-primary focus:border-primary'

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={className}>
      <select
        id={fieldId}
        name={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={`${base} ${state}`}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}

export default SelectField
