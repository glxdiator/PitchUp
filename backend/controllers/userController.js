// User CRUD. Ownership and role rules are enforced by the middleware in
// services/authentication.js (requireAdmin, canUpdateUser) before a handler runs; what
// is left here is validation, field-level role checks and shaping the response.
const userModel = require('../models/userModel')
const authService = require('../services/authentication')
const { logger } = require('../services/logger')
const { removeStoredFile } = require('../services/uploads')
const {
  asyncHandler,
  findOr404,
  isMissing,
  isBadText,
  isValidEmail,
  isValidPassword,
  isValidRole,
  isValidSkillLevel,
} = require('../utils/validate')
const { sendError } = require('../utils/fail')

/**
 * GET /api/users
 * Administrators get full profiles (email, soft-delete flag); everybody else gets the
 * public projection only, so a regular user cannot harvest email addresses.
 */
const getAllUsers = asyncHandler(async (req, res) => {
  if (req.user.role === 'admin') {
    return res.json(await userModel.getAllPrivate())
  }
  return res.json(await userModel.getAllPublic())
})

/**
 * GET /api/users/:id
 * Same split as the list: the full record for an admin or for the owner, public fields
 * for anyone else looking at somebody else's profile.
 */
const getUserById = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin'
  const isSelf = Number(req.user.id) === Number(req.validId)

  const loader = () =>
    isAdmin || isSelf ? userModel.getPrivateById(req.validId) : userModel.getPublicById(req.validId)

  const user = await findOr404(loader, res, 'User not found')
  if (!user) return
  return res.json(user)
})

/**
 * POST /api/users
 * Administrator-only creation. Unlike registration this may set the role directly.
 */
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, program, skillLevel } = req.body || {}

  if (isMissing(name) || isMissing(email) || isMissing(password)) {
    return sendError(res, 400, 'Name, email and password are required')
  }
  if (isBadText(name)) return sendError(res, 400, 'Name must be text')
  if (!isValidEmail(email)) return sendError(res, 400, 'Email must be a valid email address')
  if (!isValidPassword(password)) return sendError(res, 400, 'Password must be at least 6 characters')
  if (!isMissing(role) && !isValidRole(role)) return sendError(res, 400, 'Role must be "admin" or "user"')
  if (!isMissing(skillLevel) && (!isValidSkillLevel(skillLevel) || skillLevel === 'any')) {
    return sendError(res, 400, 'Skill level must be beginner, intermediate or advanced')
  }

  if (await userModel.emailExists(String(email).trim())) {
    return sendError(res, 409, 'An account with this email already exists')
  }

  const passwordHash = await authService.hashPassword(password)
  const user = await userModel.create({
    name: String(name).trim(),
    email: String(email).trim(),
    passwordHash,
    role: role || 'user',
    program,
    skillLevel,
  })

  logger.info(`Admin ${req.user.id} created user ${user.email} (id ${user.id})`)
  return res.status(201).json(user)
})

/**
 * PUT / PATCH /api/users/:id
 * Updates a profile. Both verbs share this handler because the model only writes the
 * fields actually present in the body. Two fields are privileged and rejected for a
 * non-admin even though the caller is allowed to edit the record itself: `role` (which
 * would be privilege escalation) and `deleted`.
 */
const updateUser = asyncHandler(async (req, res) => {
  const existing = await findOr404(() => userModel.getPrivateById(req.validId), res, 'User not found')
  if (!existing) return

  const body = req.body || {}
  const updates = {}

  if (body.name !== undefined && !isMissing(body.name)) {
    if (isBadText(body.name)) return sendError(res, 400, 'Name must be text')
    updates.name = String(body.name).trim()
  }

  if (body.email !== undefined && !isMissing(body.email)) {
    if (!isValidEmail(body.email)) {
      return sendError(res, 400, 'Email must be a valid email address')
    }
    const trimmedEmail = String(body.email).trim()
    // Only a collision with somebody else is a conflict; keeping your own address is fine.
    if (trimmedEmail !== existing.email && (await userModel.emailExists(trimmedEmail))) {
      return sendError(res, 409, 'Email is already in use')
    }
    updates.email = trimmedEmail
  }

  if (body.password !== undefined && !isMissing(body.password)) {
    if (!isValidPassword(body.password)) {
      return sendError(res, 400, 'Password must be at least 6 characters')
    }
    updates.passwordHash = await authService.hashPassword(body.password)
  }

  if (body.skillLevel !== undefined && !isMissing(body.skillLevel)) {
    if (!isValidSkillLevel(body.skillLevel) || body.skillLevel === 'any') {
      return sendError(res, 400, 'Skill level must be beginner, intermediate or advanced')
    }
    updates.skillLevel = body.skillLevel
  }

  if (body.program !== undefined) {
    if (isBadText(body.program) && body.program !== '') return sendError(res, 400, 'Course must be text')
    updates.program = body.program
  }
  if (body.bio !== undefined) {
    if (isBadText(body.bio) && body.bio !== '') return sendError(res, 400, 'Bio must be text')
    updates.bio = body.bio
  }

  if (body.role !== undefined) {
    if (req.user.role !== 'admin') {
      return sendError(res, 403, 'You cannot change your role')
    }
    if (!isValidRole(body.role)) {
      return sendError(res, 400, 'Role must be "admin" or "user"')
    }
    updates.role = body.role
  }

  if (body.deleted !== undefined) {
    if (req.user.role !== 'admin') {
      return sendError(res, 403, 'You cannot change the deleted flag')
    }
    updates.deleted = Boolean(body.deleted)
  }

  const updated = await userModel.update(req.validId, updates)
  return res.json(updated)
})

/**
 * DELETE /api/users/:id
 * Deleting your own account is a soft delete so history (games, messages) stays intact.
 * An administrator removing somebody else performs a hard delete, cascading through the
 * dependent rows in a transaction. Admin accounts cannot be deleted by anyone but
 * themselves, so the last administrator cannot be locked out of the board.
 */
const deleteUser = asyncHandler(async (req, res) => {
  const existing = await findOr404(() => userModel.getPrivateById(req.validId), res, 'User not found')
  if (!existing) return

  const isSelf = Number(req.user.id) === Number(existing.id)

  if (isSelf) {
    const updated = await userModel.softDelete(req.validId)
    logger.info(`Account soft-deleted by owner: id ${req.validId}`)
    return res.json({ success: true, user: updated })
  }

  if (existing.role === 'admin') {
    return sendError(res, 403, 'Admin accounts cannot be deleted')
  }

  await userModel.remove(req.validId)
  // The picture belonged to a row that no longer exists, so its file goes too.
  await removeStoredFile(existing.avatarUrl)
  logger.info(`Admin ${req.user.id} hard-deleted user ${req.validId}`)

  return res.json({ success: true })
})

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser }
