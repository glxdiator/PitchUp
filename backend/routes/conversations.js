// Chat room resource (read-only over HTTP — new messages arrive over Socket.IO and are
// persisted through POST /api/games/:id/messages).
const express = require('express')
const chatRoomController = require('../controllers/chatRoomController')
const messageController = require('../controllers/messageController')
const { authenticateJWT } = require('../services/authentication')

const router = express.Router()

router.use(authenticateJWT)

router.get('/', chatRoomController.getConversations)                // Rooms I belong to
router.get('/:roomId', chatRoomController.getRoom)                  // One room
router.get('/:roomId/messages', messageController.getRoomMessages)  // That room's history

module.exports = router
