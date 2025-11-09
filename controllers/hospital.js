const HospitalProfile = require('../models/hospitalProfile');
const User = require('../models/user');

// --- Hospital Onboarding ---
exports.onboardHospital = async (req, res, next) => {
  const { hospitalName, address, contactNumber, website, about } = req.body;
  const userId = req.user._id;

  try {
    // 1. Check if profile already exists
    const existingProfile = await HospitalProfile.findOne({ user: userId });
    if (existingProfile) {
      return res.status(400).json({ status: 'error', message: 'Onboarding already completed' });
    }

    // 2. Create new hospital profile
    const hospitalProfile = new HospitalProfile({
      user: userId,
      hospitalName,
      address,
      contactNumber,
      website,
      about,
      photos: req.files && req.files.photos ? req.files.photos.map(file => file.path) : [],
    });

    await hospitalProfile.save();

    // 3. Update user status to 'active'
    await User.findByIdAndUpdate(userId, { status: 'active' });

    // 4. Respond
    res.status(201).json({
      status: 'success',
      message: 'Hospital onboarding successful',
      data: hospitalProfile,
    });
  } catch (error) {
    next(error);
  }
};
