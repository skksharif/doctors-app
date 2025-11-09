// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');

const authRoutes = require('./routes/auth');
const doctorRoutes = require('./routes/doctor');
const hospitalRoutes = require('./routes/hospital');
const jobRoutes = require('./routes/job');
const applicationRoutes = require('./routes/application'); // Import application routes

const app = express();

// --- Middleware ---
app.use(helmet());
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/job', jobRoutes);
app.use('/api/application', applicationRoutes); // Use application routes

// --- Error Handling ---
app.use((req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: 'Resource not found',
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  // Handle multer errors specifically
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ status: 'error', message: err.message });
  }
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'An unexpected error occurred',
  });
});

// --- Database Connection ---
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hospital_doctor_network';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
    // --- Start Server ---
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch(err => {
    console.error('Database connection error:', err);
    process.exit(1);
  });
