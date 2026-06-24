const express = require('express');
const router = express.Router();
const Question = require('../models/Question');
const AptitudeAttempt = require('../models/AptitudeAttempt');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { calculateScore, saveScoreHistory } = require('../utils/scoreCalculator');

// Helper: Recompute score and save history
const recomputeUserScore = async (userId) => {
  const student = await User.findById(userId);
  if (student) {
    const result = await calculateScore(student);
    await saveScoreHistory(userId, result.breakdown, result.total);
    return result;
  }
};

// @desc    Get aptitude questions (without correctIndex to prevent cheating)
// @route   GET /api/aptitude/questions
// @access  Private
router.get('/questions', protect, async (req, res) => {
  try {
    const questions = await Question.find().select('-correctIndex');
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Submit quiz answers
// @route   POST /api/aptitude/submit
// @access  Private
router.post('/submit', protect, async (req, res) => {
  const { answers } = req.body; // answers: Array of { questionId, selectedIndex }

  try {
    if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: 'No answers submitted' });
    }

    // Get all questions from database to compare
    const questions = await Question.find();
    
    // Track stats
    const categories = ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation'];
    const catStats = {};
    categories.forEach(cat => {
      catStats[cat] = { correct: 0, total: 0 };
    });

    let overallCorrect = 0;
    let overallTotal = 0;

    answers.forEach(ans => {
      const question = questions.find(q => q._id.toString() === ans.questionId);
      if (question) {
        overallTotal++;
        catStats[question.category].total++;
        if (question.correctIndex === Number(ans.selectedIndex)) {
          overallCorrect++;
          catStats[question.category].correct++;
        }
      }
    });

    // Compute category percentage scores
    const categoryScores = {};
    categories.forEach(cat => {
      const stats = catStats[cat];
      // If no questions in this category were answered, check if there are any in the database
      if (stats.total > 0) {
        categoryScores[cat] = Math.round((stats.correct / stats.total) * 100);
      } else {
        categoryScores[cat] = 0; // Default to 0 if not attempted
      }
    });

    // Overall score = average of category scores
    const overallScore = Math.round(
      categories.reduce((acc, cat) => acc + categoryScores[cat], 0) / categories.length
    );

    // Save AptitudeAttempt
    const attempt = await AptitudeAttempt.create({
      userId: req.user._id,
      categoryScores,
      overallScore,
      takenAt: new Date()
    });

    // Recompute User Score
    const scores = await recomputeUserScore(req.user._id);

    res.status(201).json({
      message: 'Aptitude test evaluated successfully',
      attempt,
      scores
    });

  } catch (error) {
    console.error('Aptitude submit error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
