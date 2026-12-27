const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const multer = require('multer')
const { logger } = require('./logger')

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(__dirname, '..', 'uploads')
const MAX_UPLOAD_BYTES = parseInt(process.env.MAX_UPLOAD_BYTES, 10) || 5 * 1024 * 1024

// Multer writes straight to disk and will not create the target directory itself.
fs.mkdirSync(UPLOAD_DIR, { recursive: true })

const ALLOWED_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
}

// The public path the frontend loads images from; app.js serves UPLOAD_DIR here.
const PUBLIC_PREFIX = '/uploads'

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),

  // The stored name is a random UUID plus an extension derived from the *mime type*,
  // never from the name the client sent. A caller cannot influence the path, so
  // "../../etc/passwd" or "avatar.png.js" cannot escape the uploads directory or pick
  // its own extension, and two users uploading "photo.jpg" cannot collide.
  filename: (req, file, cb) => {
    const extension = ALLOWED_MIME[file.mimetype] || '.bin'
    cb(null, `${crypto.randomUUID()}${extension}`)
  },
})

function fileFilter(req, file, cb) {
  if (!ALLOWED_MIME[file.mimetype]) {
    const error = new Error('Only JPEG, PNG, WebP, GIF or AVIF images are allowed')
    error.code = 'UNSUPPORTED_FILE_TYPE'
    return cb(error)
  }
  cb(null, true)
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
})

/** Turn a stored filename into the URL the browser requests. */
function publicUrl(filename) {
  return `${PUBLIC_PREFIX}/${filename}`
}

/**
 * Map a previously stored URL back to a path inside the uploads directory.
 * Returns null for anything that is not ours — remote https:// avatars and legacy base64
 * data URLs both live outside the uploads folder and must never be touched. The resolved
 * path is checked to still sit inside uploadDir, so a crafted value cannot walk out of it.
 */
function localPathFor(storedUrl) {
  if (typeof storedUrl !== 'string' || storedUrl === '') return null

  const withoutOrigin = storedUrl.replace(/^https?:\/\/[^/]+/i, '')
  if (!withoutOrigin.startsWith(`${PUBLIC_PREFIX}/`)) return null

  const filename = path.basename(withoutOrigin)
  const resolved = path.resolve(UPLOAD_DIR, filename)
  if (path.dirname(resolved) !== path.resolve(UPLOAD_DIR)) return null

  return resolved
}

/**
 * Delete the file a record used to point at, so replacing an image does not leave the
 * previous one orphaned on disk. Never throws: a stale or already-removed file must not
 * fail the request that succeeded in storing the new one.
 */
async function removeStoredFile(storedUrl) {
  const target = localPathFor(storedUrl)
  if (!target) return false

  try {
    await fs.promises.unlink(target)
    logger.info(`Deleted replaced upload ${path.basename(target)}`)
    return true
  } catch (error) {
    if (error.code !== 'ENOENT') {
      logger.warn(`Could not delete old upload ${path.basename(target)}: ${error.message}`)
    }
    return false
  }
}

/**
 * Translate multer's own failures into the API's structured JSON instead of letting them
 * reach the generic 500 handler. Wraps a single-file middleware.
 */
function handleUpload(field) {
  const middleware = upload.single(field)

  return (req, res, next) => {
    middleware(req, res, (error) => {
      if (!error) return next()

      const { sendError } = require('../utils/fail')
      if (error.code === 'LIMIT_FILE_SIZE') {
        const mb = Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))
        return sendError(res, 413, `Image is too large. Maximum size is ${mb}MB.`)
      }
      if (error.code === 'UNSUPPORTED_FILE_TYPE') {
        return sendError(res, 415, error.message)
      }
      if (error.code === 'LIMIT_UNEXPECTED_FILE') {
        return sendError(res, 400, `Unexpected file field. Upload a single file named "${field}".`)
      }
      return sendError(res, 400, error.message || 'Upload failed')
    })
  }
}

module.exports = {
  upload,
  handleUpload,
  publicUrl,
  localPathFor,
  removeStoredFile,
  UPLOAD_DIR,
  PUBLIC_PREFIX,
}
