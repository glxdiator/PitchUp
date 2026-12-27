import { Link } from 'react-router-dom'

const LINK_GROUPS = [
  { title: 'Play', links: [{ to: '/games', label: 'Browse games' }, { to: '/games/new', label: 'Host a game' }] },
  { title: 'Account', links: [{ to: '/profile', label: 'My profile' }, { to: '/inbox', label: 'Requests' }] },
  { title: 'Squad', links: [{ to: '/chats', label: 'Chats' }, { to: '/', label: 'How it works' }] },
]

function Footer() {
  return (
    <footer className="mt-auto w-full bg-primary text-on-primary">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-xl grid gap-stack-lg sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <span className="font-headline-md text-headline-md uppercase">PitchUp</span>
          <p className="mt-stack-md font-body-sm text-body-sm text-on-primary/70 max-w-xs">
            The student sports board. Find a game, fill your pitch, play more.
          </p>
        </div>

        {LINK_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="text-label-sm font-label-sm text-accent uppercase">{group.title}</h2>
            <ul className="mt-stack-md flex flex-col gap-stack-md">
              {group.links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="link-underline font-body-sm text-body-sm text-on-primary/80 hover:text-on-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  )
}

export default Footer
