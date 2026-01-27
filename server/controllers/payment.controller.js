const fs = require('fs');
const path = require('path');
const PaymentModel = require('../models/payment.model');
const BookingModel = require('../models/booking.model');
const ETicketModel = require('../models/eticket.model');
const db = require('../db');

const PaymentController = {
    processPayment: async (req, res) => {
        try {
            const { bookingId, paymentDetails } = req.body; // paymentDetails: { method, cardNumber... }
            const userId = req.user.id;

            // 1. Verify Booking exists and belongs to user
            const booking = await BookingModel.findById(bookingId);
            if (!booking) return res.status(404).json({ message: 'Booking not found' });
            if (booking.user_id !== userId) return res.status(403).json({ message: 'Unauthorized' });
            if (booking.status === 'CONFIRMED') return res.status(400).json({ message: 'Booking already confirmed' });

            // 2. Simulate Payment Gateway Processing
            // In a real app, we'd call Stripe/PayPal here.
            const transactionId = `TXN_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

            // 3. Record Payment & Update Booking (Atomic-ish via code logic, ideally DB transaction)
            // We'll trust the flow for now.

            await PaymentModel.create({
                bookingId,
                amount: booking.total_amount,
                paymentMethod: 'CREDIT_CARD', // paymentDetails.method
                transactionId,
                status: 'PAID' 
            });

            // 4. Update Booking Status
            await new Promise((resolve, reject) => {
                db.run(`UPDATE bookings SET status = 'CONFIRMED' WHERE booking_id = ?`, [bookingId], (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });

            // 5. Generate E-Tickets
            const tickets = await ETicketModel.createTicketsForBooking(bookingId);

            // 6. Award Loyalty Points (1 point per $10)
            const pointsEarned = Math.floor(booking.total_amount / 10);
            if (pointsEarned > 0) {
                await new Promise((resolve, reject) => {
                    db.run(`INSERT INTO loyalty_points (user_id, points_balance) VALUES (?, ?) 
                            ON CONFLICT(user_id) DO UPDATE SET points_balance = points_balance + ?`,
                        [userId, pointsEarned, pointsEarned], (err) => {
                            if (err) console.error("Loyalty Error (Non-fatal):", err);
                            resolve(); // Don't fail payment if loyalty fails, but log it
                        });
                });
            }

            res.json({
                message: 'Payment Successful',
                bookingId,
                transactionId,
                ticketsGenerated: tickets.length
            });

        } catch (error) {
            console.error('Payment Error:', error);
            try {
                fs.appendFileSync(path.join(__dirname, '../error.log'), `${new Date().toISOString()} - Payment Error: ${error.message}\n${error.stack}\n---\n`);
            } catch (logErr) { console.error('Logging failed', logErr); }
            res.status(500).json({ message: 'Payment processing failed', error: error.message });
        }
    }
};

module.exports = PaymentController;
