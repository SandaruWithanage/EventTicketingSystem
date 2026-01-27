const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
require('dotenv').config();

const SECRET_KEY = process.env.JWT_SECRET || 'default_secret';

const AuthController = {
    register: async (req, res) => {
        try {
            const { fullName, email, password, role } = req.body;

            if (!fullName || !email || !password || !role) {
                return res.status(400).json({ message: 'All fields are required.' });
            }

            // Valid roles check
            if (!['CUSTOMER', 'ORGANIZER'].includes(role)) {
                return res.status(400).json({ message: 'Invalid role selected.' });
            }

            const existingUser = await UserModel.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ message: 'Email already exists.' });
            }

            const passwordHash = await bcrypt.hash(password, 10);
            const userId = await UserModel.create({ fullName, email, passwordHash, role });

            res.status(201).json({ message: 'User registered successfully.', userId });
        } catch (error) {
            console.error('Registration Error:', error);
            res.status(500).json({ message: 'Internal server error.' });
        }
    },

    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({ message: 'Email and password are required.' });
            }

            const user = await UserModel.findByEmail(email);
            if (!user) {
                return res.status(401).json({ message: 'Invalid credentials.' });
            }

            const isMatch = await bcrypt.compare(password, user.password_hash);
            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid credentials.' });
            }

            if (user.status !== 'ACTIVE') {
                return res.status(403).json({ message: 'Account is inactive. Please contact support.' });
            }

            const token = jwt.sign(
                { id: user.user_id, email: user.email, role: user.role },
                SECRET_KEY,
                { expiresIn: '2h' }
            );

            res.json({
                token,
                user: {
                    id: user.user_id,
                    name: user.full_name,
                    email: user.email,
                    role: user.role
                }
            });
        } catch (error) {
            console.error('Login Error:', error);
            res.status(500).json({ message: 'Internal server error.' });
        }
    }
};

module.exports = AuthController;
