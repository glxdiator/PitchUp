const { sendError, sendValidationFailed } = require('./fail')
const { logger } = require('../services/logger')

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const COORDS_RE = /^-?\d{1,3}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/
const HTTP_URL_RE = /^https?:\/\/\S+$/i

const MAP_LINK_MAX = 512

const MIN_DURATION_MINUTES = 5
const MAX_DURATION_MINUTES = 24 * 60

const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced', 'any']
const GAME_STATUSES = ['open', 'full', 'cancelled', 'finished']
const REQUEST_STATUSES = ['pending', 'accepted', 'declined']

const isMissing = (value) => value === undefined || value === null || value === ''

// isMissing() alone lets an object or array through: `{}` is neither undefined, null nor
// ''. Those reach Sequelize as a column value and surface as a 500, so anything that ends
// up in a text column is checked for being a genuine non-empty string first.
const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== ''

// Rejects a field that was supplied but is not usable text. An absent field is somebody
// else's problem (a required-check), so undefined passes here.
const isBadText = (value) => value !== undefined && !isNonEmptyString(value)

function parsePositiveInt(value) {
  const num = Number(value)
  return Number.isInteger(num) && num > 0 ? num : null
}

const isValidEmail = (email) => typeof email === 'string' && EMAIL_RE.test(email.trim())

const isValidPassword = (password) => typeof password === 'string' && password.length >= 6

const isValidRole = (role) => role === 'admin' || role === 'user'

// A regex only proves the shape. '2026-99-99' and '25:99' both match their pattern and
// then blow up inside MySQL as a 500, so the parts are range-checked here and the date is
// round-tripped through Date to reject things like 2026-02-30 that survive a range check.
function isValidDate(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!DATE_RE.test(trimmed)) return false

  const [year, month, day] = trimmed.split('-').map(Number)
  if (month < 1 || month > 12 || day < 1 || day > 31) return false

  const parsed = new Date(Date.UTC(year, month - 1, day))
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  )
}

function isValidTime(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!TIME_RE.test(trimmed)) return false

  const [hours, minutes, seconds = 0] = trimmed.split(':').map(Number)
  return hours <= 23 && minutes <= 59 && Number(seconds) <= 59
}

const isValidSkillLevel = (level) => SKILL_LEVELS.includes(level)

// Games run anywhere from a short kickabout to an all-day event (a marathon, a
// tournament), so the only bounds are "not instant" and "not longer than a day".
function parseDurationMinutes(value) {
  const minutes = Number(value)
  if (!Number.isInteger(minutes)) return null
  if (minutes < MIN_DURATION_MINUTES || minutes > MAX_DURATION_MINUTES) return null
  return minutes
}

const isValidGameStatus = (status) => GAME_STATUSES.includes(status)

const isValidRequestStatus = (status) => REQUEST_STATUSES.includes(status)

// The exact location accepts either "lat,lng" or an http(s) map URL (Google Maps,
// OSM, what3words...). Anything else is rejected so the client never links a
// javascript: or data: URL built from user input.
function parseCoordinates(value) {
  if (typeof value !== 'string' || !COORDS_RE.test(value.trim())) return null
  const [lat, lng] = value.trim().split(',').map((part) => Number(part))
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { lat, lng }
}

// An image reference may be a remote http(s) URL, a path into our own /uploads folder,
// or a base64 data URL (how cover images were stored before file upload existed). Anything
// else — javascript:, file:, arbitrary text — is refused, because the value is rendered
// straight into an <img src> by the client.
const DATA_IMAGE_RE = /^data:image\/(png|jpe?g|gif|webp|avif);base64,[A-Za-z0-9+/=\s]+$/i

function isValidImageReference(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed === '') return true
  if (trimmed.startsWith('/uploads/')) return !trimmed.includes('..')
  if (HTTP_URL_RE.test(trimmed)) return true
  return DATA_IMAGE_RE.test(trimmed)
}

function isValidMapLink(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (trimmed === '') return true
  if (trimmed.length > MAP_LINK_MAX) return false
  return Boolean(parseCoordinates(trimmed)) || HTTP_URL_RE.test(trimmed)
}

// Wraps a controller so a rejected promise can never become an unhandled rejection.
// Sequelize's own validation/constraint failures are the user's fault, not a bug, so they
// are translated into a 400 instead of being reported as a server error.
const asyncHandler = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next)
  } catch (err) {
    const name = err?.name || ''

    if (name === 'SequelizeValidationError' || name === 'SequelizeUniqueConstraintError') {
      const details = (err.errors || []).map((item) => item.message)
      return sendValidationFailed(res, details.length > 0 ? details : ['Invalid data supplied'])
    }
    if (name === 'SequelizeForeignKeyConstraintError') {
      return sendError(res, 400, 'Referenced record does not exist')
    }
    if (name === 'SequelizeDatabaseError') {
      logger.warn(`Rejected bad input on ${req.method} ${req.originalUrl}: ${err.message}`)
      return sendError(res, 400, 'Invalid data supplied')
    }

    // Anything left is a genuine bug: hand it to the global error handler, which logs it
    // with a stack and answers 500.
    return next(err)
  }
}

async function findOr404(loader, res, notFoundMessage) {
  const record = await loader()
  if (!record) {
    sendError(res, 404, notFoundMessage)
    return null
  }
  return record
}

function assertOwnerOrAdmin(req, res, ownerId) {
  if (req.user.role === 'admin') return false
  if (Number(req.user.id) === Number(ownerId)) return false
  sendError(res, 403, 'You can only modify records you own.')
  return true
}

module.exports = {
  SKILL_LEVELS,
  GAME_STATUSES,
  REQUEST_STATUSES,
  isMissing,
  isNonEmptyString,
  isBadText,
  parsePositiveInt,
  isValidEmail,
  isValidPassword,
  isValidRole,
  isValidDate,
  isValidTime,
  isValidSkillLevel,
  isValidGameStatus,
  isValidRequestStatus,
  MIN_DURATION_MINUTES,
  MAX_DURATION_MINUTES,
  parseDurationMinutes,
  parseCoordinates,
  isValidMapLink,
  isValidImageReference,
  asyncHandler,
  findOr404,
  assertOwnerOrAdmin,
}
