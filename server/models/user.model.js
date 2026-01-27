const db = require('../db');

const UserModel = {
    create: (user) => {
        return new Promise((resolve, reject) => {
            const { fullName, email, passwordHash, role } = user;
            const sql = `INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)`;
            db.run(sql, [fullName, email, passwordHash, role], function (err) {
                if (err) return reject(err);
                resolve(this.lastID);
            });
        });
    },

    findByEmail: (email) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM users WHERE email = ?`;
            db.get(sql, [email], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    },

    findById: (id) => {
        return new Promise((resolve, reject) => {
            const sql = `SELECT user_id, full_name, email, role, status FROM users WHERE user_id = ?`;
            db.get(sql, [id], (err, row) => {
                if (err) return reject(err);
                resolve(row);
            });
        });
    },

    update: (id, user) => {
        return new Promise((resolve, reject) => {
            const { fullName } = user;
            // Only updating full_name for now as per SRS example. 
            // Email/Role usually require more checks or Admin.
            const sql = `UPDATE users SET full_name = ? WHERE user_id = ?`;
            db.run(sql, [fullName, id], function (err) {
                if (err) return reject(err);
                resolve(this.changes);
            });
        });
    }
};

module.exports = UserModel;
