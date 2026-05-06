const express = require('express');
const Request = require('../models/request');
const Student = require('../models/student');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { studentMatric } = req.body;
    if (!studentMatric)
      return res.status(400).json({ message: 'Missing student matric number' });

    const student = await Student.findOne({ matricNo: studentMatric });
    if (!student)
      return res.status(404).json({ message: 'Student not found' });

    const newRequest = new Request({
      student: student._id,
      status: 'pending',
      requestedBy: req.user ? req.user._id : undefined, // ✅ now optional
    });

    await newRequest.save();
    res.status(201).json({ message: 'Request created successfully', request: newRequest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all requests
router.get('/', authMiddleware, async (req, res) => {
  try {
    const requests = await Request.find()
      .populate('student', 'name matricNo')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
