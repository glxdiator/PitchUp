// Data access for the `participants` join table — the confirmed team sheet of a game.
// A row is created for the host when a game is posted, and for a player when the host
// accepts their join request.
const { Participant, Game, User, Sport } = require('./index')
const { toPublicUser } = require('./userModel')
const { toSport } = require('./sportModel')
const { toDateOnly, toTimeOnly } = require('../utils/time')

const PLAYER_ATTRIBUTES = ['id', 'name', 'avatar_url', 'skill_level', 'program', 'games_played', 'joined']

/** Shape a row for the API: snake_case columns become camelCase fields. */
function toParticipantResponse(row) {
  if (!row) return null
  const data = row.get ? row.get({ plain: true }) : row

  return {
    id: data.id,
    gameId: data.game_id,
    playerId: data.player_id,
    isHost: Boolean(data.is_host),
    joinedAt: data.created_at,
    player: data.player ? toPublicUser(data.player) : null,
    game: data.game
      ? {
          id: data.game.id,
          title: data.game.title,
          date: toDateOnly(data.game.date),
          startTime: toTimeOnly(data.game.start_time),
          venue: data.game.venue,
          status: data.game.status,
          hostId: data.game.host_id,
          sport: data.game.sport ? toSport(data.game.sport) : null,
        }
      : null,
  }
}

/** The team sheet for one game, hosts first by insertion order. */
async function getByGame(gameId) {
  const rows = await Participant.findAll({
    where: { game_id: gameId },
    include: [{ model: User, as: 'player', attributes: PLAYER_ATTRIBUTES }],
    order: [['id', 'ASC']],
  })
  return rows.map(toParticipantResponse)
}

/** Every team sheet a given player appears on, with the game attached. */
async function getByPlayer(playerId) {
  const rows = await Participant.findAll({
    where: { player_id: playerId },
    include: [{ model: Game, as: 'game', include: [{ model: Sport, as: 'sport' }] }],
    order: [['id', 'DESC']],
  })
  return rows.map(toParticipantResponse)
}

/** One participant row with the game it belongs to, for ownership checks. */
async function getById(participantId) {
  const row = await Participant.findByPk(participantId, {
    include: [
      { model: User, as: 'player', attributes: PLAYER_ATTRIBUTES },
      { model: Game, as: 'game' },
    ],
  })
  return row ? toParticipantResponse(row) : null
}

async function count(gameId) {
  return Participant.count({ where: { game_id: gameId } })
}

module.exports = { toParticipantResponse, getByGame, getByPlayer, getById, count }
