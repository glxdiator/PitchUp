const { Op } = require('sequelize')
const { JoinRequest, Game, User, Participant, sequelize } = require('./index')
const { toPublicUser } = require('./userModel')
const { toDateOnly, toTimeOnly } = require('../utils/time')

function toIso(value) {
  return value instanceof Date ? value.toISOString() : value
}

function incomingMessage(playerName, message) {
  return message
    ? `${playerName} asked to join: "${message}"`
    : `${playerName} asked to join this game.`
}

function outgoingMessage(message) {
  return message ? `You asked to join: "${message}"` : 'You asked to join this game.'
}

function toRequestResponse(row, type) {
  const data = row.get ? row.get({ plain: true }) : row
  const playerName = data.player?.name
  const status = data.status || 'pending'

  let summary
  if (status === 'accepted') {
    summary =
      type === 'outgoing'
        ? 'Your request was accepted. You are on the team sheet.'
        : `You accepted ${playerName}'s request.`
  } else if (status === 'declined') {
    summary =
      type === 'outgoing' ? 'Your request was declined.' : `You declined ${playerName}'s request.`
  } else {
    summary = type === 'incoming' ? incomingMessage(playerName, data.message) : outgoingMessage(data.message)
  }

  return {
    id: data.id,
    type,
    gameId: data.game_id,
    gameTitle: data.game?.title,
    gameDate: toDateOnly(data.game?.date),
    gameStartTime: toTimeOnly(data.game?.start_time),
    gameVenue: data.game?.venue,
    gameStatus: data.game?.status,
    hostId: data.game?.host_id,
    playerId: data.player_id,
    player: data.player ? toPublicUser(data.player) : null,
    fromUser: type === 'incoming' ? playerName : 'You',
    message: data.message || '',
    summary,
    status,
    createdAt: toIso(data.created_at),
  }
}

const GAME_ATTRIBUTES = ['id', 'title', 'date', 'start_time', 'venue', 'host_id', 'status', 'total_spots']
const PLAYER_ATTRIBUTES = ['id', 'name', 'avatar_url', 'skill_level', 'program', 'games_played', 'joined']

async function create(data) {
  const request = await JoinRequest.create({
    game_id: data.gameId,
    player_id: data.playerId,
    message: (data.message || '').trim(),
  })

  const row = await JoinRequest.findByPk(request.id, {
    include: [
      { model: Game, as: 'game', attributes: GAME_ATTRIBUTES },
      { model: User, as: 'player', attributes: PLAYER_ATTRIBUTES },
    ],
  })

  return toRequestResponse(row, 'outgoing')
}

async function getRequestsForUser(userId) {
  const incoming = await JoinRequest.findAll({
    where: { player_id: { [Op.ne]: userId } },
    include: [
      {
        model: Game,
        as: 'game',
        attributes: GAME_ATTRIBUTES,
        where: { host_id: userId },
      },
      { model: User, as: 'player', attributes: PLAYER_ATTRIBUTES },
    ],
  })

  const outgoing = await JoinRequest.findAll({
    where: { player_id: userId },
    include: [
      { model: Game, as: 'game', attributes: GAME_ATTRIBUTES },
      { model: User, as: 'player', attributes: PLAYER_ATTRIBUTES },
    ],
  })

  const asHost = incoming.map((row) => toRequestResponse(row, 'incoming'))
  const asPlayer = outgoing.map((row) => toRequestResponse(row, 'outgoing'))

  return [...asHost, ...asPlayer].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

async function getById(requestId) {
  return JoinRequest.findByPk(requestId, {
    include: [
      { model: Game, as: 'game', attributes: GAME_ATTRIBUTES },
      { model: User, as: 'player', attributes: PLAYER_ATTRIBUTES },
    ],
  })
}

async function findPending(gameId, playerId) {
  return JoinRequest.findOne({ where: { game_id: gameId, player_id: playerId, status: 'pending' } })
}

// Accepting has to be atomic. Every accept for a game queues behind an exclusive lock on
// the game row, and the team sheet is then read with FOR UPDATE so the count reflects
// rows other transactions have already committed rather than this one's older snapshot.
// Without both, two accepts racing for the last spot each see a free seat and overbook.
async function accept(requestId, hostId) {
  return sequelize.transaction(async (transaction) => {
    const request = await JoinRequest.findByPk(requestId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    })
    if (!request) return { error: 'not_found' }

    const game = await Game.findByPk(request.game_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    })
    if (!game || Number(game.host_id) !== Number(hostId)) return { error: 'forbidden' }
    if (game.status === 'cancelled') return { error: 'cancelled' }
    if (game.status === 'finished') return { error: 'finished' }
    if (request.status !== 'pending') return { error: 'not_pending' }

    const participants = await Participant.findAll({
      where: { game_id: game.id },
      attributes: ['id', 'player_id'],
      transaction,
      lock: transaction.LOCK.UPDATE,
    })

    const alreadyPlaying = participants.some(
      (row) => Number(row.player_id) === Number(request.player_id),
    )

    if (!alreadyPlaying) {
      if (participants.length >= game.total_spots) return { error: 'full' }
      await Participant.create(
        { game_id: game.id, player_id: request.player_id, is_host: false },
        { transaction },
      )
    }

    await JoinRequest.update({ status: 'accepted' }, { where: { id: requestId }, transaction })

    const updated = await JoinRequest.findByPk(requestId, {
      include: [
        { model: Game, as: 'game', attributes: GAME_ATTRIBUTES },
        { model: User, as: 'player', attributes: PLAYER_ATTRIBUTES },
      ],
      transaction,
    })

    return {
      gameId: game.id,
      gameTitle: game.title,
      playerId: request.player_id,
      playerName: updated.player?.name || 'A player',
      alreadyPlaying,
      request: toRequestResponse(updated, 'incoming'),
    }
  })
}

async function decline(requestId, hostId) {
  const row = await getById(requestId)
  if (!row) return { error: 'not_found' }

  const game = row.game
  if (!game || game.host_id !== hostId) return { error: 'forbidden' }
  if (row.status !== 'pending') return { error: 'not_pending' }

  await JoinRequest.update({ status: 'declined' }, { where: { id: requestId } })
  return { ok: true }
}

/** Set a request's status directly. Used by the generic PATCH route. */
async function setStatus(requestId, status) {
  return JoinRequest.update({ status }, { where: { id: requestId } })
}

/** Reword a pending request's message. */
async function setMessage(requestId, message) {
  return JoinRequest.update({ message }, { where: { id: requestId } })
}

async function remove(requestId) {
  return JoinRequest.destroy({ where: { id: requestId } })
}

module.exports = {
  toRequestResponse,
  create,
  getRequestsForUser,
  getById,
  findPending,
  accept,
  decline,
  setStatus,
  setMessage,
  remove,
}
