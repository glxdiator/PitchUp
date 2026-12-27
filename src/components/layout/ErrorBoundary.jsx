import { Component } from 'react'

/**
 * Catches a render-time crash anywhere below it and shows a recovery screen instead of
 * React unmounting the tree and leaving a blank white page.
 *
 * Must be a class: there is no hook equivalent of componentDidCatch.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Something went wrong.' }
  }

  componentDidCatch(error, info) {
    // Kept in the console for debugging; the user sees the friendly panel below.
    console.error('Unhandled UI error:', error, info?.componentStack)
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' })
    window.location.assign('/')
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-stack-md bg-surface px-margin-mobile text-center">
        <span className="material-symbols-outlined text-[48px] text-tertiary">running_with_errors</span>
        <h1 className="font-headline-lg text-headline-lg text-primary uppercase">Something broke</h1>
        <p className="max-w-md font-body-md text-body-md text-on-surface-variant">
          The page hit an unexpected error. Nothing you did caused it — try going back to the board.
        </p>
        <p className="font-data-sm text-data-sm text-on-surface-variant/70">{this.state.message}</p>
        <button
          type="button"
          onClick={this.handleReload}
          className="primary-btn press inline-flex items-center gap-2 bg-primary text-on-primary px-6 py-3 text-label-md font-label-md font-bold uppercase"
        >
          Back to home
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
      </div>
    )
  }
}

export default ErrorBoundary
