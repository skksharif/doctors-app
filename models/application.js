const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'DoctorProfile',
    required: true,
  },
  coverLetter: {
    type: String,
    required: [true, 'Cover letter is required'],
  },
  status: {
    type: String,
    enum: ['submitted', 'under review', 'accepted', 'rejected'],
    default: 'submitted',
  },
  appliedDate: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;
