const db = require('../db');

const PaymentModel = {
    create: (payment) => {
        return new Promise((resolve, reject) => {
            const { bookingId, amount, paymentMethod, transactionId } = payment;
            const sql = `INSERT INTO payments (booking_id, amount, payment_method, payment_status, transaction_id) VALUES (?, ?, ?, 'COMPLETED', ?)`;
            db.run(sql, [bookingId, amount, paymentMethod, transactionId], function (err) {
                if (err) return reject(err);
                resolve(this.lastID);
            });
        });
    }
};

module.exports = PaymentModel;
