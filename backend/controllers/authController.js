const User = require('../models/User');
const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    console.error(`[${new Date().toISOString()}] JWT_SECRET is not set in environment variables`);
    return null;
  }
  return process.env.JWT_SECRET;
};

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const existingUser = await User.findOne({
      $or: [{ email: { $eq: email } }, { username: { $eq: username } }],
    });
    if (existingUser) {
      return res.status(400).json({
        message: existingUser.email === email ? 'Email already in use' : 'Username already in use',
      });
    }

    const user = await User.create({ username, email, password });
    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '1h' });

    res.status(201).json({ token });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Registration error:`, error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Email or username already in use' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const user = await User.findOne({ email: { $eq: email } });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '1h' });
    res.json({ token });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Login error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login };