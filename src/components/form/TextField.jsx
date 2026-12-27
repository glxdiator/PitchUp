import FieldShell from './FieldShell'

/**
 * A labelled text input that shows its validation message inline as the user types.
 * `icon` renders a leading Material symbol; `error` comes straight from useForm.
 */
function TextField({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  type = 'text',
  placeholder,
  icon,
  required,
  disabled,
  autoComplete,
  className = '',
  ...rest
}) {
  const fieldId = id || name

  const base =
    'block w-full py-3 pr-3 border bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 transition-shadow disabled:opacity-60'
  // The border turning red is the immediate signal; the message underneath explains it.
  const state = error
    ? 'border-error focus:ring-error focus:border-error'
    : 'border-outline-variant focus:ring-primary focus:border-primary'

  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="material-symbols-outlined text-outline text-body-lg">{icon}</span>
          </div>
        )}
        <input
          id={fieldId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={`${base} ${state} ${icon ? 'pl-10' : 'pl-3'}`}
          {...rest}
        />
      </div>
    </FieldShell>
  )
}

export default TextField
