const express = require('express');
const router = express.Router();
const BookingController = require('../controllers/booking.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

router.post('/', authenticateToken, BookingController.createBooking);
router.get('/my', authenticateToken, BookingController.getMyBookings);
router.get('/:id', authenticateToken, BookingController.getBookingById);

module.exports = router;
