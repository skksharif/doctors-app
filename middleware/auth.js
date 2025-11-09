const jwt = require('jsonwebtoken');
const User = require('../models/user');

// Middleware to protect routes and authorize based on roles
const protect = (roles = []) => async (req, res, next) => {
  let token;

  // 1. Get token from header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  // 2. Verify token
  if (!token) {
    return res.status(401).json({ status: 'error', message: 'Not authorized, no token' });
  }

  try {
    // 3. Decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach user to the request
    req.user = await User.findById(decoded.userId).select('-password');

    if (!req.user) {
        return res.status(401).json({ status: 'error', message: 'User not found' });
    }

    // 5. Check user role
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: You do not have the required role' });
    }

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ status: 'error', message: 'Not authorized, token expired' });
    }
    return res.status(401).json({ status: 'error', message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };
