const UserModel = require('../models/user.model');

const UserController = {
    getProfile: async (req, res) => {
        try {
            const user = await UserModel.findById(req.user.id);
            if (!user) return res.status(404).json({ message: 'User not found' });
            res.json(user);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error fetching profile' });
        }
    },

    updateProfile: async (req, res) => {
        try {
            const { fullName } = req.body;
            if (!fullName) return res.status(400).json({ message: 'Full Name is required' });

            await UserModel.update(req.user.id, { fullName });

            // Return updated user to update frontend state
            const updatedUser = await UserModel.findById(req.user.id);
            res.json({ message: 'Profile updated successfully', user: updatedUser });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error updating profile' });
        }
    }
};

module.exports = UserController;
