const mongoose = require('mongoose');

const doctorProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
    trim: true,
  },
  experience: {
    type: Number,
    required: [true, 'Experience in years is required'],
    min: 0,
  },
  // Storing paths to the uploaded files
  resume: {
    type: String,
    required: [true, 'Resume is required'],
  },
  profilePicture: {
    type: String,
  },
  certificates: [{
    type: String,
  }],
  // Additional professional details
  currentLocation: {
    type: String,
    trim: true,
  },
  preferredLocation: {
    type: String,
    trim: true,
  },
  about: {
    type: String,
    trim: true,
  },
}, { timestamps: true });

const DoctorProfile = mongoose.model('DoctorProfile', doctorProfileSchema);

module.exports = DoctorProfile;
