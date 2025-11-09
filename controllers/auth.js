const User = require('../models/user');
const jwt = require('jsonwebtoken');
const validator = require('validator');

// --- Registration ---
exports.register = async (req, res, next) => {
  const { email, password, role } = req.body;

  try {
    // 1. Validate input
    if (!email || !password || !role) {
      return res.status(400).json({ status: 'error', message: 'Email, password, and role are required' });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ status: 'error', message: 'Invalid email format' });
    }
    if (password.length < 8) {
      return res.status(400).json({ status: 'error', message: 'Password must be at least 8 characters long' });
    }
    if (!['Doctor', 'Hospital'].includes(role)) {
        return res.status(400).json({ status: 'error', message: 'Invalid role. Must be Doctor or Hospital.' });
    }


    // 2. Check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ status: 'error', message: 'Email already in use' });
    }

    // 3. Create and save new user
    const user = new User({ email, password, role });
    await user.save();

    // 4. Respond
    res.status(201).json({
      status: 'success',
      message: 'Registration successful. Please complete onboarding.',
    });
  } catch (error) {
    next(error);
  }
};

// --- Login ---
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({ status: 'error', message: 'Email and password are required' });
    }

    // 2. Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }

    // 3. Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ status: 'error', message: 'Invalid credentials' });
    }
    
    // 4. Check if account is active
    if (user.status !== 'active') {
        return res.status(403).json({ 
            status: 'error', 
            message: `Your account is ${user.status}. Please complete onboarding or contact support.` 
        });
    }

    // 5. Generate JWT
    const payload = {
      userId: user._id,
      role: user.role,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    });

    // 6. Respond
    res.json({
      status: 'success',
      message: 'Login successful',
      data: {
        userId: user._id,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};
