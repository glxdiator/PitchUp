/**
 * Primary submit control with a built-in pending state, so no form has to reimplement
 * "disable the button and swap the label while the request is in flight".
 */
function SubmitButton({ isLoading, children, loadingLabel = 'Saving...', icon = 'check', className = '', disabled }) {
  return (
    <button
      type="submit"
      disabled={isLoading || disabled}
      className={`primary-btn press inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-5 py-3 text-label-md font-label-md font-bold uppercase hover:bg-primary-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {isLoading ? (
        <>
          <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
          {loadingLabel}
        </>
      ) : (
        <>
          {children}
          {icon && <span className="material-symbols-outlined text-[18px]">{icon}</span>}
        </>
      )}
    </button>
  )
}

export default SubmitButton
