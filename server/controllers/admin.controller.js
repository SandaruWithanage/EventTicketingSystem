const db = require('../db');

const AdminController = {
    getSystemStats: (req, res) => {
        // Parallel queries for efficiency
        const sqlUsers = `SELECT COUNT(*) as count FROM users`;
        const sqlEvents = `SELECT COUNT(*) as count FROM events`;
        const sqlRevenue = `SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE status = 'CONFIRMED'`;

        db.serialize(() => {
            const stats = {};

            db.get(sqlUsers, (err, row) => {
                if (err) return res.status(500).json({ error: err.message });
                stats.users = row.count;

                db.get(sqlEvents, (err, row) => {
                    if (err) return res.status(500).json({ error: err.message });
                    stats.events = row.count;

                    db.get(sqlRevenue, (err, row) => {
                        if (err) return res.status(500).json({ error: err.message });
                        stats.revenue = row.total;
                        res.json(stats);
                    });
                });
            });
        });
    }
};

module.exports = AdminController;
