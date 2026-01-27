const express = require('express');
const router = express.Router();
const EventController = require('../controllers/event.controller');
const { authenticateToken, authorizeRole } = require('../middleware/auth.middleware');

// Public
// Specific Routes (Must be before /:id)
router.get('/events/my', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.getMyEvents);
router.get('/events/stats', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.getMyStats);

// Public Routes
router.get('/events', EventController.getAllEvents);
router.get('/events/:id', EventController.getEventDetails); // Dynamic route last
router.get('/events/:eventId/tickets', EventController.getTicketTypes);
router.get('/venues', EventController.getVenues);

// Protected Routes
router.post('/events', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.createEvent);
router.put('/events/:id', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.updateEvent);
router.delete('/events/:id', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.deleteEvent);

router.post('/events/:eventId/tickets', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.createTicketType);
router.post('/venues', authenticateToken, authorizeRole(['ORGANIZER', 'ADMIN']), EventController.createVenue);

module.exports = router;
