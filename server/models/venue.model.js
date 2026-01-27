const db = require('../db');

const VenueModel = {
    getAll: () => {
        return new Promise((resolve, reject) => {
            const sql = 'SELECT * FROM venues';
            db.all(sql, [], (err, rows) => {
                if (err) return reject(err);
                resolve(rows);
            });
        });
    },

    create: (venue) => {
        return new Promise((resolve, reject) => {
            const { venue_name, location, capacity } = venue;
            const sql = 'INSERT INTO venues (venue_name, location, capacity) VALUES (?, ?, ?)';
            db.run(sql, [venue_name, location, capacity], function (err) {
                if (err) return reject(err);
                resolve(this.lastID);
            });
        });
    }
};

module.exports = VenueModel;
