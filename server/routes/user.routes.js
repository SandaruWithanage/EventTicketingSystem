const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.get('/me', authenticateToken, UserController.getProfile);
router.put('/me', authenticateToken, UserController.updateProfile);

module.exports = router;
