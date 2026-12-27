const { Server } = require('socket.io')
const { verifyToken } = require('./authentication')
const { logger } = require('./logger')
const gameModel = require('../models/gameModel')

const MAX_MESSAGE_LENGTH = 2000
const ROOM_RE = /^game-(\d+)$/

/** Room names are derived from the game id, so 'game-12' is the chat for game 12. */
function gameIdFromRoom(room) {
  const match = ROOM_RE.exec(String(room || ''))
  return match ? Number(match[1]) : null
}

// The REST layer gates every chat read and write on room membership; the socket has to
// apply the same rule or it is a way straight around it.
async function canJoinRoom(user, gameId) {
  if (!user) return false
  if (user.role === 'admin') return true
  return gameModel.isParticipant(gameId, user.id)
}

let server = null

/**
 * Start the Socket.IO chat server on top of the Express HTTP server.
 *
 * It shares that server rather than opening a port of its own, because the campus cloud
 * exposes a single port per node — so the API, the React app and the chat all live on one
 * origin, in production and locally alike.
 *
 * Handles the full connection lifecycle: an authenticated handshake, membership-checked
 * room joins, relaying messages, leaving rooms, and cleaning up on disconnect.
 */
function start(httpServer, corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173') {
  if (server) return server

  const origins =
    corsOrigin === '*'
      ? true
      : corsOrigin
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean)

  server = new Server(httpServer, {
    cors: { origin: origins, methods: ['GET', 'POST'], credentials: true },
  })

  // Handshake gate: an unauthenticated socket is refused before it can join anything.
  // The identity used for every later event comes from this verified token, never from
  // the client's own claims.
  server.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication token not provided'))

    try {
      socket.data.user = verifyToken(token)
      return next()
    } catch {
      return next(new Error('Invalid or expired token'))
    }
  })

  server.on('connection', (socket) => {
    const user = socket.data.user
    logger.info(`[socket.io] connected ${socket.id} (user ${user.id} ${user.name})`)

    // Join a game's room after re-checking membership server-side.
    socket.on('join-room', async (room) => {
      const gameId = gameIdFromRoom(room)
      if (gameId === null) return

      try {
        if (!(await canJoinRoom(user, gameId))) {
          socket.emit('room-denied', { room: String(room) })
          logger.warn(`[socket.io] user ${user.id} denied room ${room}`)
          return
        }
      } catch (err) {
        logger.error(`[socket.io] membership check failed: ${err.message}`)
        return
      }

      socket.join(String(room))
      socket.emit('room-joined', { room: String(room) })
      logger.info(`[socket.io] user ${user.id} joined ${room}`)
    })

    // Leave a room explicitly. The client emits this when switching chats so a socket
    // holds exactly one room at a time instead of accumulating every room it has visited.
    socket.on('leave-room', (room) => {
      if (!room) return
      socket.leave(String(room))
      logger.info(`[socket.io] user ${user.id} left ${room}`)
    })

    socket.on('chat-message', (payload) => {
      if (!payload || typeof payload.message !== 'string') return

      const room = String(payload.room || '')
      const message = payload.message.trim()
      if (!message) return

      // Only a socket that already passed the join check is in the room, and the sender
      // is taken from the verified token so a client cannot post as somebody else.
      if (!socket.rooms.has(room)) return

      socket.to(room).emit('chat-message', {
        room,
        message: message.slice(0, MAX_MESSAGE_LENGTH),
        senderId: user.id,
        senderName: user.name,
        createdAt: new Date().toISOString(),
      })
    })

    // 'disconnecting' still has socket.rooms populated, so the rooms being left can be
    // announced to the people still in them before Socket.IO tears the membership down.
    socket.on('disconnecting', (reason) => {
      for (const room of socket.rooms) {
        if (room === socket.id) continue
        socket.to(room).emit('user-left', { room, userId: user.id, name: user.name })
      }
      logger.info(`[socket.io] disconnecting ${socket.id} (${reason})`)
    })

    // By this point Socket.IO has already removed the socket from every room; this is
    // where any per-connection state of our own would be released.
    socket.on('disconnect', (reason) => {
      logger.info(`[socket.io] disconnected ${socket.id} (user ${user.id}) — ${reason}`)
    })

    socket.on('error', (err) => {
      logger.error(`[socket.io] socket error: ${err.message}`)
    })
  })

  server.on('error', (err) => {
    logger.error(`[socket.io] server error: ${err.message}`)
  })

  logger.info('Socket.IO chat attached to the HTTP server')
  return server
}

module.exports = { start }
