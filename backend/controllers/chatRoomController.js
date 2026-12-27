// Chat rooms. One room per game, so access is decided by the game's team sheet: a
// participant (or an administrator) may read it, nobody else may.
const chatRoomModel = require('../models/chatRoomModel')
const messageModel = require('../models/messageModel')
const { asyncHandler, parsePositiveInt } = require('../utils/validate')
const { sendError } = require('../utils/fail')

/** GET /api/conversations — the caller's rooms, most recently active first. */
const getConversations = asyncHandler(async (req, res) => {
  return res.json(await messageModel.getConversationsForUser(req.user.id))
})

/** GET /api/conversations/:roomId — one room, without its message history. */
const getRoom = asyncHandler(async (req, res) => {
  const roomId = parsePositiveInt(req.params.roomId)
  if (roomId === null) return sendError(res, 400, 'Invalid room ID. Must be a positive integer.')

  const { room, allowed } = await messageModel.canAccessRoom(req.user.id, req.user.role, roomId)
  if (!room) return sendError(res, 404, 'Chat room not found')
  if (!allowed) return sendError(res, 403, 'You are not a member of this chat')

  const lastMessage = await messageModel.getLastMessage(roomId)
  return res.json(chatRoomModel.toChatRoomResponse(room, lastMessage))
})

module.exports = { getConversations, getRoom }
