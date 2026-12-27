function SkipToMain() {
  function handleClick(event) {
    event.preventDefault()
    const main = document.getElementById('main-content')
    if (main) {
      main.focus({ preventScroll: true })
      main.scrollIntoView()
    }
  }

  return (
    <button type="button" onClick={handleClick} className="skip-to-main">
      Skip to main content
    </button>
  )
}

export default SkipToMain
