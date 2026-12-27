// Registration, login, session lookup and self-service account deletion.
// Every handler answers with the same JSON error shape and never lets a rejected promise
// escape, because each is wrapped in asyncHandler.
const userModel = require('../models/userModel')
const authService = require('../services/authentication')
const { logger } = require('../services/logger')
const {
  asyncHandler,
  isMissing,
  isBadText,
  isValidEmail,
  isValidPassword,
  isValidSkillLevel,
} = require('../utils/validate')
const { sendError, sendValidationFailed } = require('../utils/fail')
const { joinedLabel } = require('../utils/time')

/**
 * POST /api/auth/register
 * Creates an account. The password is hashed with bcrypt before it ever reaches the
 * database, and the caller is signed straight in with a fresh JWT.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, program, skillLevel } = req.body || {}
  const details = []

  // Collected rather than short-circuited, so the form can show every problem at once.
  if (isMissing(name)) details.push('Name is required')
  else if (isBadText(name)) details.push('Name must be text')
  if (isMissing(email)) details.push('Email is required')
  else if (!isValidEmail(email)) details.push('Please provide a valid email address')
  if (isMissing(password)) details.push('Password is required')
  else if (!isValidPassword(password)) details.push('Password must be at least 6 characters')
  if (isBadText(program) && program !== '') details.push('Course must be text')
  if (!isMissing(skillLevel) && !isValidSkillLevel(skillLevel)) {
    details.push('Skill level must be beginner, intermediate or advanced')
  }

  if (details.length > 0) return sendValidationFailed(res, details)

  // A duplicate email is a conflict, not a validation error — 409 tells the client the
  // input was well-formed but collides with something that already exists.
  if (await userModel.emailExists(String(email).trim())) {
    return sendError(res, 409, 'An account with this email already exists')
  }

  const passwordHash = await authService.hashPassword(password)
  const user = await userModel.create({
    name: String(name).trim(),
    email: String(email).trim(),
    passwordHash,
    role: 'user',
    program,
    skillLevel,
    joined: joinedLabel(),
  })

  const token = authService.signToken(user)
  // Returned in the body; the client sends it back as `Authorization: Bearer <token>`.
  logger.info(`New account registered: ${user.email} (id ${user.id})`)

  return res.status(201).json({ token, user })
})

/**
 * POST /api/auth/login
 * Verifies the password against the stored bcrypt hash and issues a JWT.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}
  const details = []

  if (isMissing(email)) details.push('Email is required')
  if (isMissing(password)) details.push('Password is required')
  if (details.length > 0) return sendValidationFailed(res, details)

  const row = await userModel.findRawByEmail(String(email).trim())
  const passwordOk = row && (await authService.checkPassword(password, row.password))

  // A wrong password and an unknown address get the identical reply, so the endpoint
  // cannot be used to find out which email addresses have accounts.
  if (!passwordOk) {
    logger.warn(`Failed login attempt for ${String(email).trim()}`)
    return sendError(res, 401, 'Invalid email or password')
  }
  // A soft-deleted account is treated exactly like a wrong password.
  if (row.deleted) return sendError(res, 401, 'Invalid email or password')

  const user = userModel.toPrivateUser(row)
  const token = authService.signToken(user)
  logger.info(`Login: ${user.email} (id ${user.id}, role ${user.role})`)

  return res.json({ token, user })
})

/**
 * POST /api/auth/logout
 * A JWT is stateless, so there is nothing to clear on the server: the client logs out by
 * discarding its stored token. The endpoint exists so logout is an explicit API call.
 */
const logout = asyncHandler(async (req, res) => {
  return res.json({ success: true })
})

/**
 * GET /api/auth/me
 * The signed-in user's own full profile, resolved from the token on every call so a
 * change made elsewhere is reflected immediately.
 */
const me = asyncHandler(async (req, res) => {
  const user = await userModel.getPrivateById(req.user.id)
  if (!user || user.deleted) return sendError(res, 404, 'User not found')
  return res.json(user)
})

/**
 * DELETE /api/auth/me
 * Soft-deletes the caller's own account: the row stays for referential integrity but is
 * flagged `deleted`, hidden from listings and refused at login.
 */
const deleteMe = asyncHandler(async (req, res) => {
  const existing = await userModel.getPrivateById(req.user.id)
  if (!existing) return sendError(res, 404, 'User not found')

  await userModel.softDelete(req.user.id)
  logger.info(`Account soft-deleted by owner: id ${req.user.id}`)

  return res.json({ success: true })
})

module.exports = { register, login, logout, me, deleteMe }
