const { ChatRoom, Message, Game, Participant, User, Sport } = require('./index')
const { toPublicUser } = require('./userModel')
const { toSport } = require('./sportModel')
const { toDateOnly, toTimeOnly } = require('../utils/time')

const SENDER_ATTRIBUTES = ['id', 'name', 'avatar_url', 'skill_level', 'program', 'games_played', 'joined']

function toMessageResponse(row) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row
  return {
    id: data.id,
    roomId: data.room_id,
    senderId: data.sender_id,
    sender: data.sender ? toPublicUser(data.sender) : null,
    body: data.body,
    type: data.type || 'text',
    createdAt: data.created_at,
  }
}

function toRoomResponse(row, lastMessage = null) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row
  return {
    id: data.id,
    gameId: data.game_id,
    name: data.name,
    game: data.game
      ? {
          id: data.game.id,
          title: data.game.title,
          date: toDateOnly(data.game.date),
          startTime: toTimeOnly(data.game.start_time),
          venue: data.game.venue,
          status: data.game.status,
          hostId: data.game.host_id,
          coverImage: data.game.cover_image || '',
          sport: data.game.sport ? toSport(data.game.sport) : null,
        }
      : null,
    lastMessage,
    createdAt: data.created_at,
  }
}

async function getRoomById(roomId) {
  return ChatRoom.findByPk(roomId, {
    include: [{ model: Game, as: 'game', include: [{ model: Sport, as: 'sport' }] }],
  })
}

async function getRoomByGameId(gameId) {
  return ChatRoom.findOne({
    where: { game_id: gameId },
    include: [{ model: Game, as: 'game', include: [{ model: Sport, as: 'sport' }] }],
  })
}

async function getLastMessage(roomId) {
  const row = await Message.findOne({
    where: { room_id: roomId },
    include: [{ model: User, as: 'sender', attributes: SENDER_ATTRIBUTES }],
    order: [['created_at', 'DESC']],
  })
  return toMessageResponse(row)
}

async function getConversationsForUser(userId) {
  const participations = await Participant.findAll({
    where: { player_id: userId },
    attributes: ['game_id'],
  })
  const gameIds = participations.map((row) => row.game_id)
  if (gameIds.length === 0) return []

  const rooms = await ChatRoom.findAll({
    where: { game_id: gameIds },
    include: [{ model: Game, as: 'game', include: [{ model: Sport, as: 'sport' }] }],
  })

  const conversations = []
  for (const room of rooms) {
    const lastMessage = await getLastMessage(room.id)
    conversations.push(toRoomResponse(room, lastMessage))
  }

  return conversations.sort((a, b) => {
    const aTime = new Date(a.lastMessage?.createdAt || a.createdAt).getTime()
    const bTime = new Date(b.lastMessage?.createdAt || b.createdAt).getTime()
    return bTime - aTime
  })
}

async function canAccessRoom(userId, role, roomId) {
  const room = await getRoomById(roomId)
  if (!room) return { room: null, allowed: false }
  if (role === 'admin') return { room, allowed: true }

  const total = await Participant.count({ where: { game_id: room.game_id, player_id: userId } })
  return { room, allowed: total > 0 }
}

async function getMessages(roomId, limit = 100) {
  const rows = await Message.findAll({
    where: { room_id: roomId },
    include: [{ model: User, as: 'sender', attributes: SENDER_ATTRIBUTES }],
    order: [['created_at', 'ASC']],
    limit,
  })
  return rows.map(toMessageResponse)
}

async function create(data) {
  const message = await Message.create({
    room_id: data.roomId,
    sender_id: data.senderId,
    body: data.body,
    type: data.type || 'text',
  })

  const row = await Message.findByPk(message.id, {
    include: [{ model: User, as: 'sender', attributes: SENDER_ATTRIBUTES }],
  })

  return toMessageResponse(row)
}

async function createSystemMessage(gameId, senderId, body) {
  const room = await getRoomByGameId(gameId)
  if (!room) return null
  return create({ roomId: room.id, senderId, body, type: 'system' })
}

module.exports = {
  toMessageResponse,
  toRoomResponse,
  getRoomById,
  getRoomByGameId,
  getConversationsForUser,
  canAccessRoom,
  getMessages,
  getLastMessage,
  create,
  createSystemMessage,
}
