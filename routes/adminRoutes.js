const express = require('express');
const Student = require('../models/student');
const Request = require('../models/request');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/dashboard', authMiddleware, async (req, res) => {
  const studentsCount = await Student.countDocuments();
  const requestsPending = await Request.countDocuments({ status: 'pending' });
  const requestsDone = await Request.countDocuments({ status: 'done' });
  const recentRequests = await Request.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('student', 'name matricNo')
    .populate('requestedBy', 'name email');

  res.json({ students: studentsCount, requestsPending, requestsDone, recentRequests });
});

module.exports = router;
