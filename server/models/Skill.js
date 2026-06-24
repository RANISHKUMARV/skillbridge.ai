const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  level: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  source: {
    type: String,
    enum: ['self', 'github'],
    default: 'self'
  }
});

module.exports = mongoose.model('Skill', skillSchema);
