import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import PageShell from '../layout/PageShell'
import ErrorState from '../layout/ErrorState'
import PageSkeleton from '../ui/PageSkeleton'
import BackButton from '../ui/BackButton'
import SuccessBanner from '../ui/SuccessBanner'
import ConfirmModal from '../modals/ConfirmModal'
import RequestModal from '../modals/RequestModal'
import GameHero from '../game/GameHero'
import GameFactGrid from '../game/GameFactGrid'
import GameLocation from '../game/GameLocation'
import GameSidebar from '../game/GameSidebar'
import HostControls from '../game/HostControls'

/**
 * Everything about one game, plus whichever actions apply to the person looking at it.
 * The host and administrators additionally get the management panel.
 */
function GameDetailPage() {
  const { id } = useParams()

  const [game, setGame] = useState(null)
  const [participants, setParticipants] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [myRequests, setMyRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [requestOpen, setRequestOpen] = useState(false)
  const [requestError, setRequestError] = useState('')
  const [isRequesting, setIsRequesting] = useState(false)

  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)

  useEffect(() => {
    let active = true
    setIsLoading(true)

    async function loadGame() {
      try {
        const [gameData, participantData, user, requests] = await Promise.all([
          apiService.getGameById(id),
          apiService.getParticipants(id),
          apiService.getCurrentUser(),
          apiService.getRequests(),
        ])
        if (!active) return
        setGame(gameData)
        setParticipants(participantData)
        setCurrentUser(user)
        setMyRequests(requests.filter((request) => request.type === 'outgoing'))
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load this game.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadGame()
    return () => {
      active = false
    }
  }, [id])

  /** Re-read everything an action can change: capacity, the team sheet and my requests. */
  async function refreshGame() {
    const [gameData, participantData, requests] = await Promise.all([
      apiService.getGameById(id),
      apiService.getParticipants(id),
      apiService.getRequests(),
    ])
    setGame(gameData)
    setParticipants(participantData)
    setMyRequests(requests.filter((request) => request.type === 'outgoing'))
  }

  async function handleRequestSpot(message) {
    setRequestError('')
    setIsRequesting(true)
    try {
      await apiService.requestSpot(id, { message })
      await refreshGame()
      setRequestOpen(false)
      setSuccessMessage('Request sent. The host will get back to you.')
    } catch (error) {
      setRequestError(error.message || 'Could not send the request.')
    } finally {
      setIsRequesting(false)
    }
  }

  async function handleCancelGame() {
    setCancelError('')
    setIsCancelling(true)
    try {
      await apiService.updateGame(id, { status: 'cancelled' })
      await refreshGame()
      setCancelOpen(false)
      setSuccessMessage('Game cancelled.')
    } catch (error) {
      setCancelError(error.message || 'Could not cancel the game.')
    } finally {
      setIsCancelling(false)
    }
  }

  if (isLoading) {
    return (
      <PageShell>
        <PageSkeleton rows={4} />
      </PageShell>
    )
  }

  if (loadError || !game) {
    return (
      <PageShell centered>
        <ErrorState title="Game unavailable" message={loadError || 'This game could not be found.'} />
      </PageShell>
    )
  }

  const isHost = currentUser && Number(currentUser.id) === Number(game.hostId)
  const isAdmin = currentUser?.role === 'admin'
  const myParticipant = participants.find(
    (participant) => Number(participant.player.id) === Number(currentUser?.id),
  )
  const pendingRequest = myRequests.find(
    (request) => Number(request.gameId) === Number(game.id) && request.status === 'pending',
  )

  return (
    <PageShell>
      <div className="mb-stack-md flex flex-wrap items-center gap-stack-md">
        <BackButton to="/games" />
        <nav aria-label="Breadcrumb">
          <Link to="/games" className="text-label-sm font-label-sm text-on-surface-variant hover:text-primary uppercase">
            Games
          </Link>
          <span className="text-label-sm font-label-sm text-on-surface-variant uppercase"> / {game.title}</span>
        </nav>
      </div>

      {successMessage && (
        <div className="mb-stack-md">
          <SuccessBanner message={successMessage} onDismiss={() => setSuccessMessage('')} />
        </div>
      )}

      <div className="grid gap-stack-lg lg:grid-cols-[1fr_360px] items-start">
        <div className="animate-fade-up">
          <GameHero game={game} />
          <GameFactGrid game={game} />

          <hr className="court-divider my-stack-lg" />
          <h2 className="font-headline-sm text-headline-sm text-on-surface uppercase">Details</h2>
          <p className="mt-stack-md font-body-md text-body-md text-on-surface-variant whitespace-pre-line">
            {game.description || 'No description provided.'}
          </p>

          <hr className="court-divider my-stack-lg" />
          <GameLocation game={game} />
        </div>

        <div className="animate-fade-up flex flex-col gap-stack-md lg:sticky lg:top-20" style={{ animationDelay: '0.1s' }}>
          <GameSidebar
            game={game}
            participants={participants}
            isHost={isHost}
            myParticipant={myParticipant}
            pendingRequest={pendingRequest}
            onRequest={() => setRequestOpen(true)}
          />

          {(isHost || isAdmin) && (
            <HostControls game={game} isHost={isHost} onCancel={() => setCancelOpen(true)} />
          )}
        </div>
      </div>

      <RequestModal
        open={requestOpen}
        gameTitle={game.title}
        error={requestError}
        isLoading={isRequesting}
        onConfirm={handleRequestSpot}
        onCancel={() => setRequestOpen(false)}
      />

      <ConfirmModal
        open={cancelOpen}
        title="Cancel this game?"
        message="Players will see this game as cancelled and nobody else can request a spot."
        error={cancelError}
        confirmLabel="Cancel game"
        isLoading={isCancelling}
        onConfirm={handleCancelGame}
        onCancel={() => setCancelOpen(false)}
      />
    </PageShell>
  )
}

export default GameDetailPage
