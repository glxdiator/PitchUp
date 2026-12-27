import { Link } from 'react-router-dom'
import GameCard from '../ui/GameCard'
import EmptyState from '../ui/EmptyState'

/** The "games I host" grid at the bottom of the profile. */
function HostedGamesSection({ games }) {
  return (
    <>
      <hr className="court-divider my-stack-xl" />
      <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">Games I host</h2>

      {games.length > 0 ? (
        <div className="stagger mt-stack-lg grid gap-gutter sm:grid-cols-2">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="mt-stack-lg">
          <EmptyState
            icon="sports_soccer"
            title="You have not hosted a game yet"
            message="Post a game and players can request a spot right away."
            action={
              <Link
                to="/games/new"
                className="primary-btn bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold hover:bg-primary-container transition-colors"
              >
                Host a game
              </Link>
            }
          />
        </div>
      )}
    </>
  )
}

export default HostedGamesSection
