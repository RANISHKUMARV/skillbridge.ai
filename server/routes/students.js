const express = require('express');
const router = express.Router();
const multer = require('multer');
const pdfParse = require('pdf-parse');
const axios = require('axios');

const User = require('../models/User');
const Skill = require('../models/Skill');
const Project = require('../models/Project');
const Certification = require('../models/Certification');
const Resume = require('../models/Resume');
const ScoreHistory = require('../models/ScoreHistory');

const { protect } = require('../middleware/auth');
const { analyzeResume } = require('../utils/resumeAnalyzer');
const { calculateScore, saveScoreHistory } = require('../utils/scoreCalculator');
const masterSkills = require('../utils/masterSkills');

// Setup multer in-memory upload for resume
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Helper: Recompute score and save history
const recomputeUserScore = async (user) => {
  const result = await calculateScore(user);
  await saveScoreHistory(user._id, result.breakdown, result.total);
  return result;
};

// @desc    Get student profile detail
// @route   GET /api/students/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id).select('-passwordHash');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const skills = await Skill.find({ userId: req.params.id });
    const projects = await Project.find({ userId: req.params.id });
    const certifications = await Certification.find({ userId: req.params.id });
    const resume = await Resume.findOne({ userId: req.params.id });

    res.json({
      profile: student,
      skills,
      projects,
      certifications,
      resume: resume ? {
        score: resume.score,
        sectionScores: resume.sectionScores,
        suggestions: resume.suggestions,
        uploadedAt: resume.uploadedAt
      } : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update student profile details
// @route   PUT /api/students/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Update fields
    student.name = req.body.name || student.name;
    student.email = req.body.email || student.email;
    student.department = req.body.department || student.department;
    student.year = req.body.year || student.year;
    student.cgpa = req.body.cgpa !== undefined ? Number(req.body.cgpa) : student.cgpa;
    student.domainTrack = req.body.domainTrack || student.domainTrack;

    // Check if GitHub username is updated
    const isNewGithub = req.body.githubUsername !== undefined && req.body.githubUsername !== student.githubUsername;
    student.githubUsername = req.body.githubUsername !== undefined ? req.body.githubUsername : student.githubUsername;

    // If GitHub username changed, reset cached metrics (will sync on next demand or profile save)
    if (isNewGithub) {
      student.githubRepoCount = 0;
      student.githubLanguages = [];
    }

    await student.save();

    // Recompute score
    const scores = await recomputeUserScore(student);

    res.json({
      message: 'Profile updated successfully',
      profile: student,
      scores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add/Update student skills
// @route   POST /api/students/:id/skills
// @access  Private
router.post('/:id/skills', protect, async (req, res) => {
  const { skills } = req.body; // skills: Array of { name, level }

  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Delete existing self-declared skills
    await Skill.deleteMany({ userId: req.params.id, source: 'self' });

    // Insert new skills
    const skillDocs = skills.map(s => ({
      userId: req.params.id,
      name: s.name,
      level: Number(s.level),
      source: 'self'
    }));

    await Skill.insertMany(skillDocs);

    // Recompute score
    const scores = await recomputeUserScore(student);

    res.json({
      message: 'Skills updated successfully',
      skills: await Skill.find({ userId: req.params.id }),
      scores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add student project
// @route   POST /api/students/:id/projects
// @access  Private
router.post('/:id/projects', protect, async (req, res) => {
  const { title, description, techStack, link } = req.body;

  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const project = await Project.create({
      userId: req.params.id,
      title,
      description,
      techStack: Array.isArray(techStack) ? techStack : techStack.split(',').map(s => s.trim()),
      link
    });

    // Recompute score
    const scores = await recomputeUserScore(student);

    res.status(201).json({
      message: 'Project added successfully',
      project,
      scores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete student project
// @route   DELETE /api/students/:id/projects/:projectId
// @access  Private
router.delete('/:id/projects/:projectId', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await Project.findOneAndDelete({ _id: req.params.projectId, userId: req.params.id });

    // Recompute score
    const scores = await recomputeUserScore(student);

    res.json({
      message: 'Project deleted successfully',
      scores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add student certification
// @route   POST /api/students/:id/certifications
// @access  Private
router.post('/:id/certifications', protect, async (req, res) => {
  const { name, issuer, link } = req.body;

  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const cert = await Certification.create({
      userId: req.params.id,
      name,
      issuer,
      link
    });

    // Recompute score
    const scores = await recomputeUserScore(student);

    res.status(201).json({
      message: 'Certification added successfully',
      certification: cert,
      scores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete student certification
// @route   DELETE /api/students/:id/certifications/:certId
// @access  Private
router.delete('/:id/certifications/:certId', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    await Certification.findOneAndDelete({ _id: req.params.certId, userId: req.params.id });

    // Recompute score
    const scores = await recomputeUserScore(student);

    res.json({
      message: 'Certification deleted successfully',
      scores
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Upload & Analyze Resume
// @route   POST /api/students/:id/resume
// @access  Private
router.post('/:id/resume', protect, upload.single('resume'), async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No resume PDF file uploaded' });
    }

    // Parse PDF
    const pdfData = await pdfParse(req.file.buffer);
    const rawText = pdfData.text || '';

    // Fetch user skills to check overlap
    const skills = await Skill.find({ userId: req.params.id });
    const skillNames = skills.map(s => s.name);

    // Analyze
    const analysis = analyzeResume(rawText, skillNames);

    // Save to Database
    let resume = await Resume.findOne({ userId: req.params.id });
    if (resume) {
      resume.fileUrl = `uploads/${student._id}_resume.pdf`;
      resume.rawText = rawText;
      resume.score = analysis.score;
      resume.sectionScores = analysis.sectionScores;
      resume.suggestions = analysis.suggestions;
      resume.uploadedAt = new Date();
      await resume.save();
    } else {
      resume = await Resume.create({
        userId: req.params.id,
        fileUrl: `uploads/${student._id}_resume.pdf`,
        rawText,
        score: analysis.score,
        sectionScores: analysis.sectionScores,
        suggestions: analysis.suggestions
      });
    }

    // Recompute composite score
    const scores = await recomputeUserScore(student);

    res.json({
      message: 'Resume analyzed successfully',
      resume: {
        score: resume.score,
        sectionScores: resume.sectionScores,
        suggestions: resume.suggestions,
        uploadedAt: resume.uploadedAt
      },
      scores
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get student resume details
// @route   GET /api/students/:id/resume
// @access  Private
router.get('/:id/resume', protect, async (req, res) => {
  try {
    const resume = await Resume.findOne({ userId: req.params.id });
    if (!resume) {
      return res.status(404).json({ message: 'No resume found for this student' });
    }
    res.json(resume);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get student current score details
// @route   GET /api/students/:id/score
// @access  Private
router.get('/:id/score', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const scores = await calculateScore(student);
    res.json(scores);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get student score history
// @route   GET /api/students/:id/score-history
// @access  Private
router.get('/:id/score-history', protect, async (req, res) => {
  try {
    const history = await ScoreHistory.find({ userId: req.params.id }).sort({ date: 1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Sync GitHub Repos & Languages
// @route   POST /api/students/:id/github-sync
// @access  Private
router.post('/:id/github-sync', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!student.githubUsername) {
      return res.status(400).json({ message: 'No GitHub username linked to this profile' });
    }

    // Call GitHub public REST API
    try {
      const response = await axios.get(`https://api.github.com/users/${student.githubUsername}/repos`, {
        headers: { 'User-Agent': 'SkillBridge-AI-App' }
      });
      
      const repos = response.data;
      const repoCount = repos.length;
      
      // Extract unique languages
      const languagesMap = {};
      repos.forEach(repo => {
        if (repo.language) {
          languagesMap[repo.language] = true;
        }
      });
      const languages = Object.keys(languagesMap);

      // Save to student record
      student.githubRepoCount = repoCount;
      student.githubLanguages = languages;
      await student.save();

      // Recompute scores
      const scores = await recomputeUserScore(student);

      res.json({
        message: 'GitHub sync complete!',
        githubRepoCount: repoCount,
        githubLanguages: languages,
        scores
      });

    } catch (githubErr) {
      console.error('GitHub API error:', githubErr.message);
      return res.status(400).json({ 
        message: `Could not retrieve data from GitHub. Please check if username is valid. Error: ${githubErr.message}` 
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Hardcoded Resource Map for weaknesses
const resourceMap = {
  technical: [
    { title: "Review core engineering/CS domain principles", resourceName: "NPTEL Online", resourceUrl: "https://nptel.ac.in" },
    { title: "Study official guides and language reference pages", resourceName: "MDN Web Docs", resourceUrl: "https://developer.mozilla.org" },
    { title: "Take a core mock technical test on domain trivia", resourceName: "GeeksforGeeks", resourceUrl: "https://www.geeksforgeeks.org" }
  ],
  resume: [
    { title: "Structure sections using professional layouts", resourceName: "Novoresume Templates", resourceUrl: "https://novoresume.com" },
    { title: "Check word count and section coverage headers", resourceName: "ResumeWorded", resourceUrl: "https://resumeworked.com" },
    { title: "Revamp details into concise bullet point formats", resourceName: "Kickresume Guides", resourceUrl: "https://www.kickresume.com" }
  ],
  projects: [
    { title: "Pick a hardware or software mini-project topic", resourceName: "freeCodeCamp Projects", resourceUrl: "https://www.freecodecamp.org" },
    { title: "Develop core features and save to a Git repository", resourceName: "GitHub Guides", resourceUrl: "https://github.com" },
    { title: "Draft descriptive readmes highlighting stack and outcomes", resourceName: "GitHub Readme Guide", resourceUrl: "https://github.com" }
  ],
  communication: [
    { title: "Draft responses to top behavioral HR prompts", resourceName: "Toastmasters Tips", resourceUrl: "https://www.toastmasters.org" },
    { title: "Review patterns to reduce verbal filler words", resourceName: "Coursera Career Communication", resourceUrl: "https://www.coursera.org" },
    { title: "Record mock answers to self-evaluate clarity", resourceName: "Toastmasters Speaking Guides", resourceUrl: "https://www.toastmasters.org" }
  ],
  coding: [
    { title: "Complete beginner coding puzzles and arrays", resourceName: "LeetCode Prep", resourceUrl: "https://leetcode.com" },
    { title: "Study data structure concepts and sorting complexity", resourceName: "GeeksforGeeks DSA", resourceUrl: "https://www.geeksforgeeks.org" },
    { title: "Simulate a mock coding assessment under time constraints", resourceName: "HackerRank Coding", resourceUrl: "https://www.hackerrank.com" }
  ],
  aptitude: [
    { title: "Solve practice logic and quant equation sheets", resourceName: "IndiaBIX Aptitude", resourceUrl: "https://www.indiabix.com" },
    { title: "Complete diagram reasoning and verbal matching items", resourceName: "GeeksforGeeks Puzzles", resourceUrl: "https://www.geeksforgeeks.org" },
    { title: "Take a mock full-length timed aptitude simulation", resourceName: "IndiaBIX Prep", resourceUrl: "https://www.indiabix.com" }
  ]
};

// @desc    Get or generate a personalized 4-week learning roadmap
// @route   GET /api/students/:id/roadmap
// @access  Private
router.get('/:id/roadmap', protect, async (req, res) => {
  const Roadmap = require('../models/Roadmap');

  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Check if roadmap is already cached
    let roadmap = await Roadmap.findOne({ userId: req.params.id });
    if (roadmap) {
      return res.json(roadmap);
    }

    // Generate new roadmap
    // Find weaknesses
    const scores = await calculateScore(student);
    const breakdown = scores.breakdown;

    // Convert breakdown to sortable array
    const categories = Object.keys(breakdown).map(key => ({
      name: key,
      score: breakdown[key]
    }));

    // Sort categories ascending (lowest scores first)
    categories.sort((a, b) => a.score - b.score);

    // Pick top 2 weakest categories
    const weakCats = categories.slice(0, 2).map(c => c.name);

    // Generate 4-week structure
    // Week 1: foundational review
    // Week 2: topic-wise practice
    // Week 3: intermediate challenges
    // Week 4: mock practice / optimization
    const weeks = [];

    for (let weekNum = 1; weekNum <= 4; weekNum++) {
      const tasks = [];

      weakCats.forEach(cat => {
        const catResources = resourceMap[cat] || resourceMap.technical;
        // Map week number to resource task index (0 for Week 1, 1 for Week 2, 2 for Week 3)
        // Week 4 gets a combined practice prompt
        if (weekNum <= 3) {
          const resIndex = weekNum - 1;
          tasks.push({
            title: `[${cat.toUpperCase()}] ${catResources[resIndex].title}`,
            resourceName: catResources[resIndex].resourceName,
            resourceUrl: catResources[resIndex].resourceUrl
          });
        } else {
          tasks.push({
            title: `[${cat.toUpperCase()}] Complete timed final mock practice and review all previous corrections`,
            resourceName: catResources[1].resourceName,
            resourceUrl: catResources[1].resourceUrl
          });
        }
      });

      weeks.push({
        weekNumber: weekNum,
        tasks
      });
    }

    // Save to Database
    roadmap = await Roadmap.create({
      userId: req.params.id,
      weeks,
      generatedAt: new Date()
    });

    res.json(roadmap);
  } catch (error) {
    console.error('Roadmap generation error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
