require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const seedAdmin = require('./config/seedAdmin');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/grades', require('./routes/gradeRoutes'));
app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/transcripts', require('./routes/transcriptRoutes'));

// Default frontend entry
app.get('/', (req, res) => {
  res.sendFile(path.resolve('public/index.html'));
});

// Start server
connectDB().then(async () => {
  await seedAdmin();
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});