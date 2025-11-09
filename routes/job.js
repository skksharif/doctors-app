const express = require('express');
const router = express.Router();
const jobController = require('../controllers/job');
const { protect } = require('../middleware/auth');

// @route   POST /api/job/
// @desc    Create a new job posting
// @access  Private (Hospital)
router.post('/', protect(['Hospital']), jobController.createJob);

// @route   GET /api/job/
// @desc    Get all open job postings
// @access  Private (Doctor, Hospital)
router.get('/', protect(['Doctor', 'Hospital']), jobController.getAllJobs);

// @route   GET /api/job/my-jobs
// @desc    Get all job postings for the logged-in hospital
// @access  Private (Hospital)
router.get('/my-jobs', protect(['Hospital']), jobController.getJobsByHospital);

// @route   PUT /api/job/:jobId
// @desc    Update a job posting
// @access  Private (Hospital)
router.put('/:jobId', protect(['Hospital']), jobController.updateJob);

// @route   DELETE /api/job/:jobId
// @desc    Delete a job posting
// @access  Private (Hospital)
router.delete('/:jobId', protect(['Hospital']), jobController.deleteJob);

module.exports = router;
