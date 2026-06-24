const mongoose = require('mongoose');

const aptitudeAttemptSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  categoryScores: {
    type: Map,
    of: Number, // key: category name, value: percentage score (0-100)
    required: true
  },
  overallScore: {
    type: Number,
    required: true
  },
  takenAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AptitudeAttempt', aptitudeAttemptSchema);
