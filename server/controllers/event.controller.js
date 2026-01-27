const fs = require('fs');
const path = require('path');

const EventModel = require('../models/event.model');
const VenueModel = require('../models/venue.model');

const EventController = {

    // ... (skipping unchanged parts)

    createVenue: async (req, res) => {
        try {
            const { venue_name, location, capacity } = req.body;

            // Defensive Coding: Validate Input
            if (!venue_name || !location || !capacity) {
                return res.status(400).json({ message: 'Missing required fields: venue_name, location, capacity' });
            }

            const venueId = await VenueModel.create(req.body);
            res.status(201).json({ message: 'Venue created', venueId });
        } catch (error) {
            console.error('Create Venue Error:', error);
            try {
                fs.appendFileSync(path.join(__dirname, '../error.log'), `${new Date().toISOString()} - Venue Error: ${error.message}\n${error.stack}\n---\n`);
            } catch (logErr) { console.error('Logging failed', logErr); }
            res.status(500).json({ message: 'Error creating venue', error: error.message });
        }
    },
    // For Public / All Users
    getAllEvents: async (req, res) => {
        try {
            const { category, search, date } = req.query;
            const events = await EventModel.findAll({ category, search, date });
            res.json(events);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching events' });
        }
    },

    // For Organizers
    getMyEvents: async (req, res) => {
        try {
            const organizerId = req.user.id;
            const events = await EventModel.findByOrganizerId(organizerId);
            res.json(events);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching your events' });
        }
    },

    createEvent: async (req, res) => {
        try {
            const { title, category, eventDate, venueId, status } = req.body;
            const organizerId = req.user.id;

            if (!title || !eventDate || !venueId) {
                return res.status(400).json({ message: 'Title, Date, and Venue are required' });
            }

            // Check if venue exists? (Optional but good)

            const eventId = await EventModel.create({
                organizerId,
                venueId,
                title,
                category: category || 'General',
                eventDate,
                status: status || 'DRAFT'
            });

            res.status(201).json({ message: 'Event created successfully', eventId });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error creating event' });
        }
    },

    updateEvent: async (req, res) => {
        try {
            const { id } = req.params;
            const updates = req.body;
            const organizerId = req.user.id;

            // Verify ownership
            const event = await EventModel.findById(id);
            if (!event) return res.status(404).json({ message: 'Event not found' });
            if (event.organizer_id !== organizerId && req.user.role !== 'ADMIN') {
                return res.status(403).json({ message: 'Unauthorized to edit this event' });
            }

            await EventModel.update(id, updates);
            res.json({ message: 'Event updated successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error updating event' });
        }
    },

    deleteEvent: async (req, res) => {
        try {
            const { id } = req.params;
            const organizerId = req.user.id;

            // Verify ownership
            const event = await EventModel.findById(id);
            if (!event) return res.status(404).json({ message: 'Event not found' });
            if (event.organizer_id !== organizerId && req.user.role !== 'ADMIN') {
                return res.status(403).json({ message: 'Unauthorized to delete this event' });
            }

            await EventModel.delete(id);
            res.json({ message: 'Event deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error deleting event' });
        }
    },

    getMyStats: async (req, res) => {
        try {
            const stats = await EventModel.getAnalytics(req.user.id);
            res.json(stats);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching stats' });
        }
    },

    // Venues
    getVenues: async (req, res) => {
        try {
            const venues = await VenueModel.getAll();
            res.json(venues);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching venues' });
        }
    },

    createVenue: async (req, res) => {
        try {
            const { venue_name, location, capacity } = req.body;

            // Defensive Coding: Validate Input
            if (!venue_name || !location || !capacity) {
                return res.status(400).json({ message: 'Missing required fields: venue_name, location, capacity' });
            }

            const venueId = await VenueModel.create(req.body);
            res.status(201).json({ message: 'Venue created', venueId });
        } catch (error) {
            console.error('Create Venue Error:', error);
            res.status(500).json({ message: 'Error creating venue', error: error.message });
        }
    },

    // Ticket Types
    createTicketType: async (req, res) => {
        try {
            const { eventId, typeName, price, quantityAvailable } = req.body;
            // Validate event ownership if needed
            const ticketTypeId = await require('../models/ticketType.model').create({
                eventId, typeName, price, quantityAvailable
            });
            res.status(201).json({ message: 'Ticket Type Created', ticketTypeId });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error creating ticket type' });
        }
    },

    getTicketTypes: async (req, res) => {
        try {
            const { eventId } = req.params;
            const types = await require('../models/ticketType.model').findByEventId(eventId);
            res.json(types);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching ticket types' });
        }
    },

    getEventDetails: async (req, res) => {
        try {
            const { id } = req.params;
            const event = await EventModel.findById(id);
            if (!event) return res.status(404).json({ message: 'Event not found' });

            // Fetch venue details
            // (In a real app, do a JOIN in the model, but for now separate calls or previous model update is fine)
            // Actually findAll does join, findById didn't. Let's assume frontend needs simple details first.

            res.json(event);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching event' });
        }
    }
};

module.exports = EventController;
