import { useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import * as apiService from '../services/apiService'

/** Rooms are named after the game they belong to. */
export function roomNameForGame(gameId) {
  return `game-${gameId}`
}

/**
 * Owns the Socket.IO connection for the chat screen.
 *
 * One socket is kept for the lifetime of the page; switching conversations leaves the
 * previous room and joins the new one, so a socket is only ever in the room currently on
 * screen. Without the leave, a socket would accumulate every room visited and keep
 * receiving traffic for conversations the user has navigated away from.
 *
 * @param gameId     the conversation to be in
 * @param onMessage  called with each incoming message for the active room
 */
export function useChatSocket(gameId, onMessage) {
  const socketRef = useRef(null)
  const roomRef = useRef(roomNameForGame(gameId))
  const handlerRef = useRef(onMessage)

  const [connected, setConnected] = useState(false)
  const [denied, setDenied] = useState(false)

  // Kept in a ref so a new callback identity does not tear down the socket.
  useEffect(() => {
    handlerRef.current = onMessage
  }, [onMessage])

  // Connect once.
  useEffect(() => {
    // io() without a URL connects back to the origin the page was served from. Socket.IO
    // shares the Express HTTP server, so that is the API in production; in development
    // the Vite dev server proxies /socket.io through to it (see vite.config.mjs).
    const socket = io({ transports: ['websocket'], auth: { token: apiService.getAuthToken() } })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('join-room', roomRef.current)
    })

    socket.on('chat-message', (data) => {
      // The socket may briefly still be in a room being left; ignore anything not for
      // the conversation currently on screen.
      if (data.room !== roomRef.current) return
      handlerRef.current?.(data)
    })

    socket.on('room-denied', () => setDenied(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('connect_error', () => setConnected(false))

    return () => {
      socket.emit('leave-room', roomRef.current)
      socket.disconnect()
    }
  }, [])

  // Switch rooms when the conversation changes.
  useEffect(() => {
    const socket = socketRef.current
    const nextRoom = roomNameForGame(gameId)
    const previousRoom = roomRef.current

    if (previousRoom === nextRoom) return
    roomRef.current = nextRoom
    setDenied(false)

    if (socket?.connected) {
      socket.emit('leave-room', previousRoom)
      socket.emit('join-room', nextRoom)
    }
  }, [gameId])

  /** Relay a message that has already been persisted through the REST API. */
  function broadcast(body) {
    if (socketRef.current?.connected) {
      socketRef.current.emit('chat-message', { room: roomRef.current, message: body })
    }
  }

  return { connected, denied, broadcast }
}
