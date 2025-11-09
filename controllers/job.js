const Job = require('../models/job');
const HospitalProfile = require('../models/hospitalProfile');

// --- Create a new job posting ---
exports.createJob = async (req, res, next) => {
  const { title, description, specialization, location, employmentType, salaryRange } = req.body;
  const userId = req.user._id;

  try {
    const hospitalProfile = await HospitalProfile.findOne({ user: userId });
    if (!hospitalProfile) {
      return res.status(403).json({ status: 'error', message: 'Only hospitals can post jobs. Please complete your profile.' });
    }

    const job = new Job({
      hospital: hospitalProfile._id,
      title,
      description,
      specialization,
      location,
      employmentType,
      salaryRange,
    });

    await job.save();

    res.status(201).json({
      status: 'success',
      message: 'Job posting created successfully',
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// --- Get all open job postings ---
exports.getAllJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ status: 'open' })
      .populate('hospital', 'hospitalName address website')
      .sort({ postedDate: -1 });

    res.status(200).json({
      status: 'success',
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

// --- Get all job postings for a specific hospital ---
exports.getJobsByHospital = async (req, res, next) => {
  const userId = req.user._id;

  try {
    const hospitalProfile = await HospitalProfile.findOne({ user: userId });
    if (!hospitalProfile) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to view these jobs.' });
    }

    const jobs = await Job.find({ hospital: hospitalProfile._id })
      .sort({ postedDate: -1 });

    res.status(200).json({
      status: 'success',
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

// --- Update a job posting ---
exports.updateJob = async (req, res, next) => {
  const { jobId } = req.params;
  const userId = req.user._id;

  try {
    const hospitalProfile = await HospitalProfile.findOne({ user: userId });
    if (!hospitalProfile) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to update this job.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ status: 'error', message: 'Job not found' });
    }

    // Ensure the job belongs to the hospital
    if (job.hospital.toString() !== hospitalProfile._id.toString()) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to update this job.' });
    }

    // Update the job
    const updatedJob = await Job.findByIdAndUpdate(jobId, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      status: 'success',
      message: 'Job posting updated successfully',
      data: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// --- Delete a job posting ---
exports.deleteJob = async (req, res, next) => {
  const { jobId } = req.params;
  const userId = req.user._id;

  try {
    const hospitalProfile = await HospitalProfile.findOne({ user: userId });
    if (!hospitalProfile) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to delete this job.' });
    }

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ status: 'error', message: 'Job not found' });
    }

    // Ensure the job belongs to the hospital
    if (job.hospital.toString() !== hospitalProfile._id.toString()) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to delete this job.' });
    }

    await Job.findByIdAndDelete(jobId);

    res.status(200).json({
      status: 'success',
      message: 'Job posting deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
