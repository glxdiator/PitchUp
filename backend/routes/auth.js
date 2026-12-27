// Authentication routes. Register and login are public; everything else needs a token,
// supplied as `Authorization: Bearer <jwt>`.
const express = require('express')
const authController = require('../controllers/authController')
const { authenticateJWT } = require('../services/authentication')

const router = express.Router()

router.post('/register', authController.register)          // Create an account
router.post('/login', authController.login)                // Exchange credentials for a JWT
router.post('/logout', authController.logout)              // Sign out (client discards its token)
router.get('/me', authenticateJWT, authController.me)      // Who am I?
router.delete('/me', authenticateJWT, authController.deleteMe) // Soft-delete own account

module.exports = router
