const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  rawText: {
    type: String,
    default: ''
  },
  score: {
    type: Number,
    default: 0
  },
  sectionScores: {
    type: mongoose.Schema.Types.Mixed, // stores component scores for sections, length, metrics, overlap, red flags, bullets
    default: {}
  },
  suggestions: {
    type: [String],
    default: []
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Resume', resumeSchema);
