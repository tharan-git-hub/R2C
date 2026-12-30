const User = require('../models/User');
const jwt = require('jsonwebtoken');

const EMAIL_REGEX = /^[^\s@]{1,64}@[^\s@.]+(?:\.[^\s@.]+)+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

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

    if (typeof username !== 'string' || username.trim().length < 3) {
      return res.status(400).json({ message: 'Username is required and must be at least 3 characters' });
    }
    if (typeof email !== 'string' || email.trim().length > 254 || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Invalid email' });
    }
    if (typeof password !== 'string' || !PASSWORD_REGEX.test(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters and include uppercase, lowercase, and a number',
      });
    }

    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: normalizedUsername }],
    });
    if (existingUser) {
      return res.status(400).json({
        message: existingUser.email === normalizedEmail ? 'Email already in use' : 'Username already in use',
      });
    }

    const user = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password,
    });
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

    if (typeof email !== 'string' || email.trim().length > 254 || !EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({ message: 'Invalid email' });
    }
    if (typeof password !== 'string' || password.length === 0) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user._id }, secret, { expiresIn: '1h' });
    res.json({ token });
    console.log("Login successful for user:", user.username);
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Login error:`, error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { register, login };