const express = require('express');
const router = express.Router();
const CommunicationAnswer = require('../models/CommunicationAnswer');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { calculateScore, saveScoreHistory } = require('../utils/scoreCalculator');

// Hardcoded HR prompts
const HR_PROMPTS = [
  'Tell me about yourself.',
  'What are your greatest strengths and weaknesses?',
  'Why should we hire you for this placement track?',
  'Describe a challenging project/academic situation you faced and how you overcame it.',
  'Where do you see yourself in five years?'
];

// Helper: Recompute score and save history
const recomputeUserScore = async (userId) => {
  const student = await User.findById(userId);
  if (student) {
    const result = await calculateScore(student);
    await saveScoreHistory(userId, result.breakdown, result.total);
    return result;
  }
};

// @desc    Get communication HR prompts
// @route   GET /api/communication/questions
// @access  Private
router.get('/questions', protect, async (req, res) => {
  res.json(HR_PROMPTS);
});

// @desc    Submit communication prompt response
// @route   POST /api/communication/submit
// @access  Private
router.post('/submit', protect, async (req, res) => {
  const { question, answerText } = req.body;

  try {
    if (!question || !answerText || answerText.trim() === '') {
      return res.status(400).json({ message: 'Question and answer text are required' });
    }

    const text = answerText.trim();
    const words = text.split(/\s+/).filter(w => w.length > 0);
    const wordCount = words.length;

    const feedback = [];
    let lengthScore = 0;
    let fillerScore = 20;
    let specificityScore = 0;
    let sentenceScore = 25;

    // 1. Length Check (Max 30 pts)
    if (wordCount >= 50 && wordCount <= 150) {
      lengthScore = 30;
    } else if (wordCount >= 30 && wordCount < 50) {
      lengthScore = 15;
      feedback.push('Your answer is a bit short and underdeveloped. Aim to describe your thoughts with more detail (50-150 words).');
    } else if (wordCount < 30) {
      lengthScore = 5;
      feedback.push('Your answer is too short. It does not provide enough background or context for a recruiter.');
    } else if (wordCount > 150 && wordCount <= 200) {
      lengthScore = 15;
      feedback.push('Your answer is slightly long/verbose. Try to summarize and keep it focused.');
    } else {
      lengthScore = 5;
      feedback.push('Your answer is very long and rambling. Recruiters prefer concise, structured elevator pitches.');
    }

    // 2. Filler-word Frequency Check (Max 20 pts)
    const fillerWords = ['um', 'basically', 'like', 'you know', 'actually', 'stuff', 'literally', 'okay'];
    const fillerMatches = [];
    words.forEach(word => {
      const cleanWord = word.toLowerCase().replace(/[^a-z]/g, '');
      if (fillerWords.includes(cleanWord)) {
        fillerMatches.push(cleanWord);
      }
    });

    const fillerCount = fillerMatches.length;
    const deduction = fillerCount * 4;
    fillerScore = Math.max(20 - deduction, 0);

    if (deduction > 0) {
      const uniqueFillers = [...new Set(fillerMatches)];
      feedback.push(`Contains filler words ("${uniqueFillers.join(', ')}") which reduces spoken/written clarity.`);
    }

    // 3. Specificity Heuristic Check (Max 25 pts)
    // - Check for numbers/metrics: +10 pts
    const numberRegex = /\d+/g;
    const hasNumbers = numberRegex.test(text);
    if (hasNumbers) {
      specificityScore += 10;
    } else {
      feedback.push('Lacks quantifiable details or metrics to back up claims (e.g. "improved by 20%", "team of 4").');
    }

    // - Check for concrete professional action words: +15 pts
    const concreteVerbs = /\b(project|team|skills|built|learned|achieved|developed|solved|responsible|managed|led|course|semester|code|database|hardware|implementation|solved)\b/i;
    const hasConcreteVerbs = concreteVerbs.test(text);
    if (hasConcreteVerbs) {
      specificityScore += 15;
    } else {
      feedback.push('Lacks concrete action verbs or project keywords; try utilizing words like "built", "implemented", or "achieved".');
    }

    // 4. Sentence Length Check (Max 25 pts)
    // Split by sentence delimiters
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const sentenceCount = sentences.length || 1;
    const avgSentenceLength = wordCount / sentenceCount;

    if (avgSentenceLength >= 8 && avgSentenceLength <= 20) {
      sentenceScore = 25;
    } else if (avgSentenceLength < 8) {
      sentenceScore = 15;
      feedback.push('Your sentences are very short and choppy. Try connecting thoughts with logical transitions (e.g., "therefore", "as a result").');
    } else if (avgSentenceLength > 20 && avgSentenceLength <= 30) {
      sentenceScore = 15;
      feedback.push('Your sentences are slightly long. Try splitting compound ideas into separate sentences.');
    } else {
      sentenceScore = 5;
      feedback.push('Your sentences are extremely long and run-on. Simplify the sentence structures to ensure clarity.');
    }

    // Total Score
    const totalScore = lengthScore + fillerScore + specificityScore + sentenceScore;
    const finalScore = Math.min(Math.max(totalScore, 0), 100);

    if (feedback.length === 0) {
      feedback.push('Excellent answer! Concise, quantitative, and well-structured.');
    }

    // Upsert response for this question (keep latest attempt)
    let commAns = await CommunicationAnswer.findOne({ userId: req.user._id, question });
    if (commAns) {
      commAns.answerText = text;
      commAns.score = finalScore;
      commAns.feedback = feedback;
      await commAns.save();
    } else {
      commAns = await CommunicationAnswer.create({
        userId: req.user._id,
        question,
        answerText: text,
        score: finalScore,
        feedback
      });
    }

    // Recompute User Score
    const scores = await recomputeUserScore(req.user._id);

    res.status(201).json({
      message: 'Communication answer evaluated successfully',
      answer: commAns,
      scores
    });

  } catch (error) {
    console.error('Communication submit error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
