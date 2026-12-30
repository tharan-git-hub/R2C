const mongoose = require('mongoose');
const User = require('../models/User');
const Snippet = require('../models/Snippet');

const ALLOWED_PROFILE_FIELDS = [
  'name',
  'favoriteLanguage',
  'bio',
  'location',
  'website',
  'github',
  'twitter',
  'linkedin',
];

const isValidWebsiteUrl = (value) => {
  if (value === '') return true;
  const trimmed = value.trim();
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return false;
  }
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
};

const updateProfile = async (req, res) => {
  try {
    const { profile } = req.body;

    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
      return res.status(400).json({ message: 'Profile data must be a valid object' });
    }

    const maxLengths = {
      name: 50,
      favoriteLanguage: 50,
      bio: 500,
      location: 100,
      website: 200,
      github: 100,
      twitter: 100,
      linkedin: 100,
    };

    const sanitizedProfile = {};
    for (const field of ALLOWED_PROFILE_FIELDS) {
      if (profile[field] === undefined) continue;
      if (typeof profile[field] !== 'string') {
        return res.status(400).json({ message: `${field} must be a string` });
      }
      const value = profile[field].trim();
      if (value.length > maxLengths[field]) {
        return res.status(400).json({ message: `${field} must be ${maxLengths[field]} characters or less` });
      }
      if (field === 'website' && !isValidWebsiteUrl(value)) {
        return res.status(400).json({ message: 'Invalid website URL (only http/https URLs are allowed)' });
      }
      sanitizedProfile[field] = value;
    }

    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    for (const [field, value] of Object.entries(sanitizedProfile)) {
      user.profile[field] = value;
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
    if (typeof req.user?.id !== 'string' || !mongoose.Types.ObjectId.isValid(req.user.id)) {
      return res.status(401).json({ message: 'Invalid user identifier' });
    }
    const userId = new mongoose.Types.ObjectId(req.user.id);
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