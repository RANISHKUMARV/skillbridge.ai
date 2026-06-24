const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  minCgpa: {
    type: Number,
    required: true,
    default: 0
  },
  requiredSkills: [{
    name: { type: String, required: true },
    minLevel: { type: Number, min: 1, max: 5, default: 3 }
  }],
  departments: {
    type: [String],
    default: [] // e.g. ['CSE', 'ECE']
  },
  description: {
    type: String,
    default: ''
  }
});

module.exports = mongoose.model('Company', companySchema);
