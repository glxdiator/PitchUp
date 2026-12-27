// Chat messages. Reads are always gated on room membership, checked in the model so the
// REST layer and the Socket.IO layer share exactly one rule.
const messageModel = require('../models/messageModel')
const { asyncHandler, parsePositiveInt } = require('../utils/validate')
const { sendError } = require('../utils/fail')

/** GET /api/conversations — rooms the caller belongs to, with their latest message. */
const getConversations = asyncHandler(async (req, res) => {
  return res.json(await messageModel.getConversationsForUser(req.user.id))
})

/** GET /api/conversations/:roomId/messages — history for one room. */
const getRoomMessages = asyncHandler(async (req, res) => {
  const roomId = parsePositiveInt(req.params.roomId)
  if (roomId === null) return sendError(res, 400, 'Invalid room ID. Must be a positive integer.')

  const { room, allowed } = await messageModel.canAccessRoom(req.user.id, req.user.role, roomId)
  if (!room) return sendError(res, 404, 'Chat room not found')
  if (!allowed) return sendError(res, 403, 'You are not a member of this chat')

  const messages = await messageModel.getMessages(roomId)
  return res.json({ room: messageModel.toRoomResponse(room), messages })
})

module.exports = { getConversations, getRoomMessages }
