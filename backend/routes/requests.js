// Join request resource — full CRUD.
// Creation lives on the game (POST /api/games/:id/requests) because a request has no
// meaning without one; read, update, delete and the two shortcut actions are here.
const express = require('express')
const requestController = require('../controllers/requestController')
const { authenticateJWT, validateIdParam } = require('../services/authentication')

const router = express.Router()

router.use(authenticateJWT)

router.get('/', requestController.getRequests)                            // Inbox
router.get('/:id', validateIdParam, requestController.getRequest)         // Read one
router.patch('/:id', validateIdParam, requestController.updateRequest)    // Update
router.put('/:id', validateIdParam, requestController.updateRequest)      // Replace
router.delete('/:id', validateIdParam, requestController.cancelRequest)   // Withdraw

// Convenience actions the UI calls directly. They do the same work as PATCHing `status`.
router.post('/:id/accept', validateIdParam, requestController.acceptRequest)
router.post('/:id/decline', validateIdParam, requestController.declineRequest)

module.exports = router
