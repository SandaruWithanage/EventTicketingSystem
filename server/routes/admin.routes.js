const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.get('/stats', authenticateToken, authorizeRole(['ADMIN']), AdminController.getSystemStats);

module.exports = router;
