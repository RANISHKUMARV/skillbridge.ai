const mongoose = require('mongoose');

const communicationAnswerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  question: {
    type: String,
    required: true
  },
  answerText: {
    type: String,
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  feedback: {
    type: [String],
    default: []
  }
});

module.exports = mongoose.model('CommunicationAnswer', communicationAnswerSchema);
