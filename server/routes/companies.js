const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const User = require('../models/User');
const Skill = require('../models/Skill');
const { protect, adminOnly } = require('../middleware/auth');
const masterSkills = require('../utils/masterSkills');

// Helper to check skill overlap (>= 70% of required skills present at required level)
const evaluateEligibility = (studentSkills, companyRequiredSkills) => {
  if (!companyRequiredSkills || companyRequiredSkills.length === 0) {
    return { eligible: true, overlapPercent: 100, missingSkills: [] };
  }

  let metCount = 0;
  const missingSkills = [];

  companyRequiredSkills.forEach(reqSkill => {
    const studentSkill = studentSkills.find(s => s.name.toLowerCase() === reqSkill.name.toLowerCase());
    if (studentSkill) {
      if (studentSkill.level >= reqSkill.minLevel) {
        metCount++;
      } else {
        missingSkills.push(`${reqSkill.name} (need level ${reqSkill.minLevel}, have level ${studentSkill.level})`);
      }
    } else {
      missingSkills.push(`${reqSkill.name} (need level ${reqSkill.minLevel}, have none)`);
    }
  });

  const overlapPercent = Math.round((metCount / companyRequiredSkills.length) * 100);
  const eligible = overlapPercent >= 70;

  return {
    eligible,
    overlapPercent,
    missingSkills
  };
};

// @desc    Get all companies
// @route   GET /api/companies
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const companies = await Company.find();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a company
// @route   POST /api/companies
// @access  Private/Admin
router.post('/', protect, adminOnly, async (req, res) => {
  const { name, minCgpa, requiredSkills, departments, description } = req.body;

  try {
    const company = await Company.create({
      name,
      minCgpa: Number(minCgpa),
      requiredSkills,
      departments,
      description
    });
    res.status(201).json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a company
// @route   PUT /api/companies/:id
// @access  Private/Admin
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    company.name = req.body.name || company.name;
    company.minCgpa = req.body.minCgpa !== undefined ? Number(req.body.minCgpa) : company.minCgpa;
    company.requiredSkills = req.body.requiredSkills || company.requiredSkills;
    company.departments = req.body.departments || company.departments;
    company.description = req.body.description || company.description;

    await company.save();
    res.json(company);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a company
// @route   DELETE /api/companies/:id
// @access  Private/Admin
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    await Company.deleteOne({ _id: req.params.id });
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Check student eligibility against all companies
// @route   GET /api/students/:id/eligibility
// @access  Private
router.get('/:id/eligibility', protect, async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const studentSkills = await Skill.find({ userId: req.params.id });
    const companies = await Company.find();

    const eligibilityResults = companies.map(company => {
      const missingCriteria = [];

      // 1. Check CGPA
      if (student.cgpa < company.minCgpa) {
        missingCriteria.push(`CGPA is too low (Requires: ${company.minCgpa}, Current: ${student.cgpa})`);
      }

      // 2. Check Department Match
      const depMatch = company.departments.some(
        d => d.toLowerCase() === student.department.toLowerCase()
      );
      if (!depMatch) {
        missingCriteria.push(`Department is not eligible (Requires: [${company.departments.join(', ')}], Current: ${student.department})`);
      }

      // 3. Check Skill Overlap
      const skillEval = evaluateEligibility(studentSkills, company.requiredSkills);
      if (!skillEval.eligible) {
        missingCriteria.push(`Skill match is insufficient (${skillEval.overlapPercent}% overlap; need >= 70%).`);
      }

      // Append specific missing skill names to criteria
      skillEval.missingSkills.forEach(ms => {
        missingCriteria.push(`Missing skill requirement: ${ms}`);
      });

      const isEligible = missingCriteria.length === 0;

      return {
        companyId: company._id,
        name: company.name,
        description: company.description,
        minCgpa: company.minCgpa,
        requiredSkills: company.requiredSkills,
        departments: company.departments,
        eligible: isEligible,
        missingCriteria,
        overlapPercent: skillEval.overlapPercent
      };
    });

    res.json(eligibilityResults);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Helper keyword rule mapping for JDs
const skillKeywordMapping = [
  { name: 'Data Structures & Algorithms', keywords: ['data structures', 'algorithms', 'dsa', 'sorting', 'binary tree', 'graphs', 'complexity'] },
  { name: 'Web Development (React/Node)', keywords: ['react', 'node', 'express', 'javascript', 'html', 'css', 'frontend', 'backend', 'web', 'fullstack', 'api'] },
  { name: 'Database Management (SQL/NoSQL)', keywords: ['sql', 'nosql', 'mongodb', 'mysql', 'database', 'postgres', 'query', 'queries', 'schema'] },
  { name: 'Python Programming', keywords: ['python', 'django', 'flask', 'pandas', 'numpy'] },
  { name: 'Java/C++ Programming', keywords: ['java', 'c++', 'cpp', 'oop', 'pointers', 'multithreading'] },
  { name: 'System Design', keywords: ['system design', 'scalability', 'microservices', 'load balancing', 'caching'] },
  { name: 'Cloud Computing (AWS/GCP)', keywords: ['aws', 'gcp', 'cloud', 'azure', 'docker', 'kubernetes', 'devops'] },
  { name: 'Machine Learning', keywords: ['machine learning', 'ml', 'nlp', 'ai', 'deep learning', 'tensorflow', 'pytorch', 'scikit'] },
  { name: 'Git & Version Control', keywords: ['git', 'github', 'version control', 'repository', 'commit', 'branch'] },
  { name: 'VLSI Design', keywords: ['vlsi', 'asic', 'fpga', 'layout', 'cmos', 'circuit design', 'analog'] },
  { name: 'Embedded Systems & Microcontrollers', keywords: ['embedded', 'microcontroller', 'arduino', 'stm32', 'microprocessor', 'rtos', 'uart', 'i2c'] },
  { name: 'Verilog/VHDL', keywords: ['verilog', 'vhdl', 'hdl', 'rtl', 'synthesis', 'simulation'] },
  { name: 'Digital Electronics', keywords: ['digital electronics', 'logic design', 'gates', 'boolean', 'multiplexer', 'flip flop'] },
  { name: 'Internet of Things (IoT)', keywords: ['iot', 'internet of things', 'sensors', 'actuators', 'mqtt', 'esp32'] },
  { name: 'MATLAB & Simulink', keywords: ['matlab', 'simulink', 'control systems', 'dsp'] },
  { name: 'CAD & SolidWorks', keywords: ['cad', 'solidworks', 'autocad', 'design software', 'mechanical design', '3d modeling'] },
  { name: 'Thermodynamics & Heat Transfer', keywords: ['thermodynamics', 'heat transfer', 'thermal', 'fluids', 'hvac'] },
  { name: 'Robotics & Automation', keywords: ['robotics', 'automation', 'plc', 'scada', 'ros', 'kinematics', 'servo'] }
];

// @desc    Match pasted job description against student skills
// @route   POST /api/jd-match
// @access  Private
router.post('/jd-match', protect, async (req, res) => {
  const { studentId, jobDescriptionText } = req.body;

  try {
    if (!jobDescriptionText || jobDescriptionText.trim() === '') {
      return res.status(400).json({ message: 'Job description text is required' });
    }

    const studentSkills = await Skill.find({ userId: studentId });

    // Clean and tokenize JD
    const jdTextLower = jobDescriptionText.toLowerCase();

    // Stopword list
    const stopwords = [
      'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'to', 'of', 'for', 
      'with', 'on', 'at', 'by', 'from', 'in', 'out', 'as', 'is', 'are', 'was', 'were', 
      'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'we', 'you', 
      'our', 'they', 'us', 'theirs', 'your', 'about', 'who', 'how', 'why', 'what'
    ];

    // Intersect using our helper keyword rules
    const extractedSkills = [];
    skillKeywordMapping.forEach(mapping => {
      // Check if any of the keywords are present in the JD
      const matchedKeyword = mapping.keywords.find(keyword => {
        // use regex check with word boundary to avoid partial matching (like matching "gcp" inside "gcpsomething")
        const regex = new RegExp(`\\b${keyword}\\b`, 'i');
        return regex.test(jdTextLower);
      });

      if (matchedKeyword) {
        extractedSkills.push(mapping.name);
      }
    });

    if (extractedSkills.length === 0) {
      return res.json({
        extractedSkills: [],
        overlapPercentage: 0,
        matchedSkills: [],
        missingSkills: [],
        message: 'Could not extract any engineering track skills from this job description. Try adding technical keywords.'
      });
    }

    // Compare with student's skills
    const matchedSkills = [];
    const missingSkills = [];

    extractedSkills.forEach(skillName => {
      const studentSkill = studentSkills.find(s => s.name.toLowerCase() === skillName.toLowerCase());
      if (studentSkill) {
        matchedSkills.push({ name: skillName, level: studentSkill.level });
      } else {
        missingSkills.push(skillName);
      }
    });

    const overlapPercentage = Math.round((matchedSkills.length / extractedSkills.length) * 100);

    res.json({
      extractedSkills,
      matchedSkills,
      missingSkills,
      overlapPercentage
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
