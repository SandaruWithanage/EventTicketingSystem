const db = require('../db');

const BookingModel = {
    create: (booking) => {
        return new Promise((resolve, reject) => {
            const { userId, eventId, totalAmount, items } = booking;

            db.serialize(() => {
                db.run('BEGIN TRANSACTION');

                const insertBooking = `INSERT INTO bookings (user_id, event_id, total_amount, status) VALUES (?, ?, ?, 'PENDING')`;

                db.run(insertBooking, [userId, eventId, totalAmount], function (err) {
                    if (err) {
                        db.run('ROLLBACK');
                        return reject(err);
                    }

                    const bookingId = this.lastID;
                    const insertItem = `INSERT INTO booking_items (booking_id, ticket_type_id, quantity, unit_price) VALUES (?, ?, ?, ?)`;
                    const updateInventory = `UPDATE ticket_types SET quantity_available = quantity_available - ? WHERE ticket_type_id = ? AND quantity_available >= ?`;

                    let errorOccurred = false;
                    let completedItems = 0;

                    items.forEach(item => {
                        if (errorOccurred) return;

                        // 1. Deduct Inventory (Double check)
                        db.run(updateInventory, [item.quantity, item.ticketTypeId, item.quantity], function (err) {
                            if (err || this.changes === 0) {
                                errorOccurred = true;
                                db.run('ROLLBACK');
                                return reject(new Error('Insufficient inventory or db error for ticket ' + item.ticketTypeId));
                            }

                            // 2. Insert Line Item
                            db.run(insertItem, [bookingId, item.ticketTypeId, item.quantity, item.unitPrice], function (err) {
                                if (err) {
                                    errorOccurred = true;
                                    db.run('ROLLBACK');
                                    return reject(err);
                                }

                                completedItems++;
                                if (completedItems === items.length && !errorOccurred) {
                                    db.run('COMMIT');
                                    resolve(bookingId);
                                }
                            });
                        });
                    });
                });
            });
        });
    },

    findByUserId: (userId) => {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT b.*, e.title as event_title, e.event_date
                FROM bookings b
                JOIN events e ON b.event_id = e.event_id
                WHERE b.user_id = ?
                ORDER BY b.booking_date DESC
            `;
            db.all(sql, [userId], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    findById: (bookingId) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM bookings WHERE booking_id = ?`;
            db.get(sql, [bookingId], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    }
};

module.exports = BookingModel;
