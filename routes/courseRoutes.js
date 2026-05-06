const express = require('express');
const Course = require('../models/Course');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  const courses = await Course.find().sort({ createdAt: -1 });
  res.json(courses);
});

router.post('/', authMiddleware, async (req, res) => {
  const { code, title, unit } = req.body;
  if (!code || !title) return res.status(400).json({ message: 'Missing fields' });
  const existing = await Course.findOne({ code });
  if (existing) return res.status(400).json({ message: 'Course already exists' });

  const course = new Course({ code, title, unit });
  await course.save();
  res.status(201).json(course);
});

router.delete('/:id', authMiddleware, async (req, res) => {
  const deleted = await Course.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ message: 'Not found' });
  res.json({ message: 'Course deleted' });
});

module.exports = router;
