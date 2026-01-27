const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/payment.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

router.post('/pay', authenticateToken, PaymentController.processPayment);

module.exports = router;
