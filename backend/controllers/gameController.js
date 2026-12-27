// Games are the core CRUD resource, and the hub every other entity hangs off: the team
// sheet, join requests and the chat room are all created and torn down with the game.
// Write access is host-or-admin, enforced by assertOwnerOrAdmin on each mutating route.
const gameModel = require('../models/gameModel')
const sportModel = require('../models/sportModel')
const requestModel = require('../models/requestModel')
const messageModel = require('../models/messageModel')
const { logger } = require('../services/logger')
const { publicUrl, removeStoredFile } = require('../services/uploads')
const {
  asyncHandler,
  assertOwnerOrAdmin,
  findOr404,
  isMissing,
  isBadText,
  isValidImageReference,
  isValidDate,
  isValidTime,
  isValidSkillLevel,
  isValidGameStatus,
  isValidMapLink,
  parseDurationMinutes,
  parsePositiveInt,
  MIN_DURATION_MINUTES,
  MAX_DURATION_MINUTES,
} = require('../utils/validate')
const { sendError, sendValidationFailed } = require('../utils/fail')

/** GET /api/games — browse the board. Filters come straight from the query string. */
const getAll = asyncHandler(async (req, res) => {
  return res.json(await gameModel.getAll(req.query))
})

/** GET /api/featured-games — a short list of upcoming open games for the landing page. */
const getFeatured = asyncHandler(async (req, res) => {
  const limit = parsePositiveInt(req.query.limit) || 4
  return res.json(await gameModel.getFeatured(limit))
})

/** GET /api/games/mine — games hosted by the caller. */
const getMine = asyncHandler(async (req, res) => {
  return res.json(await gameModel.getByHost(req.user.id))
})

/** GET /api/games/:id — one game with its sport, host and spot counts. */
const getOne = asyncHandler(async (req, res) => {
  const game = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!game) return
  return res.json(game)
})

/**
 * POST /api/games — host a new game.
 * Creating a game also puts the host on the team sheet and opens its chat room, which
 * gameModel.create() does as one unit.
 */
const create = asyncHandler(async (req, res) => {
  const body = req.body || {}
  const details = []

  if (isMissing(body.title)) details.push('Title is required')
  else if (isBadText(body.title)) details.push('Title must be text')
  if (isMissing(body.sportId)) details.push('Sport is required')
  if (isMissing(body.date)) details.push('Date is required')
  else if (!isValidDate(body.date)) details.push('Date must be in YYYY-MM-DD format')
  if (isMissing(body.startTime)) details.push('Start time is required')
  else if (!isValidTime(body.startTime)) details.push('Start time must be in HH:mm format')
  if (isMissing(body.venue)) details.push('Venue is required')
  else if (isBadText(body.venue)) details.push('Venue must be text')
  if (body.description !== undefined && body.description !== '' && isBadText(body.description)) {
    details.push('Description must be text')
  }
  if (body.coverImage !== undefined && !isValidImageReference(body.coverImage)) {
    details.push('Cover image must be an http(s) URL, an /uploads path or an image data URL')
  }

  const totalSpots = parsePositiveInt(body.totalSpots)
  if (totalSpots === null || totalSpots < 2) details.push('Total spots must be at least 2')
  if (!isMissing(body.skillLevel) && !isValidSkillLevel(body.skillLevel)) {
    details.push('Skill level must be beginner, intermediate, advanced or any')
  }
  if (body.mapLink !== undefined && !isValidMapLink(body.mapLink)) {
    details.push(
      'Exact location must be coordinates (e.g. 48.2082, 16.3738) or a link starting with http(s)',
    )
  }
  if (!isMissing(body.durationMinutes) && parseDurationMinutes(body.durationMinutes) === null) {
    details.push(`Duration must be a whole number of minutes between ${MIN_DURATION_MINUTES} and ${MAX_DURATION_MINUTES}`)
  }

  if (details.length > 0) return sendValidationFailed(res, details)

  const sport = await sportModel.getById(body.sportId)
  if (!sport) return sendError(res, 400, 'Unknown sport')

  const game = await gameModel.create(req.user.id, { ...body, totalSpots })
  return res.status(201).json(game)
})

/**
 * PATCH / PUT /api/games/:id — host or admin only.
 * Only the fields present in the body are written, so both verbs share one handler.
 */
const update = asyncHandler(async (req, res) => {
  const existing = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!existing) return
  if (assertOwnerOrAdmin(req, res, existing.hostId)) return

  const body = req.body || {}
  const details = []

  if (body.title !== undefined && isBadText(body.title)) details.push('Title must be text')
  if (body.venue !== undefined && isBadText(body.venue)) details.push('Venue must be text')
  if (body.description !== undefined && body.description !== '' && isBadText(body.description)) {
    details.push('Description must be text')
  }
  if (body.coverImage !== undefined && !isValidImageReference(body.coverImage)) {
    details.push('Cover image must be an http(s) URL, an /uploads path or an image data URL')
  }
  if (body.date !== undefined && !isValidDate(body.date)) details.push('Date must be in YYYY-MM-DD format')
  if (body.startTime !== undefined && !isValidTime(body.startTime)) {
    details.push('Start time must be in HH:mm format')
  }
  if (body.skillLevel !== undefined && !isValidSkillLevel(body.skillLevel)) {
    details.push('Skill level must be beginner, intermediate, advanced or any')
  }
  if (body.status !== undefined && !isValidGameStatus(body.status)) {
    details.push('Status must be open, full, cancelled or finished')
  }
  if (body.mapLink !== undefined && !isValidMapLink(body.mapLink)) {
    details.push(
      'Exact location must be coordinates (e.g. 48.2082, 16.3738) or a link starting with http(s)',
    )
  }
  if (body.durationMinutes !== undefined && parseDurationMinutes(body.durationMinutes) === null) {
    details.push(`Duration must be a whole number of minutes between ${MIN_DURATION_MINUTES} and ${MAX_DURATION_MINUTES}`)
  }
  if (body.totalSpots !== undefined) {
    const totalSpots = parsePositiveInt(body.totalSpots)
    if (totalSpots === null || totalSpots < existing.spotsFilled) {
      details.push(`Total spots cannot be lower than the ${existing.spotsFilled} players already joined`)
    }
  }

  if (details.length > 0) return sendValidationFailed(res, details)

  const game = await gameModel.update(req.validId, body)
  return res.json(game)
})

/** DELETE /api/games/:id — host or admin. Cascades to requests, players, chat and messages. */
const remove = asyncHandler(async (req, res) => {
  const existing = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!existing) return
  if (assertOwnerOrAdmin(req, res, existing.hostId)) return

  await gameModel.remove(req.validId)
  await removeStoredFile(existing.coverImage)
  logger.info(`Game ${req.validId} deleted by user ${req.user.id}`)
  return res.status(204).send()
})

/** GET /api/games/:id/participants — the team sheet. */
const getParticipants = asyncHandler(async (req, res) => {
  const existing = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!existing) return
  return res.json(await gameModel.getParticipants(req.validId))
})

/**
 * DELETE /api/games/:id/participants/:participantId
 * A player leaving, or a host/admin removing somebody. The host cannot leave their own
 * game — that would orphan it — so they are told to cancel or delete it instead.
 */
const leaveGame = asyncHandler(async (req, res) => {
  const participant = await findOr404(
    () => gameModel.findParticipant(req.params.participantId),
    res,
    'Participant not found',
  )
  if (!participant) return

  const isSelf = Number(participant.playerId) === Number(req.user.id)
  const isHost = Number(participant.hostId) === Number(req.user.id)
  if (!isSelf && !isHost && req.user.role !== 'admin') {
    return sendError(res, 403, 'You cannot remove this player')
  }
  if (participant.isHost) {
    return sendError(res, 400, 'The host cannot leave their own game. Cancel or delete it instead.')
  }

  await gameModel.removeParticipant(participant.id)
  await gameModel.refreshStatus(participant.gameId)
  return res.status(204).send()
})

/**
 * POST /api/games/:id/requests — ask the host for a spot.
 * Every rejection reason is a distinct status: 400 for a nonsensical request, 409 when
 * the caller is already playing or already waiting on an answer.
 */
const createRequest = asyncHandler(async (req, res) => {
  const game = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!game) return

  if (Number(game.hostId) === Number(req.user.id)) {
    return sendError(res, 400, 'You cannot request a spot in your own game')
  }
  if (game.status !== 'open') {
    return sendError(res, 400, 'This game is not open for requests')
  }
  if (game.spotsLeft <= 0) {
    return sendError(res, 400, 'This game is already full')
  }
  if (await gameModel.isParticipant(game.id, req.user.id)) {
    return sendError(res, 409, 'You are already playing in this game')
  }
  if (await requestModel.findPending(game.id, req.user.id)) {
    return sendError(res, 409, 'You already have a pending request for this game')
  }

  const request = await requestModel.create({
    gameId: game.id,
    playerId: req.user.id,
    message: req.body?.message,
  })

  return res.status(201).json(request)
})

/** GET /api/games/:id/messages — chat history, gated on room membership. */
const getMessages = asyncHandler(async (req, res) => {
  const game = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!game) return

  const room = await messageModel.getRoomByGameId(game.id)
  if (!room) return sendError(res, 404, 'Chat room not found')

  const { allowed } = await messageModel.canAccessRoom(req.user.id, req.user.role, room.id)
  if (!allowed) return sendError(res, 403, 'You are not a member of this chat')

  const messages = await messageModel.getMessages(room.id)
  return res.json({ room: messageModel.toRoomResponse(room), messages })
})

/** POST /api/games/:id/messages — persist a chat message; the socket relays it live. */
const createMessage = asyncHandler(async (req, res) => {
  const game = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!game) return

  const body = (req.body?.body || '').trim()
  if (isMissing(body)) return sendError(res, 400, 'Message body is required')

  const room = await messageModel.getRoomByGameId(game.id)
  if (!room) return sendError(res, 404, 'Chat room not found')

  const { allowed } = await messageModel.canAccessRoom(req.user.id, req.user.role, room.id)
  if (!allowed) return sendError(res, 403, 'You are not a member of this chat')

  const message = await messageModel.create({
    roomId: room.id,
    senderId: req.user.id,
    body: body.slice(0, 2000),
  })

  return res.status(201).json(message)
})

/**
 * POST /api/games/:id/cover — host or admin.
 * Stores the file under a UUID name and removes the cover the game used to point at.
 */
const uploadCover = asyncHandler(async (req, res) => {
  const existing = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!existing) return
  if (assertOwnerOrAdmin(req, res, existing.hostId)) return

  if (!req.file) return sendError(res, 400, 'Attach an image file named "image"')

  const nextUrl = publicUrl(req.file.filename)
  const game = await gameModel.update(req.validId, { coverImage: nextUrl })

  if (existing.coverImage && existing.coverImage !== nextUrl) {
    await removeStoredFile(existing.coverImage)
  }

  logger.info(`Cover image updated for game ${req.validId} by user ${req.user.id}`)
  return res.json(game)
})

module.exports = {
  getAll,
  getFeatured,
  getMine,
  getOne,
  create,
  update,
  remove,
  uploadCover,
  getParticipants,
  leaveGame,
  createRequest,
  getMessages,
  createMessage,
}
