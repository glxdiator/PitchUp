import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import PageShell from '../layout/PageShell'
import EmptyState from '../ui/EmptyState'
import ListSkeleton from '../ui/ListSkeleton'
import SuccessBanner from '../ui/SuccessBanner'
import FormError from '../form/FormError'
import RequestTabs from '../requests/RequestTabs'
import RequestCard from '../requests/RequestCard'

/**
 * The request inbox, split into requests received as a host and requests sent as a player.
 * Every action re-reads the list afterwards so counts and statuses stay in step with the
 * server rather than being patched locally.
 */
function RequestsPage() {
  const [tab, setTab] = useState('incoming')
  const [requests, setRequests] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [pendingId, setPendingId] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let active = true

    async function loadRequests() {
      try {
        const data = await apiService.getRequests()
        if (!active) return
        setRequests(data)
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load your requests.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadRequests()
    return () => {
      active = false
    }
  }, [])

  /** Run one inbox action, then refresh. `pendingId` disables just that row's buttons. */
  async function runAction(requestId, action, successText, failureText) {
    setActionError('')
    setPendingId(requestId)
    try {
      await action(requestId)
      setRequests(await apiService.getRequests())
      setSuccessMessage(successText)
    } catch (error) {
      setActionError(error.message || failureText)
    } finally {
      setPendingId(null)
    }
  }

  const handleAccept = (id) =>
    runAction(id, apiService.acceptRequest, 'Request accepted. The player has been added to the game.', 'Could not accept the request.')
  const handleDecline = (id) =>
    runAction(id, apiService.declineRequest, 'Request declined.', 'Could not decline the request.')
  const handleCancel = (id) =>
    runAction(id, apiService.cancelRequest, 'Request withdrawn.', 'Could not withdraw the request.')

  const visibleRequests = requests.filter((request) => request.type === tab)
  const incomingCount = requests.filter((request) => request.type === 'incoming').length
  const outgoingCount = requests.filter((request) => request.type === 'outgoing').length

  return (
    <PageShell width="max-w-4xl">
      <div className="animate-fade-up">
        <p className="text-label-sm font-label-sm text-tertiary uppercase">Team sheet admin</p>
        <h1 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">Requests</h1>
      </div>

      <RequestTabs tab={tab} onChange={setTab} incomingCount={incomingCount} outgoingCount={outgoingCount} />

      {successMessage && (
        <div className="mt-stack-lg">
          <SuccessBanner message={successMessage} onDismiss={() => setSuccessMessage('')} />
        </div>
      )}

      {(loadError || actionError) && (
        <div className="mt-stack-lg">
          <FormError message={loadError || actionError} />
        </div>
      )}

      <div className="stagger mt-stack-lg flex flex-col gap-stack-md">
        {isLoading && <ListSkeleton rows={3} />}

        {!isLoading && visibleRequests.length === 0 && !loadError && (
          <EmptyState
            icon="inbox"
            title={tab === 'incoming' ? 'No requests yet' : 'No outgoing requests'}
            message={
              tab === 'incoming'
                ? 'Requests to join games you host will show up here.'
                : 'Browse games and request a spot to see it here.'
            }
            action={
              <Link
                to="/games"
                className="primary-btn bg-primary text-on-primary px-5 py-2.5 text-label-md font-label-md font-bold hover:bg-primary-container transition-colors"
              >
                Browse games
              </Link>
            }
          />
        )}

        {!isLoading &&
          visibleRequests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              isPending={pendingId === request.id}
              onAccept={handleAccept}
              onDecline={handleDecline}
              onCancel={handleCancel}
            />
          ))}
      </div>
    </PageShell>
  )
}

export default RequestsPage
