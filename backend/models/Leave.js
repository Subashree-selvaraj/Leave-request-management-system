const mongoose = require('mongoose');

const leaveSchema = mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  leaveType: {
    type: String,
    required: true,
    enum: ['casual', 'medical', 'earned']
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  numberOfDays: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

// Fields recorded when admin processes a leave
leaveSchema.add({
  adminComment: { type: String },
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processedAt: { type: Date }
});

module.exports = mongoose.model('Leave', leaveSchema);