import { Link } from 'react-router-dom'

/** Consistent "this page could not load" panel, used by every page's error branch. */
function ErrorState({ title = 'Something went wrong', message, actionTo = '/games', actionLabel = 'Back to games' }) {
  return (
    <>
      <p className="font-headline-sm text-headline-sm text-on-surface uppercase">{title}</p>
      <p className="font-body-md text-body-md text-on-surface-variant" role="alert">
        {message}
      </p>
      <Link
        to={actionTo}
        className="primary-btn bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold"
      >
        {actionLabel}
      </Link>
    </>
  )
}

export default ErrorState
