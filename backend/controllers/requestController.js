// Join requests: the second entity with a full CRUD surface.
// Create lives on the game resource (POST /api/games/:id/requests) because a request
// only exists in the context of a game; read, update and delete are here.
const requestModel = require('../models/requestModel')
const gameModel = require('../models/gameModel')
const messageModel = require('../models/messageModel')
const { logger } = require('../services/logger')
const { asyncHandler, isBadText, isValidRequestStatus } = require('../utils/validate')
const { sendError } = require('../utils/fail')

/** GET /api/requests — the caller's inbox: requests they received and ones they sent. */
const getRequests = asyncHandler(async (req, res) => {
  return res.json(await requestModel.getRequestsForUser(req.user.id))
})

/**
 * GET /api/requests/:id — one request.
 * Visible to the player who sent it, the host who received it, and administrators.
 */
const getRequest = asyncHandler(async (req, res) => {
  const row = await requestModel.getById(req.validId)
  if (!row) return sendError(res, 404, 'Request not found')

  const isPlayer = Number(row.player_id) === Number(req.user.id)
  const isHost = Number(row.game?.host_id) === Number(req.user.id)
  if (!isPlayer && !isHost && req.user.role !== 'admin') {
    return sendError(res, 403, 'You cannot view this request')
  }

  return res.json(requestModel.toRequestResponse(row, isHost ? 'incoming' : 'outgoing'))
})

/**
 * PATCH /api/requests/:id — the generic update that completes CRUD on this entity.
 * Who may change what differs by field: the host decides the `status`, while the player
 * who sent the request may still reword their `message` for as long as it is pending.
 * Setting status to 'accepted' routes through the same locked transaction as
 * POST /accept, so the two paths cannot disagree about the last free spot.
 */
const updateRequest = asyncHandler(async (req, res) => {
  const row = await requestModel.getById(req.validId)
  if (!row) return sendError(res, 404, 'Request not found')

  const body = req.body || {}
  const isPlayer = Number(row.player_id) === Number(req.user.id)
  const isHost = Number(row.game?.host_id) === Number(req.user.id)
  const isAdmin = req.user.role === 'admin'

  if (body.status !== undefined) {
    if (!isHost && !isAdmin) {
      return sendError(res, 403, 'Only the host can change the status of a request')
    }
    if (!isValidRequestStatus(body.status)) {
      return sendError(res, 400, 'Status must be pending, accepted or declined')
    }

    if (body.status === 'accepted') {
      return acceptRequest(req, res)
    }
    if (body.status === 'declined') {
      const result = await requestModel.decline(req.validId, row.game.host_id)
      if (result.error === 'not_pending') return sendError(res, 400, 'This request is no longer pending')
    } else {
      await requestModel.setStatus(req.validId, 'pending')
    }
  }

  if (body.message !== undefined) {
    if (!isPlayer && !isAdmin) {
      return sendError(res, 403, 'Only the player who sent this request can edit its message')
    }
    if (isBadText(body.message) && body.message !== '') {
      return sendError(res, 400, 'Message must be text')
    }
    if (row.status !== 'pending' && !isAdmin) {
      return sendError(res, 409, 'This request has already been answered and cannot be edited')
    }
    await requestModel.setMessage(req.validId, String(body.message).trim())
  }

  const updated = await requestModel.getById(req.validId)
  return res.json(requestModel.toRequestResponse(updated, isHost ? 'incoming' : 'outgoing'))
})

/**
 * POST /api/requests/:id/accept — the host adds the player to the team sheet.
 * The model does the work inside a transaction with row locks; every failure mode it can
 * report is mapped onto a distinct HTTP status here.
 */
const acceptRequest = asyncHandler(async (req, res) => {
  const result = await requestModel.accept(req.validId, req.user.id)
  if (result.error === 'not_found') return sendError(res, 404, 'Request not found')
  if (result.error === 'forbidden') return sendError(res, 403, 'You cannot accept this request')
  if (result.error === 'cancelled') return sendError(res, 400, 'This game has been cancelled')
  if (result.error === 'finished') return sendError(res, 400, 'This game has already finished')
  if (result.error === 'full') return sendError(res, 409, 'Every spot in this game is taken')
  if (result.error === 'not_pending') return sendError(res, 400, 'This request is no longer pending')

  await gameModel.refreshStatus(result.gameId)

  // A player already on the team sheet gets no second "joined the game" notice.
  if (!result.alreadyPlaying) {
    await messageModel.createSystemMessage(
      result.gameId,
      result.playerId,
      `${result.playerName} joined the game`,
    )
  }

  logger.info(`Request ${req.validId} accepted by host ${req.user.id}`)
  const game = await gameModel.getById(result.gameId)
  return res.json({ gameId: result.gameId, status: game.status, request: result.request })
})

/** POST /api/requests/:id/decline — the host turns the request down. */
const declineRequest = asyncHandler(async (req, res) => {
  const result = await requestModel.decline(req.validId, req.user.id)
  if (result.error === 'not_found') return sendError(res, 404, 'Request not found')
  if (result.error === 'forbidden') return sendError(res, 403, 'You cannot decline this request')
  if (result.error === 'not_pending') return sendError(res, 400, 'This request is no longer pending')
  return res.status(204).send()
})

/** DELETE /api/requests/:id — the player withdraws their own request (or an admin removes it). */
const cancelRequest = asyncHandler(async (req, res) => {
  const row = await requestModel.getById(req.validId)
  if (!row) return sendError(res, 404, 'Request not found')

  const isPlayer = Number(row.player_id) === Number(req.user.id)
  if (!isPlayer && req.user.role !== 'admin') {
    return sendError(res, 403, 'You cannot cancel this request')
  }

  await requestModel.remove(req.validId)
  return res.status(204).send()
})

module.exports = {
  getRequests,
  getRequest,
  updateRequest,
  acceptRequest,
  declineRequest,
  cancelRequest,
}
