import { Link } from 'react-router-dom'
import SkipToMain from '../layout/SkipToMain'
import { HERO_IMAGE } from '../../constants/images'

function NotFoundPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-primary overflow-hidden">
      <SkipToMain />

      <img
        src={HERO_IMAGE}
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-25 animate-ken-burns"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-primary/85 via-primary/75 to-primary" />
      <div className="absolute inset-0 court-lines" />

      <header className="relative z-10 w-full border-b border-on-primary/20">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop h-16 flex items-center">
          <Link to="/" className="font-headline-md text-headline-md text-on-primary uppercase">
            PitchUp
          </Link>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="relative z-10 flex-1 flex flex-col items-center justify-center gap-stack-md px-margin-mobile text-center"
      >
        <p className="animate-fade-up font-data-md text-data-md text-accent uppercase">Error 404</p>
        <h1 className="animate-fade-up font-headline-xl text-display text-on-primary uppercase" style={{ animationDelay: '0.08s' }}>
          Offside.
        </h1>
        <p
          className="animate-fade-up max-w-md font-body-lg text-body-lg text-on-primary/80"
          style={{ animationDelay: '0.16s' }}
        >
          This page wandered off the pitch. The link might be broken, or the game may have been cancelled.
        </p>
        <div className="animate-fade-up flex flex-wrap justify-center gap-stack-md" style={{ animationDelay: '0.24s' }}>
          <Link
            to="/games"
            className="press inline-flex items-center gap-2 bg-accent text-on-accent px-7 py-4 text-label-md font-label-md font-bold uppercase hover:shadow-court transition-all"
          >
            Back to games
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
          <Link
            to="/"
            className="press inline-flex items-center gap-2 border-2 border-on-primary/70 text-on-primary px-7 py-4 text-label-md font-label-md font-bold uppercase hover:bg-on-primary hover:text-primary transition-colors"
          >
            Home
          </Link>
        </div>
      </main>

      <div className="relative z-10 border-t border-on-primary/20">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-md">
          <span className="font-data-sm text-data-sm text-on-primary/60 uppercase">PitchUp</span>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage
