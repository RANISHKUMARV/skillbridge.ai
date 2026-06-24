const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Skill = require('../models/Skill');
const ScoreHistory = require('../models/ScoreHistory');
const Company = require('../models/Company');
const { protect, adminOnly } = require('../middleware/auth');
const { calculateScore } = require('../utils/scoreCalculator');
const masterSkills = require('../utils/masterSkills');

// Helper to categorize skills for the heatmap
const getSkillCategory = (skillName) => {
  const name = skillName.toLowerCase();
  
  if (['data structures & algorithms', 'python programming', 'java/c++ programming'].includes(name)) {
    return 'DSA/Coding';
  }
  if (['web development (react/node)', 'system design', 'git & version control'].includes(name)) {
    return 'Software/Web';
  }
  if (['database management (sql/nosql)', 'cloud computing (aws/gcp)', 'machine learning'].includes(name)) {
    return 'System/Cloud';
  }
  if (['vlsi design', 'embedded systems & microcontrollers', 'verilog/vhdl', 'digital electronics', 'matlab & simulink'].includes(name)) {
    return 'Hardware/VLSI';
  }
  return 'Mechanical/CAD'; // default grouping
};

// Helper: Evaluate student details with their latest scores
const getStudentDetails = async () => {
  const students = await User.find({ role: 'student' }).select('-passwordHash');
  const details = [];

  for (let s of students) {
    const scores = await calculateScore(s);
    details.push({
      _id: s._id,
      name: s.name,
      email: s.email,
      department: s.department,
      year: s.year,
      cgpa: s.cgpa,
      domainTrack: s.domainTrack,
      scores: scores.breakdown,
      totalScore: scores.total,
      readinessBand: scores.readinessLabel
    });
  }

  return details;
};

// @desc    Get aggregate stats for dashboard
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, adminOnly, async (req, res) => {
  try {
    const students = await getStudentDetails();
    if (students.length === 0) {
      return res.json({
        totalStudents: 0,
        averageScore: 0,
        scoreDistribution: [],
        departmentAverages: []
      });
    }

    // Average Score
    const totalSum = students.reduce((acc, s) => acc + s.totalScore, 0);
    const averageScore = Math.round(totalSum / students.length);

    // Score Distribution Histogram
    // Bands: 0-20, 21-40, 41-60, 61-80, 81-100
    const distribution = [
      { name: '0-20', count: 0 },
      { name: '21-40', count: 0 },
      { name: '41-60', count: 0 },
      { name: '61-80', count: 0 },
      { name: '81-100', count: 0 }
    ];

    students.forEach(s => {
      if (s.totalScore <= 20) distribution[0].count++;
      else if (s.totalScore <= 40) distribution[1].count++;
      else if (s.totalScore <= 60) distribution[2].count++;
      else if (s.totalScore <= 80) distribution[3].count++;
      else distribution[4].count++;
    });

    // Department-wise averages
    const deptData = {};
    students.forEach(s => {
      if (!deptData[s.department]) {
        deptData[s.department] = { sum: 0, count: 0 };
      }
      deptData[s.department].sum += s.totalScore;
      deptData[s.department].count++;
    });

    const departmentAverages = Object.keys(deptData).map(dept => ({
      department: dept,
      average: Math.round(deptData[dept].sum / deptData[dept].count),
      count: deptData[dept].count
    }));

    res.json({
      totalStudents: students.length,
      averageScore,
      scoreDistribution: distribution,
      departmentAverages
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get student table with filters
// @route   GET /api/admin/students
// @access  Private/Admin
router.get('/students', protect, adminOnly, async (req, res) => {
  const { department, year, readinessBand } = req.query;

  try {
    let students = await getStudentDetails();

    // Filter department
    if (department) {
      students = students.filter(s => s.department.toLowerCase() === department.toLowerCase());
    }

    // Filter year
    if (year) {
      students = students.filter(s => s.year === Number(year));
    }

    // Filter readiness band
    if (readinessBand) {
      students = students.filter(s => s.readinessBand.toLowerCase() === readinessBand.toLowerCase());
    }

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get Skill Gap Heatmap Grid
// @route   GET /api/admin/heatmap
// @access  Private/Admin
router.get('/heatmap', protect, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' });
    const departments = [...new Set(students.map(s => s.department))];
    const categories = ['DSA/Coding', 'Software/Web', 'System/Cloud', 'Hardware/VLSI', 'Mechanical/CAD'];

    const heatmap = [];

    for (let dept of departments) {
      const deptStudents = students.filter(s => s.department === dept);
      const studentIds = deptStudents.map(s => s._id);

      // Fetch all skills for these students
      const skills = await Skill.find({ userId: { $in: studentIds } });

      const deptRow = { department: dept };

      categories.forEach(cat => {
        // Find skills belonging to this category
        const catSkills = skills.filter(s => getSkillCategory(s.name) === cat);
        if (catSkills.length > 0) {
          const sum = catSkills.reduce((acc, s) => acc + s.level, 0);
          deptRow[cat] = Number((sum / catSkills.length).toFixed(2));
        } else {
          deptRow[cat] = 0; // Default to 0 if no student has registered a skill in this category
        }
      });

      heatmap.push(deptRow);
    }

    res.json(heatmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Export student readiness data as CSV
// @route   GET /api/admin/export
// @access  Private/Admin
router.get('/export', protect, adminOnly, async (req, res) => {
  try {
    const students = await getStudentDetails();

    // Build CSV Content
    let csv = 'Name,Email,Department,Year,CGPA,Domain Track,Technical Score,Resume Score,Projects Score,Communication Score,Coding Score,Aptitude Score,Placement Readiness Score,Readiness Band\n';

    students.forEach(s => {
      csv += `"${s.name}","${s.email}","${s.department}",${s.year},${s.cgpa},"${s.domainTrack}",${s.scores.technical},${s.scores.resume},${s.scores.projects},${s.scores.communication},${s.scores.coding},${s.scores.aptitude},${s.totalScore},"${s.readinessBand}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=student_readiness_report.csv');
    res.status(200).send(csv);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
