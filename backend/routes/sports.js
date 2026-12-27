// Sport lookup table. The list is public so the landing page can render sport filters
// before anybody signs in; the detail route requires a token like the rest of the API.
const express = require('express')
const sportController = require('../controllers/sportController')
const { authenticateJWT, validateIdParam } = require('../services/authentication')

const router = express.Router()

router.get('/', sportController.getAll)                                    // List (public)
router.get('/:id', authenticateJWT, validateIdParam, sportController.getOne) // Read one

module.exports = router
