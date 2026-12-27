/**
 * Form-level error banner — the place an API failure surfaces, as opposed to the
 * per-field messages that come from client-side validation.
 */
function FormError({ message }) {
  if (!message) return null

  return (
    <p
      role="alert"
      className="flex items-start gap-2 border-l-4 border-error bg-error-container/40 px-3 py-2 text-error font-label-md text-label-md"
    >
      <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
      {message}
    </p>
  )
}

export default FormError
