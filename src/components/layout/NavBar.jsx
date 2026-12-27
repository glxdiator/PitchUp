import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import SkipToMain from './SkipToMain'
import ChatAvatar from '../ui/ChatAvatar'

const NAV_ITEMS = [
  { to: '/games', label: 'Games', icon: 'sports_soccer' },
  { to: '/inbox', label: 'Requests', icon: 'inbox' },
  { to: '/chats', label: 'Chats', icon: 'chat_bubble' },
  { to: '/profile', label: 'Profile', icon: 'account_circle' },
]

function NavBar() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    let active = true

    async function loadCurrentUser() {
      try {
        const user = await apiService.getCurrentUser()
        if (active) setCurrentUser(user)
      } catch {
        if (active) setCurrentUser(null)
      }
    }

    loadCurrentUser()

    return () => {
      active = false
    }
  }, [])

  /**
   * Sign out through the API; the locally stored token is dropped either way, so a
   * failed request still ends the session on this device.
   */
  async function handleLogout() {
    await apiService.logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    isActive
      ? 'text-label-md font-label-md text-primary underline underline-offset-8 decoration-2'
      : 'link-underline text-label-md font-label-md text-on-surface-variant hover:text-primary transition-colors'

  return (
    <header className="site-header sticky top-0 z-40 w-full bg-surface/95 backdrop-blur border-b-2 border-primary">
      <SkipToMain />
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop h-16 flex items-center justify-between gap-stack-lg">
        <Link to="/" className="font-headline-md text-headline-md text-primary uppercase shrink-0">
          PitchUp
        </Link>

        <nav className="hidden nav:flex items-center gap-stack-lg" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          {currentUser?.role === 'admin' && (
            <NavLink to="/admin/users" className={linkClass}>
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden nav:flex items-center gap-stack-md shrink-0">
          <Link
            to="/games/new"
            className="primary-btn press inline-flex items-center gap-1.5 bg-primary text-on-primary px-4 py-2.5 text-label-md font-label-md font-bold uppercase hover:bg-primary-container transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Host a game
          </Link>
          <Link
            to="/profile"
            title={currentUser?.name || 'Profile'}
            className="hover:-translate-y-0.5 transition-transform"
          >
            <ChatAvatar src={currentUser?.avatarUrl} name={currentUser?.name} />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-tertiary transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="nav:hidden flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-high transition-colors"
        >
          <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
        </button>
      </div>

      {menuOpen && (
        <div className="nav:hidden border-t border-outline-variant bg-surface px-margin-mobile py-stack-md">
          <nav className="flex flex-col gap-stack-md" aria-label="Mobile">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-label-md font-label-md text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
            {currentUser?.role === 'admin' && (
              <NavLink
                to="/admin/users"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-label-md font-label-md text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]">shield_person</span>
                Admin
              </NavLink>
            )}
            <Link
              to="/games/new"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 text-label-md font-label-md text-primary font-bold"
            >
              <span className="material-symbols-outlined text-[20px]">add_circle</span>
              Host a game
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 text-label-md font-label-md text-tertiary text-left"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              Log out
            </button>
          </nav>
        </div>
      )}
    </header>
  )
}

export default NavBar
