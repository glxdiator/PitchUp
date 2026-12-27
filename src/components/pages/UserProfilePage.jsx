import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import PageShell from '../layout/PageShell'
import ErrorState from '../layout/ErrorState'
import PageSkeleton from '../ui/PageSkeleton'
import GameCard from '../ui/GameCard'
import EmptyState from '../ui/EmptyState'
import BackButton from '../ui/BackButton'
import PublicProfileCard from '../profile/PublicProfileCard'

/**
 * Another player's profile. Regular users see the public fields; administrators and the
 * owner additionally see the private block.
 */
function UserProfilePage() {
  const { id } = useParams()

  const [profile, setProfile] = useState(null)
  const [currentUser, setCurrentUser] = useState(null)
  const [hostedGames, setHostedGames] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true
    setIsLoading(true)

    async function loadProfile() {
      try {
        const [user, viewer, games] = await Promise.all([
          apiService.getUserById(id),
          apiService.getCurrentUser(),
          apiService.getGamesByHost(id),
        ])
        if (!active) return
        setProfile(user)
        setCurrentUser(viewer)
        setHostedGames(games)
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load this profile.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [id])

  if (isLoading) {
    return (
      <PageShell width="max-w-3xl">
        <PageSkeleton rows={2} />
      </PageShell>
    )
  }

  if (loadError || !profile) {
    return (
      <PageShell centered>
        <ErrorState title="Profile unavailable" message={loadError || 'This player could not be found.'} />
      </PageShell>
    )
  }

  const canSeeFullProfile =
    currentUser && (currentUser.role === 'admin' || Number(currentUser.id) === Number(profile.id))

  return (
    <PageShell width="max-w-3xl">
      <div className="animate-fade-up mb-stack-md">
        <BackButton to="/games" />
      </div>

      <PublicProfileCard profile={profile} canSeeFullProfile={canSeeFullProfile} />

      <hr className="court-divider my-stack-lg" />

      <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">
        Games hosted by {profile.name}
      </h2>

      {hostedGames.length > 0 ? (
        <div className="mt-stack-lg grid gap-gutter sm:grid-cols-2">
          {hostedGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="mt-stack-lg">
          <EmptyState
            icon="sports_soccer"
            title="No games hosted yet"
            message={`${profile.name} has not posted a game so far.`}
          />
        </div>
      )}
    </PageShell>
  )
}

export default UserProfilePage
