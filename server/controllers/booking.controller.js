const BookingModel = require('../models/booking.model');
const TicketTypeModel = require('../models/ticketType.model');
const db = require('../db');

const BookingController = {
    createBooking: async (req, res) => {
        try {
            const userId = req.user.id;
            const { eventId, items, promoCode } = req.body; // items: [{ ticketTypeId, quantity }]

            if (!eventId || !items || items.length === 0) {
                return res.status(400).json({ message: 'Invalid booking request' });
            }

            // Calculate Total and Validate Prices
            let totalAmount = 0;
            const processItems = [];

            for (const item of items) {
                // Fetch latest price/availability (security check)
                const ticketTypes = await TicketTypeModel.findByEventId(eventId);
                const ticketType = ticketTypes.find(t => t.ticket_type_id === item.ticketTypeId);

                if (!ticketType) {
                    return res.status(400).json({ message: `Invalid ticket type: ${item.ticketTypeId}` });
                }
                if (ticketType.quantity_available < item.quantity) {
                    return res.status(400).json({ message: `Insufficient availability for ${ticketType.type_name}` });
                }

                totalAmount += ticketType.price * item.quantity;
                processItems.push({
                    ticketTypeId: item.ticketTypeId,
                    quantity: item.quantity,
                    unitPrice: ticketType.price
                });
            }

            // Apply Promo Code Logic
            if (promoCode) {
                const promo = await new Promise((resolve) => {
                    db.get('SELECT * FROM promotions WHERE code = ? AND active = 1 AND expiry_date >= DATE("now")', [promoCode], (err, row) => resolve(row));
                });

                if (promo) {
                    if (promo.discount_type === 'PERCENT') {
                        totalAmount -= (totalAmount * (promo.discount_value / 100));
                    } else if (promo.discount_type === 'FIXED') {
                        totalAmount -= promo.discount_value;
                    }
                    if (totalAmount < 0) totalAmount = 0; // Prevent negative total
                }
            }

            const bookingId = await BookingModel.create({
                userId,
                eventId,
                totalAmount,
                items: processItems
            });

            res.status(201).json({ message: 'Booking created successfully', bookingId, totalAmount });

        } catch (error) {
            console.error('Booking Error:', error);
            res.status(500).json({ message: error.message || 'Error processing booking' });
        }
    },

    getMyBookings: async (req, res) => {
        try {
            const userId = req.user.id;
            const bookings = await BookingModel.findByUserId(userId);
            res.json(bookings);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching bookings' });
        }
    },

    getBookingById: async (req, res) => {
        try {
            const { id } = req.params;
            const booking = await BookingModel.findById(id);
            if (!booking) return res.status(404).json({ message: 'Booking not found' });

            // Security: Only owner
            if (booking.user_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

            // Fetch Items
            const itemsSql = `
                SELECT bi.*, t.type_name, t.price
                FROM booking_items bi
                JOIN ticket_types t ON bi.ticket_type_id = t.ticket_type_id
                WHERE bi.booking_id = ?
            `;
            const items = await new Promise((resolve, reject) => {
                db.all(itemsSql, [id], (err, rows) => err ? reject(err) : resolve(rows));
            });

            // Fetch Tickets (if confirmed)
            let tickets = [];
            if (booking.status === 'CONFIRMED') {
                tickets = await require('../models/eticket.model').findByBookingId(id);
            }

            res.json({ ...booking, items, tickets });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching booking details' });
        }
    }
};

module.exports = BookingController;
