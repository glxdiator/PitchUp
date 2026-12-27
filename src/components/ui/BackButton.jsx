import { useNavigate } from 'react-router-dom'

function BackButton({ to, label = 'Back', className = '' }) {
  const navigate = useNavigate()

  // Going back through history keeps "back" matching however the user actually arrived
  // (a game, a chat, a search result). React Router only sets an index once it owns an
  // entry, so a page opened cold — shared link, hard reload, new tab — falls back to the
  // canonical parent instead of leaving the app.
  function handleClick() {
    if (window.history.state?.idx > 0) {
      navigate(-1)
      return
    }
    navigate(to)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`press group inline-flex items-center gap-1.5 border-2 border-outline-variant bg-surface-container-lowest text-primary px-3 py-2 text-label-md font-label-md font-bold uppercase hover:border-primary hover:bg-surface-container transition-colors ${className}`}
    >
      <span className="material-symbols-outlined text-[18px] transition-transform group-hover:-translate-x-0.5">
        arrow_back
      </span>
      {label}
    </button>
  )
}

export default BackButton
