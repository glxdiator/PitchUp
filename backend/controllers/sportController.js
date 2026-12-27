// Sports are a read-only lookup table, seeded on boot and referenced by every game.
// There is no write endpoint on purpose: the list is fixed reference data, not content
// users create.
const sportModel = require('../models/sportModel')
const { asyncHandler, findOr404 } = require('../utils/validate')

/** GET /api/sports — the full lookup list. Public, because the landing page filters on it. */
const getAll = asyncHandler(async (req, res) => {
  return res.json(await sportModel.getAll())
})

/** GET /api/sports/:id — one sport. */
const getOne = asyncHandler(async (req, res) => {
  const sport = await findOr404(() => sportModel.getById(req.validId), res, 'Sport not found')
  if (!sport) return
  return res.json(sport)
})

module.exports = { getAll, getOne }
