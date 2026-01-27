const db = require('../db');

const ETicketModel = {
    // Bulk create tickets for a booking
    createTicketsForBooking: (bookingId) => {
        return new Promise((resolve, reject) => {
            // First, get the booking items to know how many tickets to generate
            const getItemsSql = `
                SELECT bi.ticket_type_id, bi.quantity, e.title 
                FROM booking_items bi
                JOIN bookings b ON bi.booking_id = b.booking_id
                JOIN events e ON b.event_id = e.event_id
                WHERE bi.booking_id = ?
            `;

            db.all(getItemsSql, [bookingId], (err, items) => {
                if (err) return reject(err);
                if (items.length === 0) return resolve([]); // Should not happen if booking is valid

                const ticketsToInsert = [];
                items.forEach(item => {
                    for (let i = 0; i < item.quantity; i++) {
                        // Generate a unique code: EVT-BKG-TIT-RANDOM
                        const uniqueCode = `${item.title.substring(0, 3).toUpperCase()}-${bookingId}-${item.ticket_type_id}-${Math.floor(Math.random() * 10000)}`;
                        ticketsToInsert.push(uniqueCode);
                    }
                });

                // Insert all tickets
                // SQLite doesn't support bulk insert nicely in one statement with varying params easily without building the string manually.
                // We'll use a transaction.
                db.serialize(() => {
                    db.run('BEGIN TRANSACTION');
                    const insertSql = `INSERT INTO e_tickets (booking_id, ticket_unique_code, status) VALUES (?, ?, 'VALID')`;

                    let completed = 0;
                    let errorOccurred = false;

                    ticketsToInsert.forEach(code => {
                        db.run(insertSql, [bookingId, code], function (err) {
                            if (errorOccurred) return;
                            if (err) {
                                errorOccurred = true;
                                db.run('ROLLBACK');
                                return reject(err);
                            }
                            completed++;
                            if (completed === ticketsToInsert.length) {
                                db.run('COMMIT');
                                resolve(ticketsToInsert);
                            }
                        });
                    });
                });
            });
        });
    },

    findByBookingId: (bookingId) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM e_tickets WHERE booking_id = ?`;
            db.all(sql, [bookingId], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    }
};

module.exports = ETicketModel;
