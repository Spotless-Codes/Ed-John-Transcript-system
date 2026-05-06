// routes/gradeRoutes.js
const express = require('express');
const Grade = require('../models/grade');
const Student = require('../models/student'); // 👈 added this
const authMiddleware = require('../middleware/authMiddleware');
const { computeGrade } = require('../utils/gradeUtils'); // optional helper

const router = express.Router();

// =============================
// POST /api/grades  -> create a grade
// =============================
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { studentId, courseId, score, session } = req.body;
    if (!studentId || !courseId)
      return res.status(400).json({ message: 'Missing fields' });

    const { grade } = computeGrade(score);

    const g = new Grade({ student: studentId, course: courseId, score, grade, session });
    await g.save();

    res.status(201).json(g);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =============================
// GET /api/grades/student/:idOrMatric
// Works with either _id or matricNo
// =============================
router.get('/student/:idOrMatric', authMiddleware, async (req, res) => {
  try {
    const { idOrMatric } = req.params;

    // Try to find student by ID or matric number
    let student = await Student.findById(idOrMatric);
    if (!student) {
      student = await Student.findOne({ matricNo: idOrMatric });
    }

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Now find grades for that student
    const grades = await Grade.find({ student: student._id }).populate('course');
    res.json(grades);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;