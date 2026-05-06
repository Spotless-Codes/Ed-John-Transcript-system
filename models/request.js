const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  requestedBy: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: false, // 👈 now optional
  },

  status: {
    type: String,
    enum: ['pending', 'done'],
    default: 'pending'
  },
  transcriptHash: {
    type: String,
    default: null
  },
  deliveredAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.models.Request || mongoose.model('Request', requestSchema);
