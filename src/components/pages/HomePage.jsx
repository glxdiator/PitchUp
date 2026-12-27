import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import SkipToMain from '../layout/SkipToMain'
import Footer from '../layout/Footer'
import GameCard from '../ui/GameCard'
import GameCardSkeleton from '../ui/GameCardSkeleton'
import { HERO_IMAGE, JOIN_IMAGE, sportImage } from '../../constants/images'

const STEPS = [
  {
    number: '01',
    icon: 'travel_explore',
    title: 'Find a game',
    body: 'Browse local spots, check the skill level, and see who is already signed up on the court.',
  },
  {
    number: '02',
    icon: 'how_to_reg',
    title: 'Request a spot',
    body: 'Hit request. The host approves you, you grab your gear. Simple as that.',
  },
  {
    number: '03',
    icon: 'sports',
    title: 'Play',
    body: 'Show up at the court, check in, and get to it. No flake zone.',
  },
]

function HomePage() {
  const [games, setGames] = useState([])
  const [sports, setSports] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const isLoggedIn = apiService.isAuthenticated()

  useEffect(() => {
    let active = true

    async function loadLanding() {
      try {
        const [gameData, sportData] = await Promise.all([
          apiService.getFeaturedGames(6),
          apiService.getSports(),
        ])
        if (active) {
          setGames(gameData)
          setSports(sportData)
        }
      } catch {
        if (active) {
          setGames([])
          setSports([])
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadLanding()

    return () => {
      active = false
    }
  }, [])

  const openSpots = games.reduce((total, game) => total + game.spotsLeft, 0)
  const venues = new Set(games.map((game) => game.venue)).size

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <SkipToMain />

      <header className="site-header sticky top-0 z-40 w-full bg-surface/95 backdrop-blur border-b-2 border-primary">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop h-16 flex items-center justify-between">
          <span className="font-headline-md text-headline-md text-primary uppercase">PitchUp</span>
          <div className="flex items-center gap-stack-lg">
            {isLoggedIn ? (
              <Link
                to="/games"
                className="primary-btn press bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold hover:bg-primary-container transition-colors"
              >
                Browse games
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="link-underline text-label-md font-label-md text-on-surface-variant hover:text-primary transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/login?mode=register"
                  className="primary-btn press bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold hover:bg-primary-container transition-colors"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        <section className="relative min-h-[560px] lg:min-h-[660px] flex items-center overflow-hidden bg-primary">
          <img
            src={HERO_IMAGE}
            alt="Floodlit pitch at night"
            className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
          />
          <div className="absolute inset-0 bg-primary/60" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/75 to-transparent" />
          <div className="absolute inset-0 court-lines" />

          <div className="relative max-w-container-max mx-auto w-full px-margin-mobile md:px-margin-desktop py-stack-xl">
            <div className="max-w-2xl flex flex-col gap-stack-lg">
              <span className="animate-fade-up inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-sm bg-accent text-on-accent font-label-sm text-label-sm uppercase">
                <span className="material-symbols-outlined text-[16px]">bolt</span>
                {isLoading ? 'Loading tonight’s games' : `${games.length} games open right now`}
              </span>

              <h1
                className="animate-fade-up font-headline-xl text-display text-on-primary uppercase"
                style={{ animationDelay: '0.08s' }}
              >
                Find a game.
                <br />
                <span className="text-accent">Tonight.</span>
              </h1>

              <p
                className="animate-fade-up max-w-xl font-body-lg text-body-lg text-on-primary/95"
                style={{ animationDelay: '0.16s' }}
              >
                The city is your court. Drop in to local pickup games, secure your spot, and just play.
                No commitments, pure sport.
              </p>

              <div
                className="animate-fade-up flex flex-wrap gap-stack-md"
                style={{ animationDelay: '0.24s' }}
              >
                <Link
                  to={isLoggedIn ? '/games' : '/login'}
                  className="press inline-flex items-center gap-2 bg-accent text-on-accent px-7 py-4 text-label-md font-label-md font-bold uppercase hover:shadow-court transition-all"
                >
                  Browse games
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </Link>
                <Link
                  to={isLoggedIn ? '/games/new' : '/login?mode=register'}
                  className="press inline-flex items-center gap-2 border-2 border-on-primary/70 text-on-primary px-7 py-4 text-label-md font-label-md font-bold uppercase hover:bg-on-primary hover:text-primary transition-colors"
                >
                  Host a game
                </Link>
              </div>

              <dl
                className="animate-fade-up mt-stack-md grid grid-cols-3 gap-stack-md max-w-lg border-t-2 border-on-primary/40 pt-stack-lg"
                style={{ animationDelay: '0.32s' }}
              >
                <div>
                  <dd className="font-data-md text-data-lg text-accent">{isLoading ? '—' : games.length}</dd>
                  <dt className="mt-1 text-label-sm font-label-sm text-on-primary/90 uppercase">Open games</dt>
                </div>
                <div>
                  <dd className="font-data-md text-data-lg text-accent">{isLoading ? '—' : openSpots}</dd>
                  <dt className="mt-1 text-label-sm font-label-sm text-on-primary/90 uppercase">Free spots</dt>
                </div>
                <div>
                  <dd className="font-data-md text-data-lg text-accent">{isLoading ? '—' : venues}</dd>
                  <dt className="mt-1 text-label-sm font-label-sm text-on-primary/90 uppercase">Venues</dt>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-xl">
          <div className="flex items-end justify-between gap-stack-md border-b-[3px] border-primary pb-stack-md">
            <div>
              <p className="text-label-sm font-label-sm text-tertiary uppercase">Pick your sport</p>
              <h2 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">Every court, one board</h2>
            </div>
          </div>

          <ul className="stagger mt-stack-lg grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter">
            {sports.map((sport) => (
              <li key={sport.id}>
                <Link
                  to={isLoggedIn ? `/games?sportId=${sport.id}` : '/login'}
                  className="card-lift zoom-frame group relative block h-32 rounded-lg overflow-hidden border-2 border-outline-variant"
                >
                  {sportImage(sport) && (
                    <img
                      src={sportImage(sport)}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-primary/60 group-hover:bg-primary/45 transition-colors" />
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-on-primary">
                    <span className="material-symbols-outlined text-[26px]">{sport.icon}</span>
                    <span className="font-headline-sm text-headline-sm uppercase">{sport.name}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-surface-container-high border-y-2 border-outline-variant py-stack-xl">
          <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
            <div className="flex items-end justify-between gap-stack-md">
              <div>
                <p className="text-label-sm font-label-sm text-tertiary uppercase">Kicking off soon</p>
                <h2 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">Happening soon</h2>
              </div>
              <Link
                to={isLoggedIn ? '/games' : '/login'}
                className="link-underline flex items-center gap-1 text-label-md font-label-md text-primary"
              >
                View all
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            <div className="stagger mt-stack-lg grid gap-gutter sm:grid-cols-2 lg:grid-cols-3">
              {isLoading && Array.from({ length: 3 }, (unused, index) => <GameCardSkeleton key={index} />)}
              {!isLoading && games.slice(0, 6).map((game) => <GameCard key={game.id} game={game} />)}
            </div>

            {!isLoading && games.length === 0 && (
              <p className="mt-stack-lg font-body-md text-body-md text-on-surface-variant">
                No open games right now. Be the first to host one.
              </p>
            )}
          </div>
        </section>

        <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-xl">
          <p className="text-label-sm font-label-sm text-tertiary uppercase">How it works</p>
          <h2 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">
            Three steps to kick-off
          </h2>

          <ol className="stagger mt-stack-lg grid gap-gutter sm:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="card-lift flex flex-col gap-stack-md border-2 border-outline-variant rounded-lg bg-surface-container-lowest p-stack-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-on-primary">
                    <span className="material-symbols-outlined text-[24px]">{step.icon}</span>
                  </span>
                  <span className="font-headline-lg text-headline-lg text-outline-variant">{step.number}</span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface uppercase">{step.title}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="relative overflow-hidden bg-primary">
          <img src={JOIN_IMAGE} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/60" />
          <div className="relative max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-xl flex flex-col lg:flex-row lg:items-center lg:justify-between gap-stack-lg">
            <div className="max-w-xl">
              <h2 className="font-headline-lg text-headline-lg text-on-primary uppercase">
                Got a pitch booked and spots to fill?
              </h2>
              <p className="mt-stack-md font-body-lg text-body-lg text-on-primary/80">
                Post it on the board and let the right players come to you. Approve who joins, chat with the
                squad, show up ready.
              </p>
            </div>
            <Link
              to={isLoggedIn ? '/games/new' : '/login?mode=register'}
              className="press shrink-0 inline-flex items-center gap-2 self-start bg-accent text-on-accent px-7 py-4 text-label-md font-label-md font-bold uppercase hover:shadow-court transition-all"
            >
              Host a game
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}

export default HomePage
