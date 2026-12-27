import { useState } from 'react'

/**
 * The message input. Owns its own draft state so a keystroke re-renders only this
 * component rather than the whole message list.
 */
function MessageComposer({ displayName, onSend, disabled }) {
  const [draft, setDraft] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || isSending) return

    setDraft('')
    setIsSending(true)
    try {
      await onSend(text)
    } catch {
      // The page shows the error; the text is handed back so nothing is lost.
      setDraft(text)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-stack-md px-stack-md py-stack-md border-t-2 border-primary bg-surface-container-lowest"
    >
      <input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={`Message the group as ${displayName}...`}
        aria-label="Message the group"
        disabled={disabled}
        className="flex-1 px-3 py-3 border border-outline-variant bg-surface-container-lowest font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={!draft.trim() || isSending || disabled}
        aria-label="Send message"
        className="primary-btn press rounded-full w-12 h-12 flex items-center justify-center bg-primary text-on-primary hover:bg-primary-container transition-colors disabled:opacity-40 shrink-0"
      >
        <span className={`material-symbols-outlined text-[20px] ${isSending ? 'animate-spin' : ''}`}>
          {isSending ? 'progress_activity' : 'send'}
        </span>
      </button>
    </form>
  )
}

export default MessageComposer
