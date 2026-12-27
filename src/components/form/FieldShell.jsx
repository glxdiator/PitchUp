/**
 * The label / control / message frame every form field shares.
 * Keeping it in one component is what makes the inline error styling, the required
 * marker and the hint text consistent across every form in the app.
 */
function FieldShell({ id, label, error, hint, required, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-stack-sm ${className}`}>
      {label && (
        <label htmlFor={id} className="text-label-sm font-label-sm text-on-surface">
          {label}
          {required && <span className="text-error ml-0.5" aria-hidden="true">*</span>}
        </label>
      )}

      {children}

      {/* aria-live so a screen reader announces the message the moment it appears. */}
      {error ? (
        <p id={`${id}-error`} role="alert" aria-live="polite" className="flex items-center gap-1 text-error font-label-sm text-label-sm">
          <span className="material-symbols-outlined text-[14px]">error</span>
          {error}
        </p>
      ) : (
        hint && <p className="text-label-sm font-label-sm text-on-surface-variant">{hint}</p>
      )}
    </div>
  )
}

export default FieldShell
