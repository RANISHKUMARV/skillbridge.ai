const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  },
  department: {
    type: String, // 'CSE', 'ECE', 'Mechanical', etc.
    required: function() { return this.role === 'student'; }
  },
  year: {
    type: Number, // 1, 2, 3, 4
    required: function() { return this.role === 'student'; }
  },
  cgpa: {
    type: Number, // e.g. 8.5
    default: 0
  },
  domainTrack: {
    type: String,
    enum: ['Software/IT', 'Core/Hardware'],
    required: function() { return this.role === 'student'; }
  },
  githubUsername: {
    type: String,
    default: ''
  },
  githubRepoCount: {
    type: Number,
    default: 0
  },
  githubLanguages: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compare password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
