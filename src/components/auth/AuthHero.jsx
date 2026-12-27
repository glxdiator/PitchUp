import { AUTH_IMAGE } from '../../constants/images'

const SELLING_POINTS = [
  { icon: 'verified_user', label: 'Hosts approve every player' },
  { icon: 'forum', label: 'Group chat for every game' },
  { icon: 'bolt', label: 'Spots update in real time' },
]

/**
 * The marketing panel beside the login form. Purely presentational, and hidden below the
 * lg breakpoint so small screens get straight to the form.
 */
function AuthHero() {
  return (
    <div className="hidden lg:flex relative w-1/2 bg-primary overflow-hidden">
      <img
        src={AUTH_IMAGE}
        alt="Students on a university sports court"
        className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-primary/85 via-primary/70 to-primary/95" />
      <div className="absolute inset-0 court-lines" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border-2 border-accent/25" />
      <div className="absolute top-1/2 left-0 w-full h-px bg-accent/25" />

      <div className="relative z-10 flex flex-col justify-between p-margin-desktop w-full">
        <span className="animate-fade-up font-headline-md text-headline-md text-on-primary uppercase">
          PitchUp
        </span>

        <div className="animate-fade-up max-w-md" style={{ animationDelay: '0.12s' }}>
          <h2 className="font-headline-xl text-headline-xl text-on-primary uppercase">
            Your campus,
            <br />
            <span className="text-accent">every court.</span>
          </h2>
          <p className="mt-stack-md font-body-lg text-body-lg text-on-primary/80">
            Join pickup games posted by students on your campus, or fill the spots on yours.
          </p>
        </div>

        <ul className="animate-fade-up flex flex-col gap-stack-md" style={{ animationDelay: '0.2s' }}>
          {SELLING_POINTS.map((item) => (
            <li key={item.icon} className="flex items-center gap-3 text-on-primary/90">
              <span className="flex items-center justify-center w-9 h-9 rounded-full bg-on-primary/10 border border-on-primary/20 shrink-0">
                <span className="material-symbols-outlined text-[18px] text-accent">{item.icon}</span>
              </span>
              <span className="font-body-md text-body-md">{item.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default AuthHero
