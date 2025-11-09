const mongoose = require('mongoose');

const hospitalProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  hospitalName: {
    type: String,
    required: [true, 'Hospital name is required'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Address is required'],
    trim: true,
  },
  contactNumber: {
    type: String,
    required: [true, 'Contact number is required'],
    trim: true,
  },
  website: {
    type: String,
    trim: true,
  },
  // Storing paths to uploaded photos
  photos: [{
    type: String,
  }],
  about: {
    type: String,
    trim: true,
  },
}, { timestamps: true });

const HospitalProfile = mongoose.model('HospitalProfile', hospitalProfileSchema);

module.exports = HospitalProfile;
