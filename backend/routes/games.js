// Game resource — the second full CRUD entity, plus the sub-resources that hang off a
// game: its team sheet, its join requests and its chat messages.
const express = require('express')
const gameController = require('../controllers/gameController')
const { handleUpload } = require('../services/uploads')
const { authenticateJWT, validateIdParam } = require('../services/authentication')

const router = express.Router()

// Every game route requires a signed-in user; ownership (host or admin) is then checked
// inside the controller, because it depends on the record being edited.
router.use(authenticateJWT)

router.get('/', gameController.getAll)      // Browse, with filters
router.get('/mine', gameController.getMine) // Games I host — must precede '/:id'
router.post('/', gameController.create)     // Host a game

router.get('/:id', validateIdParam, gameController.getOne)      // Read one
router.patch('/:id', validateIdParam, gameController.update)    // Update (host/admin)
router.put('/:id', validateIdParam, gameController.update)      // Replace (host/admin)
router.delete('/:id', validateIdParam, gameController.remove)   // Delete (host/admin)

// Cover image, stored under a UUID filename; the previous one is deleted from disk.
router.post('/:id/cover', validateIdParam, handleUpload('image'), gameController.uploadCover)

// Team sheet
router.get('/:id/participants', validateIdParam, gameController.getParticipants)
router.delete('/:id/participants/:participantId', validateIdParam, gameController.leaveGame)

// Join requests — creation belongs to the game a spot is being asked for
router.post('/:id/requests', validateIdParam, gameController.createRequest)

// Group chat
router.get('/:id/messages', validateIdParam, gameController.getMessages)
router.post('/:id/messages', validateIdParam, gameController.createMessage)

module.exports = router
