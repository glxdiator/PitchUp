/** Log in / Sign up switch above the auth form. */
function AuthModeTabs({ mode, onChange }) {
  const tabClass = (active) =>
    active
      ? 'flex-1 py-2 px-4 text-center rounded bg-primary text-on-primary text-label-md font-label-md font-bold'
      : 'flex-1 py-2 px-4 text-center rounded text-label-md font-label-md text-on-surface-variant hover:text-on-surface transition-colors'

  return (
    <div className="flex p-1 bg-surface-container-low rounded border border-outline-variant" role="tablist">
      <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => onChange('login')} className={tabClass(mode === 'login')}>
        Log in
      </button>
      <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => onChange('register')} className={tabClass(mode === 'register')}>
        Sign up
      </button>
    </div>
  )
}

export default AuthModeTabs
