const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospital');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST /api/hospital/onboard
// @desc    Onboard a new hospital and create their profile
// @access  Private (Hospital)
router.post(
  '/onboard',
  protect(['Hospital']),
  upload.fields([
    { name: 'photos', maxCount: 5 },
  ]),
  hospitalController.onboardHospital
);

module.exports = router;
