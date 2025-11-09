const express = require('express');
const router = express.Router();
const doctorController = require('../controllers/doctor');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST /api/doctor/onboard
// @desc    Onboard a new doctor and create their profile
// @access  Private (Doctor)
router.post(
  '/onboard',
  protect(['Doctor']),
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'profilePicture', maxCount: 1 },
    { name: 'certificates', maxCount: 5 },
  ]),
  doctorController.onboardDoctor
);

module.exports = router;
