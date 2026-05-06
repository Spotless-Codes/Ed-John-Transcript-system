const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  score: { type: Number, required: true },
  grade: { type: String, required: true },
  session: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Grade', gradeSchema);
