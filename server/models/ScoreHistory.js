const mongoose = require('mongoose');

const scoreHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  breakdown: {
    technical: { type: Number, default: 0 },
    resume: { type: Number, default: 0 },
    projects: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    coding: { type: Number, default: 0 },
    aptitude: { type: Number, default: 0 }
  },
  total: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ScoreHistory', scoreHistorySchema);
