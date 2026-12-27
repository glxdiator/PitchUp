import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import PageShell from '../layout/PageShell'
import EmptyState from '../ui/EmptyState'
import ListSkeleton from '../ui/ListSkeleton'
import FormError from '../form/FormError'
import ConversationRow from '../chat/ConversationRow'

/**
 * The list of group chats the user belongs to — one per game they are on the team sheet
 * for. Filtering happens client-side because the list is small and already loaded.
 */
function ChatsPage() {
  const [conversations, setConversations] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let active = true

    async function loadConversations() {
      try {
        const [data, user] = await Promise.all([apiService.getConversations(), apiService.getCurrentUser()])
        if (!active) return
        setConversations(data)
        setCurrentUser(user)
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not load your chats.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadConversations()
    return () => {
      active = false
    }
  }, [])

  const term = search.trim().toLowerCase()
  const visibleConversations = term
    ? conversations.filter(
        (room) =>
          room.name.toLowerCase().includes(term) ||
          (room.lastMessage?.body || '').toLowerCase().includes(term),
      )
    : conversations

  return (
    <PageShell width="max-w-4xl">
      <div className="animate-fade-up">
        <p className="text-label-sm font-label-sm text-tertiary uppercase">Your squads</p>
        <h1 className="mt-1 font-headline-lg text-headline-lg text-primary uppercase">Chats</h1>
      </div>

      <div className="animate-fade-up relative mt-stack-lg">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="material-symbols-outlined text-outline text-body-lg">search</span>
        </div>
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search messages, games, or players..."
          aria-label="Search chats"
          className="w-full pl-10 pr-3 py-3 border-2 border-primary bg-surface-container-lowest font-body-md text-body-md text-on-surface placeholder-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary transition-shadow"
        />
      </div>

      <hr className="court-divider mt-stack-lg" />

      {loadError && (
        <div className="mt-stack-lg">
          <FormError message={loadError} />
        </div>
      )}

      {isLoading && (
        <div className="mt-stack-lg">
          <ListSkeleton rows={4} />
        </div>
      )}

      {!isLoading && visibleConversations.length === 0 && !loadError && (
        <div className="mt-stack-lg">
          <EmptyState
            icon="chat_bubble"
            title={term ? 'No chats match that search' : 'No chats yet'}
            message={
              term
                ? 'Try a different game name or message.'
                : 'Join or host a game and its group chat will appear here.'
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
        </div>
      )}

      {!isLoading && visibleConversations.length > 0 && (
        <ul className="stagger mt-stack-lg border-2 border-outline-variant rounded-lg bg-surface-container-lowest divide-y-2 divide-outline-variant overflow-hidden">
          {visibleConversations.map((room) => (
            <ConversationRow key={room.id} room={room} currentUserId={currentUser?.id} />
          ))}
        </ul>
      )}
    </PageShell>
  )
}

export default ChatsPage
