const Skill = require('../models/Skill');
const Project = require('../models/Project');
const Resume = require('../models/Resume');
const AptitudeAttempt = require('../models/AptitudeAttempt');
const CommunicationAnswer = require('../models/CommunicationAnswer');
const ScoreHistory = require('../models/ScoreHistory');
const masterSkills = require('./masterSkills');

const calculateScore = async (user) => {
  const userId = user._id;

  // 1. Fetch data
  const userSkills = await Skill.find({ userId });
  const projects = await Project.find({ userId });
  const resume = await Resume.findOne({ userId }).sort({ uploadedAt: -1 });
  const aptitudeAttempt = await AptitudeAttempt.findOne({ userId }).sort({ takenAt: -1 });
  const commAnswers = await CommunicationAnswer.find({ userId });

  // 2. Technical Skill Score (0-100)
  let technicalScore = 0;
  let githubBonus = 0;

  if (userSkills.length > 0) {
    let weightedSum = 0;
    let weightSum = 0;

    userSkills.forEach(us => {
      // Find skill in master dictionary
      const ms = masterSkills.find(m => m.name.toLowerCase() === us.name.toLowerCase());
      const importance = ms ? ms.importance : 3; // default importance to 3 if not found

      weightedSum += us.level * importance;
      weightSum += importance;

      // Count if source is github
      if (us.source === 'github') {
        githubBonus += 1.5; // GitHub verified skills bonus
      }
    });

    if (weightSum > 0) {
      const weightedAvg = weightedSum / weightSum;
      technicalScore = (weightedAvg / 5) * 100;
    }
  }

  // GitHub bonus calculation based on repo count and languages
  if (user.githubUsername) {
    const repoBonus = Math.min((user.githubRepoCount || 0) * 2, 6);
    const langBonus = Math.min((user.githubLanguages ? user.githubLanguages.length : 0) * 2, 4);
    githubBonus = repoBonus + langBonus;
    technicalScore = Math.min(technicalScore + githubBonus, 100);
  }

  technicalScore = Math.round(technicalScore);

  // 3. Resume Score (0-100)
  const resumeScore = resume ? Math.round(resume.score) : 0;

  // 4. Projects Score (0-100)
  // 0 projects: 0 pts, 1 project: 40 pts, 2+ projects: 70 pts
  // Plus: +15 pts per project (max 30 pts) if tech stack length > 0 and description has outcome verbs/metrics
  let projectsScore = 0;
  if (projects.length === 1) {
    projectsScore = 40;
  } else if (projects.length >= 2) {
    projectsScore = 70;
  }

  let descriptionBonus = 0;
  const outcomeRegex = /(improved|reduced|built|increased|developed|implemented|designed|created|optimized|saved|won|result|impact|%\b|\d+)/i;
  
  projects.forEach(p => {
    const hasTechStack = p.techStack && p.techStack.length > 0;
    const hasOutcome = outcomeRegex.test(p.description);
    if (hasTechStack && hasOutcome) {
      descriptionBonus += 15;
    }
  });

  projectsScore = Math.min(projectsScore + descriptionBonus, 100);

  // 5. Communication Score (0-100)
  let communicationScore = 0;
  if (commAnswers.length > 0) {
    const totalComm = commAnswers.reduce((acc, c) => acc + c.score, 0);
    communicationScore = Math.round(totalComm / commAnswers.length);
  }

  // 6. Coding Score (0-100)
  // Derived from rating of DSA/Coding self-rated levels, plus GitHub signal
  const codingSkillsList = ['data structures & algorithms', 'java/c++ programming', 'python programming'];
  const relevantSkills = userSkills.filter(s => codingSkillsList.includes(s.name.toLowerCase()));
  let codingBase = 0;

  if (relevantSkills.length > 0) {
    const sumLevels = relevantSkills.reduce((acc, s) => acc + s.level, 0);
    codingBase = (sumLevels / relevantSkills.length / 5) * 100;
  } else {
    // If no explicit coding skills declared, base it on general technical score
    codingBase = technicalScore * 0.4;
  }

  let codingBonus = user.githubUsername ? 10 : 0;
  const codingScore = Math.round(Math.min(codingBase + codingBonus, 100));

  // 7. Aptitude Score (0-100)
  const aptitudeScore = aptitudeAttempt ? Math.round(aptitudeAttempt.overallScore) : 0;

  // 8. Composite Placement Readiness Score
  // Technical Skills: 35%, Resume: 20%, Projects: 15%, Communication: 10%, Coding: 10%, Aptitude: 10%
  const compositeScore = Math.round(
    technicalScore * 0.35 +
    resumeScore * 0.20 +
    projectsScore * 0.15 +
    communicationScore * 0.10 +
    codingScore * 0.10 +
    aptitudeScore * 0.10
  );

  // Determine readiness label
  // Readiness bands:
  // >= 80%: Ready for Product Companies
  // 60-79%: Ready for Service Companies
  // < 60%: Needs Improvement
  let readinessLabel = 'Needs Improvement';
  if (compositeScore >= 80) {
    readinessLabel = 'Ready for Product Companies';
  } else if (compositeScore >= 60) {
    readinessLabel = 'Ready for Service Companies';
  }

  const breakdown = {
    technical: technicalScore,
    resume: resumeScore,
    projects: projectsScore,
    communication: communicationScore,
    coding: codingScore,
    aptitude: aptitudeScore
  };

  return {
    total: compositeScore,
    breakdown,
    readinessLabel,
    githubBonus
  };
};

const saveScoreHistory = async (userId, breakdown, total) => {
  try {
    const history = new ScoreHistory({
      userId,
      breakdown,
      total,
      date: new Date()
    });
    await history.save();
    return history;
  } catch (error) {
    console.error('Error saving score history:', error);
  }
};

module.exports = { calculateScore, saveScoreHistory };
