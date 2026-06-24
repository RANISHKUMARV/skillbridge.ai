const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  weeks: [{
    weekNumber: { type: Number, required: true },
    tasks: [{
      title: { type: String, required: true },
      resourceName: { type: String, required: true },
      resourceUrl: { type: String, required: true }
    }]
  }],
  generatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Roadmap', roadmapSchema);
