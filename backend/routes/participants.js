// Participant resource (read-only). A membership row is created by hosting a game or by
// a host accepting a request, and removed through the game route, so this router exposes
// only the reads the UI needs.
const express = require('express')
const participantController = require('../controllers/participantController')
const { authenticateJWT, validateIdParam } = require('../services/authentication')

const router = express.Router()

router.use(authenticateJWT)

router.get('/', participantController.getMine)                                  // My memberships
router.get('/game/:id', validateIdParam, participantController.getForGame)      // A game's team sheet
router.get('/:id', validateIdParam, participantController.getOne)               // One membership row

module.exports = router
