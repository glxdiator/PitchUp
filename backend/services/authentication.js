const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { sendError } = require('../utils/fail')
const { parsePositiveInt } = require('../utils/validate')

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS, 10) || 10
const JWT_SECRET = process.env.JWT_SECRET
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '3h'

/** Hash a plaintext password for storage. The digest is what reaches the database. */
function hashPassword(plain) {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

/**
 * Compare a submitted password against a stored hash.
 * bcrypt throws on a non-string input, so a client sending `"password": {}` would other-
 * wise turn a bad login into a 500. A non-string simply cannot be the right password.
 */
function checkPassword(plain, hash) {
  if (typeof plain !== 'string' || typeof hash !== 'string' || hash === '') {
    return Promise.resolve(false)
  }
  return bcrypt.compare(plain, hash)
}

/** Build the signed JWT the client sends back in the Authorization header. */
function signToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role || 'user',
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

/** Verify a token and return its payload; throws if the token is invalid or expired. */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET)
}

/** Pull the token out of the `Authorization: Bearer <token>` header, or null if absent. */
function extractToken(req) {
  const header = req.headers['authorization']
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim()
    if (token) return token
  }
  return null
}

/** Gate for protected routes: rejects anything without a valid, unexpired token. */
function authenticateJWT(req, res, next) {
  const token = extractToken(req)
  if (!token) {
    return sendError(res, 401, 'Authentication token not provided')
  }

  try {
    req.user = verifyToken(token)
    return next()
  } catch {
    return sendError(res, 403, 'Invalid or expired token')
  }
}

/**
 * Attach the user when a token is present but never reject. Used by routes that are
 * public yet render differently for a signed-in visitor.
 */
function optionalAuth(req, res, next) {
  const token = extractToken(req)
  if (token) {
    try {
      req.user = verifyToken(token)
    } catch {
      req.user = null
    }
  }
  return next()
}

/** Restrict a route to administrators. */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return sendError(res, 403, 'Forbidden. Admin access required.')
  }
  next()
}

/** Reject a non-numeric :id before it ever reaches a query, and cache the parsed value. */
function validateIdParam(req, res, next) {
  const id = parsePositiveInt(req.params.id)
  if (id === null) {
    return sendError(res, 400, 'Invalid ID. Must be a positive integer.')
  }
  req.validId = id
  next()
}

/** A regular user may only act on their own record; an admin may act on anyone's. */
function canUpdateUser(req, res, next) {
  const isAdmin = req.user.role === 'admin'
  const isSelf = Number(req.user.id) === Number(req.validId ?? req.params.id)
  if (!isAdmin && !isSelf) {
    return sendError(res, 403, 'Forbidden. You can only update your own profile.')
  }
  next()
}

module.exports = {
  hashPassword,
  checkPassword,
  signToken,
  verifyToken,
  extractToken,
  authenticateJWT,
  optionalAuth,
  requireAdmin,
  validateIdParam,
  canUpdateUser,
}
