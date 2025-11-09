const Application = require('../models/application');
const Job = require('../models/job');
const DoctorProfile = require('../models/doctorProfile');
const HospitalProfile = require('../models/hospitalProfile');

// --- Apply to a job ---
exports.applyToJob = async (req, res, next) => {
  const { jobId } = req.params;
  const { coverLetter } = req.body;
  const userId = req.user._id;

  try {
    const doctorProfile = await DoctorProfile.findOne({ user: userId });
    if (!doctorProfile) {
      return res.status(403).json({ status: 'error', message: 'Only doctors can apply. Please complete your profile.' });
    }

    const job = await Job.findById(jobId);
    if (!job || job.status !== 'open') {
      return res.status(404).json({ status: 'error', message: 'Job not found or is no longer open.' });
    }

    const existingApplication = await Application.findOne({ job: jobId, doctor: doctorProfile._id });
    if (existingApplication) {
      return res.status(400).json({ status: 'error', message: 'You have already applied to this job.' });
    }

    const application = new Application({
      job: jobId,
      doctor: doctorProfile._id,
      coverLetter,
    });

    await application.save();

    res.status(201).json({
      status: 'success',
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// --- Get all applications for the logged-in doctor ---
exports.getDoctorApplications = async (req, res, next) => {
  const userId = req.user._id;

  try {
    const doctorProfile = await DoctorProfile.findOne({ user: userId });
    if (!doctorProfile) {
      return res.status(403).json({ status: 'error', message: 'User is not a doctor.' });
    }

    const applications = await Application.find({ doctor: doctorProfile._id })
      .populate('job', 'title specialization location')
      .sort({ appliedDate: -1 });

    res.status(200).json({
      status: 'success',
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// --- Get all applications for a specific job posting ---
exports.getJobApplications = async (req, res, next) => {
  const { jobId } = req.params;
  const userId = req.user._id;

  try {
    const hospitalProfile = await HospitalProfile.findOne({ user: userId });
    if (!hospitalProfile) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to view these applications.' });
    }

    const job = await Job.findById(jobId);
    if (!job || job.hospital.toString() !== hospitalProfile._id.toString()) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to view applications for this job.' });
    }

    const applications = await Application.find({ job: jobId })
      .populate('doctor', 'firstName lastName email qualifications')
      .sort({ appliedDate: -1 });

    res.status(200).json({
      status: 'success',
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// --- Update the status of an application ---
exports.updateApplicationStatus = async (req, res, next) => {
  const { applicationId } = req.params;
  const { status } = req.body;
  const userId = req.user._id;

  try {
    // 1. Verify the user is a hospital
    const hospitalProfile = await HospitalProfile.findOne({ user: userId });
    if (!hospitalProfile) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to update this application.' });
    }

    // 2. Find the application and the associated job
    const application = await Application.findById(applicationId).populate('job');
    if (!application) {
      return res.status(404).json({ status: 'error', message: 'Application not found.' });
    }

    // 3. Verify the hospital owns the job
    if (application.job.hospital.toString() !== hospitalProfile._id.toString()) {
      return res.status(403).json({ status: 'error', message: 'You are not authorized to update this application.' });
    }

    // 4. Update the status
    application.status = status;
    await application.save();

    res.status(200).json({
      status: 'success',
      message: `Application status updated to ${status}`,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};
