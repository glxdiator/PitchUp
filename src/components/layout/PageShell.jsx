import NavBar from './NavBar'
import Footer from './Footer'

/**
 * The frame nearly every signed-in page shares: nav bar, a centred main column and the
 * footer. Pulling it out means a page body only describes its own content, and the
 * loading/error/ready states of a page all sit inside the same chrome.
 */
function PageShell({ children, width = 'max-w-container-max', centered = false, withFooter = true }) {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <NavBar />
      <main
        id="main-content"
        tabIndex={-1}
        className={
          centered
            ? 'flex-1 flex flex-col items-center justify-center gap-stack-md px-margin-mobile'
            : `flex-1 w-full ${width} mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg`
        }
      >
        {children}
      </main>
      {withFooter && <Footer />}
    </div>
  )
}

export default PageShell
