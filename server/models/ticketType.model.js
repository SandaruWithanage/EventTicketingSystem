const db = require('../db');

const TicketTypeModel = {
    create: (ticketType) => {
        return new Promise((resolve, reject) => {
            const { eventId, typeName, price, quantityAvailable } = ticketType;
            const sql = `INSERT INTO ticket_types (event_id, type_name, price, quantity_available) VALUES (?, ?, ?, ?)`;
            db.run(sql, [eventId, typeName, price, quantityAvailable], function (err) {
                if (err) return reject(err);
                resolve(this.lastID);
            });
        });
    },

    findByEventId: (eventId) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM ticket_types WHERE event_id = ?`;
            db.all(sql, [eventId], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    // Transactional decrement would be safer, but this is acceptable for MVP
    decrementQuantity: (ticketTypeId, quantity) => {
        return new Promise((resolve, reject) => {
            // Only decrement if enough quantity exists
            const sql = `UPDATE ticket_types SET quantity_available = quantity_available - ? WHERE ticket_type_id = ? AND quantity_available >= ?`;
            db.run(sql, [quantity, ticketTypeId, quantity], function (err) {
                if (err) return reject(err);
                if (this.changes === 0) return reject(new Error('Insufficient ticket quantity'));
                resolve(true);
            });
        });
    }
};

module.exports = TicketTypeModel;
