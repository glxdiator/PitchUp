// User resource — the full RESTful CRUD surface.
// Access rules are applied as middleware in front of each handler:
//   authenticateJWT  every route needs a valid token
//   validateIdParam  rejects a non-numeric :id before it reaches a query
//   canUpdateUser    a regular user may only touch their own record; an admin, anyone's
//   requireAdmin     administrators only
const express = require('express')
const userController = require('../controllers/userController')
const {
  authenticateJWT,
  requireAdmin,
  validateIdParam,
  canUpdateUser,
} = require('../services/authentication')

const router = express.Router()

router.use(authenticateJWT)

router.get('/', userController.getAllUsers)                 // List (admins see full profiles)
router.post('/', requireAdmin, userController.createUser)   // Create (admin only)

router.get('/:id', validateIdParam, userController.getUserById)                 // Read one
router.put('/:id', validateIdParam, canUpdateUser, userController.updateUser)   // Replace
router.patch('/:id', validateIdParam, canUpdateUser, userController.updateUser) // Update
router.delete('/:id', validateIdParam, canUpdateUser, userController.deleteUser) // Delete

module.exports = router
