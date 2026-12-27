import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import * as apiService from '../../services/apiService'
import { useChatSocket } from '../../hooks/useChatSocket'
import { buildTimeline, lastReplyIndex } from '../../utils/chatTimeline'
import NavBar from '../layout/NavBar'
import ErrorState from '../layout/ErrorState'
import ChatSkeleton from '../ui/ChatSkeleton'
import ChatRoomList from '../chat/ChatRoomList'
import ChatHeader from '../chat/ChatHeader'
import MessageBubble from '../chat/MessageBubble'
import MessageComposer from '../chat/MessageComposer'
import SystemNotice from '../chat/SystemNotice'
import DateDivider from '../chat/DateDivider'

/**
 * Group chat for one game, with a sidebar for switching between rooms.
 *
 * History is loaded over REST and new messages arrive over Socket.IO. A message the user
 * sends is persisted through the API first and only then relayed to the room, so the
 * stored history and what everyone sees live stay in agreement.
 */
function ChatPage() {
  const { gameId } = useParams()
  const navigate = useNavigate()

  const [conversations, setConversations] = useState([])
  const [game, setGame] = useState(null)
  const [messages, setMessages] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [sendError, setSendError] = useState('')

  const bottomRef = useRef(null)

  // Appends a message that arrived over the socket from somebody else.
  const handleIncoming = useCallback((data) => {
    setMessages((current) => [
      ...current,
      {
        id: `ws-${Date.now()}-${Math.random()}`,
        roomId: null,
        senderId: data.senderId,
        sender: { id: data.senderId, name: data.senderName },
        body: data.message,
        type: 'text',
        createdAt: data.createdAt || new Date().toISOString(),
      },
    ])
  }, [])

  const { connected, broadcast } = useChatSocket(gameId, handleIncoming)

  useEffect(() => {
    let active = true
    setIsLoading(true)

    async function loadChat() {
      try {
        const [conversationData, user, gameData, chatData] = await Promise.all([
          apiService.getConversations(),
          apiService.getCurrentUser(),
          apiService.getGameById(gameId),
          apiService.getGameMessages(gameId),
        ])
        if (!active) return
        setConversations(conversationData)
        setCurrentUser(user)
        setGame(gameData)
        setMessages(chatData.messages)
        setLoadError('')
      } catch (error) {
        if (active) setLoadError(error.message || 'Could not open this chat.')
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadChat()
    return () => {
      active = false
    }
  }, [gameId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(text) {
    setSendError('')
    try {
      const saved = await apiService.sendMessage(gameId, text)
      setMessages((current) => [...current, saved])
      broadcast(saved.body)
    } catch (error) {
      setSendError(error.message || 'Message could not be sent.')
      throw error
    }
  }

  // "Guest" is the fallback for a visitor whose profile has not resolved.
  const displayName = currentUser?.name || 'Guest'
  const timeline = buildTimeline(messages)
  const readUpTo = lastReplyIndex(messages, currentUser?.id)

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <NavBar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 flex flex-col items-center justify-center gap-stack-md px-margin-mobile"
        >
          <ErrorState title="Chat unavailable" message={loadError} actionTo="/chats" actionLabel="Back to chats" />
        </main>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-surface overflow-hidden">
      <NavBar />

      <div className="flex-1 flex max-w-container-max w-full mx-auto overflow-hidden">
        <ChatRoomList
          conversations={conversations}
          activeGameId={gameId}
          onSelect={(nextGameId) => navigate(`/chat/${nextGameId}`)}
        />

        <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col overflow-hidden">
          <ChatHeader game={game} gameId={gameId} connected={connected} />

          <div className="flex-1 overflow-y-auto px-stack-md py-stack-md">
            {isLoading ? (
              <ChatSkeleton rows={6} />
            ) : (
              timeline.map((row, rowIndex) => {
                const spacing = rowIndex === 0 ? '' : 'mt-stack-md'

                if (row.kind === 'divider') {
                  return <DateDivider key={row.key} label={row.label} className={rowIndex === 0 ? '' : 'mt-stack-lg'} />
                }
                if (row.kind === 'system') {
                  return <SystemNotice key={row.key} body={row.message.body} className={spacing} />
                }

                const isOwn = Number(row.message.senderId) === Number(currentUser?.id)
                return (
                  <MessageBubble
                    key={row.key}
                    message={row.message}
                    isOwn={isOwn}
                    startsGroup={row.startsGroup}
                    endsGroup={row.endsGroup}
                    isRead={isOwn && row.messageIndex < readUpTo}
                    spacing={rowIndex === 0 ? '' : row.startsGroup ? 'mt-stack-md' : 'mt-0.5'}
                  />
                )
              })
            )}
            <div ref={bottomRef} />
          </div>

          {sendError && (
            <p className="px-stack-md text-error font-label-md text-label-md" role="alert">
              {sendError}
            </p>
          )}

          <MessageComposer displayName={displayName} onSend={handleSend} disabled={isLoading} />
        </main>
      </div>
    </div>
  )
}

export default ChatPage
