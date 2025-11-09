const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application');
const { protect } = require('../middleware/auth');

// @route   POST /api/application/:jobId/apply
// @desc    Apply to a job
// @access  Private (Doctor)
router.post('/:jobId/apply', protect(['Doctor']), applicationController.applyToJob);

// @route   GET /api/application/my-applications
// @desc    Get all applications for the logged-in doctor
// @access  Private (Doctor)
router.get('/my-applications', protect(['Doctor']), applicationController.getDoctorApplications);

// @route   GET /api/application/:jobId/applications
// @desc    Get all applications for a specific job
// @access  Private (Hospital)
router.get('/:jobId/applications', protect(['Hospital']), applicationController.getJobApplications);

// @route   PUT /api/application/:applicationId
// @desc    Update the status of an application
// @access  Private (Hospital)
router.put('/:applicationId', protect(['Hospital']), applicationController.updateApplicationStatus);

module.exports = router;
