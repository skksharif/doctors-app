const DoctorProfile = require('../models/doctorProfile');
const User = require('../models/user');

// --- Doctor Onboarding ---
exports.onboardDoctor = async (req, res, next) => {
  const { fullName, phoneNumber, specialization, experience, currentLocation, preferredLocation, about } = req.body;
  const userId = req.user._id;

  try {
    // 1. Check if profile already exists
    const existingProfile = await DoctorProfile.findOne({ user: userId });
    if (existingProfile) {
      return res.status(400).json({ status: 'error', message: 'Onboarding already completed' });
    }

    // 2. Check for file uploads
    if (!req.files || !req.files.resume) {
      return res.status(400).json({ status: 'error', message: 'Resume is a required field' });
    }

    // 3. Create new doctor profile
    const doctorProfile = new DoctorProfile({
      user: userId,
      fullName,
      phoneNumber,
      specialization,
      experience,
      currentLocation,
      preferredLocation,
      about,
      resume: req.files.resume[0].path,
      profilePicture: req.files.profilePicture ? req.files.profilePicture[0].path : null,
      certificates: req.files.certificates ? req.files.certificates.map(file => file.path) : [],
    });

    await doctorProfile.save();

    // 4. Update user status to 'active'
    await User.findByIdAndUpdate(userId, { status: 'active' });

    // 5. Respond
    res.status(201).json({
      status: 'success',
      message: 'Doctor onboarding successful',
      data: doctorProfile,
    });
  } catch (error) {
    next(error);
  }
};
