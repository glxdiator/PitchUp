// Read access to team sheets. Participants are created indirectly (posting a game, or a
// host accepting a join request) and removed through the game resource, so this
// controller deliberately exposes reads plus the membership lookups the UI needs.
const participantModel = require('../models/participantModel')
const gameModel = require('../models/gameModel')
const { asyncHandler, findOr404 } = require('../utils/validate')
const { sendError } = require('../utils/fail')

/** GET /api/participants — every team sheet the caller is on. */
const getMine = asyncHandler(async (req, res) => {
  return res.json(await participantModel.getByPlayer(req.user.id))
})

/** GET /api/participants/:id — a single membership row. */
const getOne = asyncHandler(async (req, res) => {
  const participant = await findOr404(
    () => participantModel.getById(req.validId),
    res,
    'Participant not found',
  )
  if (!participant) return
  return res.json(participant)
})

/**
 * GET /api/participants/game/:id — the team sheet for one game.
 * Mirrors GET /api/games/:id/participants; both exist because the UI reaches for the
 * roster from two directions, and the game route 404s properly for an unknown game.
 */
const getForGame = asyncHandler(async (req, res) => {
  const game = await findOr404(() => gameModel.getById(req.validId), res, 'Game not found')
  if (!game) return
  return res.json(await participantModel.getByGame(req.validId))
})

module.exports = { getMine, getOne, getForGame }
