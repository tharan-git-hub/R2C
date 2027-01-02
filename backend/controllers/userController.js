const mongoose = require('mongoose');
const User = require('../models/User');
const Snippet = require('../models/Snippet');

const toObjectId = (id) => {
  if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }
  return new mongoose.Types.ObjectId(id);
};

const updateProfile = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }

    const { profile } = req.body;
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    for (const [field, value] of Object.entries(profile)) {
      if (value !== undefined) {
        user.profile[field] = value;
      }
    }
    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;
    res.json(safeUser);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Update profile error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getDashboard = async (req, res) => {
  try {
    const userId = toObjectId(req.user?.id);
    if (!userId) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const [user, snippets] = await Promise.all([
      User.findById(userId).select('-password'),
      Snippet.find({ userId: { $eq: userId } }).sort({ createdAt: -1 }),
    ]);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user, snippets });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Get dashboard error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { updateProfile, getDashboard };