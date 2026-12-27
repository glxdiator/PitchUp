function sendError(res, status, message, details = null) {
  const body = { message, error: { message } }
  if (Array.isArray(details) && details.length > 0) {
    body.details = details
  }
  return res.status(status).json(body)
}

function sendValidationFailed(res, details) {
  const list = Array.isArray(details) ? details : []
  const message = list.length > 0 ? list.join('. ') : 'Validation failed'
  return sendError(res, 400, message, list)
}

function rejectMissingFields(res, fields, message) {
  const isMissing = (value) => value === undefined || value === null || value === ''
  if (Object.values(fields).some(isMissing)) {
    sendError(res, 400, message)
    return true
  }
  return false
}

module.exports = { sendError, sendValidationFailed, rejectMissingFields }
