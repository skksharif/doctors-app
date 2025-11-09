const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth');

// @route   POST /api/auth/register
// @desc    Register a new user (Doctor or Hospital)
// @access  Public
router.post('/register', authController.register);

// @route   POST /api/auth/login
// @desc    Login a user and get a token
// @access  Public
router.post('/login', authController.login);

module.exports = router;
