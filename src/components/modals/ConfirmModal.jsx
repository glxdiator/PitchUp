import { useEffect } from 'react'

function ConfirmModal({
  open,
  title,
  message,
  error = '',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  destructive = true,
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isLoading) onCancel()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, isLoading, onCancel])

  if (!open) return null

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60"
      onClick={isLoading ? undefined : onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby="confirm-modal-message"
        className="animate-pop-in w-full max-w-sm bg-surface-container-lowest rounded-lg border-2 border-primary shadow-court-lg p-stack-lg flex flex-col gap-stack-md"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span
            className={
              destructive
                ? 'material-symbols-outlined text-error text-3xl shrink-0'
                : 'material-symbols-outlined text-primary text-3xl shrink-0'
            }
          >
            {destructive ? 'warning' : 'help'}
          </span>
          <div>
            <h2 id="confirm-modal-title" className="text-headline-sm font-headline-sm text-on-surface uppercase">
              {title}
            </h2>
            <p id="confirm-modal-message" className="text-body-md font-body-md text-on-surface-variant mt-1">
              {message}
            </p>
            {error && (
              <p className="text-error font-label-md text-label-md mt-2" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-stack-md mt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 bg-surface border-2 border-outline-variant text-on-surface py-3 px-4 rounded text-label-md font-label-md font-bold hover:bg-surface-container transition-colors disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={
              destructive
                ? 'flex-1 bg-surface border-2 border-tertiary text-tertiary py-3 px-4 rounded text-label-md font-label-md font-bold hover:bg-tertiary/10 transition-colors disabled:opacity-60'
                : 'primary-btn flex-1 bg-primary text-on-primary py-3 px-4 rounded text-label-md font-label-md font-bold hover:bg-primary-container transition-colors disabled:opacity-60'
            }
          >
            {isLoading ? 'Please wait...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
