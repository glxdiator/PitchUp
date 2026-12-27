import { useEffect, useState } from 'react'

function RequestModal({ open, gameTitle, error = '', isLoading = false, onConfirm, onCancel }) {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!open) return
    setMessage('')
  }, [open])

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-modal-title"
        className="animate-pop-in w-full max-w-md bg-surface-container-lowest rounded-lg border-2 border-primary shadow-court-lg p-stack-lg flex flex-col gap-stack-md"
        onClick={(event) => event.stopPropagation()}
      >
        <div>
          <h2 id="request-modal-title" className="text-headline-sm font-headline-sm text-on-surface uppercase">
            Request a spot
          </h2>
          <p className="text-body-md font-body-md text-on-surface-variant mt-1">{gameTitle}</p>
        </div>

        <div className="flex flex-col gap-stack-sm">
          <label htmlFor="request-message" className="text-label-sm font-label-sm text-on-surface">
            Message to the host (optional)
          </label>
          <textarea
            id="request-message"
            rows={4}
            maxLength={500}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tell the host a bit about yourself..."
            className="w-full px-3 py-2 border border-outline-variant bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
          />
          <span className="self-end font-data-sm text-data-sm text-on-surface-variant">
            {message.length}/500
          </span>
        </div>

        {error && (
          <p className="text-error font-label-md text-label-md" role="alert">
            {error}
          </p>
        )}

        <div className="flex gap-stack-md">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1 bg-surface border-2 border-outline-variant text-on-surface py-3 px-4 rounded text-label-md font-label-md font-bold hover:bg-surface-container transition-colors disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(message)}
            disabled={isLoading}
            className="primary-btn flex-1 bg-primary text-on-primary py-3 px-4 rounded text-label-md font-label-md font-bold hover:bg-primary-container transition-colors disabled:opacity-60"
          >
            {isLoading ? 'Sending...' : 'Send request'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default RequestModal
