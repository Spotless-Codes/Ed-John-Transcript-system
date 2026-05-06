// routes/studentRoutes.js

const express = require('express');
const router = express.Router();
const Student = require('../models/student');
const authMiddleware = require('../middleware/authMiddleware');

// ✅ Get all students
router.get('/', authMiddleware, async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Create new student
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { matricNo, name, program } = req.body;

    if (!matricNo || !name) {
      return res.status(400).json({ message: 'Matric number and name are required' });
    }

    const existing = await Student.findOne({ matricNo });
    if (existing) {
      return res.status(400).json({ message: 'Matric number already exists' });
    }

    const student = new Student({ matricNo, name, program });
    await student.save();

    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Update student
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, program, matricNo } = req.body;

    const updated = await Student.findByIdAndUpdate(
      req.params.id,
      { name, program, matricNo },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Delete student
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const deleted = await Student.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
