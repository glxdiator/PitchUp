// Top-level API routes: a health check and the public landing-page feed.
const express = require('express')
const gameController = require('../controllers/gameController')

const router = express.Router()

/** GET /api — health/info probe, used to confirm the API is reachable. */
router.get('/', (req, res) => {
  res.json({ name: 'PitchUp API', status: 'ok', docs: '/api/docs' })
})

/** GET /api/featured-games — upcoming open games shown to signed-out visitors. */
router.get('/featured-games', gameController.getFeatured)

module.exports = router
