const db = require('../db');

const EventModel = {
    create: (event) => {
        return new Promise((resolve, reject) => {
            const { organizerId, venueId, title, category, eventDate, status } = event;
            const sql = `INSERT INTO events (organizer_id, venue_id, title, category, event_date, status) VALUES (?, ?, ?, ?, ?, ?)`;
            db.run(sql, [organizerId, venueId, title, category, eventDate, status], function (err) {
                if (err) return reject(err);
                resolve(this.lastID);
            });
        });
    },

    getAnalytics: (organizerId) => {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT 
                    e.event_id, 
                    e.title, 
                    COUNT(b.booking_id) as total_bookings, 
                    COALESCE(SUM(b.total_amount), 0) as revenue 
                FROM events e 
                LEFT JOIN bookings b ON e.event_id = b.event_id AND b.status = 'CONFIRMED'
                WHERE e.organizer_id = ? 
                GROUP BY e.event_id
            `;
            db.all(sql, [organizerId], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    findAll: (filters = {}) => {
        return new Promise((resolve, reject) => {
            let sql = `
                SELECT e.*, v.venue_name, v.location 
                FROM events e
                JOIN venues v ON e.venue_id = v.venue_id
                WHERE e.status = 'PUBLISHED'
            `;
            const params = [];

            if (filters.category) {
                sql += ` AND e.category = ?`;
                params.push(filters.category);
            }

            if (filters.search) {
                sql += ` AND (e.title LIKE ? OR v.venue_name LIKE ?)`;
                params.push(`%${filters.search}%`, `%${filters.search}%`);
            }

            if (filters.date) {
                // Simple date match or implementation of range if needed. 
                // For now, events ON or AFTER the date.
                sql += ` AND e.event_date >= ?`;
                params.push(filters.date);
            }

            sql += ` ORDER BY e.event_date ASC`;

            db.all(sql, params, (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    findByOrganizerId: (organizerId) => {
        return new Promise((resolve, reject) => {
            const sql = `
                SELECT e.*, v.venue_name 
                FROM events e
                JOIN venues v ON e.venue_id = v.venue_id
                WHERE e.organizer_id = ?
                ORDER BY e.created_at DESC
            `;
            db.all(sql, [organizerId], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    findById: (eventId) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM events WHERE event_id = ?`;
            db.get(sql, [eventId], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    },

    update: (eventId, event) => {
        return new Promise((resolve, reject) => {
            const { title, category, eventDate, venueId, status } = event;
            const sql = `UPDATE events SET title = ?, category = ?, event_date = ?, venue_id = ?, status = ? WHERE event_id = ?`;
            db.run(sql, [title, category, eventDate, venueId, status, eventId], function (err) {
                if (err) return reject(err);
                resolve(this.changes);
            });
        });
    },

    delete: (eventId) => {
        return new Promise((resolve, reject) => {
            const sql = 'DELETE FROM events WHERE event_id = ?';
            db.run(sql, [eventId], function (err) {
                if (err) return reject(err);
                resolve(this.changes);
            });
        });
    }
};

module.exports = EventModel;
