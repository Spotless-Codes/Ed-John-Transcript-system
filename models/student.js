// models/student.js
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  matricNo: { 
    type: String, 
    required: true, 
    unique: true },
  name: { 
    type: String, 
    required: true },
  program: { 
    type: String 
  },
}, { 
  timestamps: true 
});

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
