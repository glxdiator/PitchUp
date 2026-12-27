// Data access for `chat_rooms`. Exactly one room exists per game; it is created with the
// game and destroyed with it, and its name tracks the game's title.
const { ChatRoom, Game, Sport, Participant, Message } = require('./index')
const { toSport } = require('./sportModel')
const { toDateOnly, toTimeOnly } = require('../utils/time')

const GAME_INCLUDE = { model: Game, as: 'game', include: [{ model: Sport, as: 'sport' }] }

/** Shape a room for the API, optionally with the most recent message attached. */
function toChatRoomResponse(row, lastMessage = null) {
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

async function getById(roomId) {
  return ChatRoom.findByPk(roomId, { include: [GAME_INCLUDE] })
}

async function getByGameId(gameId) {
  return ChatRoom.findOne({ where: { game_id: gameId }, include: [GAME_INCLUDE] })
}

/** Rooms belonging to games the user is on the team sheet for. */
async function getForUser(userId) {
  const participations = await Participant.findAll({
    where: { player_id: userId },
    attributes: ['game_id'],
  })
  const gameIds = participations.map((row) => row.game_id)
  if (gameIds.length === 0) return []

  return ChatRoom.findAll({ where: { game_id: gameIds }, include: [GAME_INCLUDE] })
}

async function messageCount(roomId) {
  return Message.count({ where: { room_id: roomId } })
}

module.exports = { toChatRoomResponse, getById, getByGameId, getForUser, messageCount }
