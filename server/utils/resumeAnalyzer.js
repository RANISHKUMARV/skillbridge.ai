/**
 * Deterministic Resume Rule Engine
 */

const analyzeResume = (text, studentSkills = [], masterSkills = []) => {
  const suggestions = [];
  const sectionScores = {
    sections: 0,
    length: 0,
    quantifiable: 0,
    skillsOverlap: 0,
    contact: 0,
    atsFlags: 10,
    bullets: 0
  };

  if (!text) {
    return {
      score: 0,
      sectionScores,
      suggestions: ['No resume text provided. Please upload a valid PDF.']
    };
  }

  // Normalize text
  const cleanText = text.replace(/\s+/g, ' ');
  const lowercaseText = text.toLowerCase();

  // 1. Section Detection (Max 30 pts)
  const sectionsToCheck = [
    { name: 'Contact', regex: /(contact|email|phone|address|linkedin|github)/i },
    { name: 'Education', regex: /(education|qualification|academic|school|college|university)/i },
    { name: 'Skills', regex: /(skills|technical skills|technologies|expertise|proficiencies)/i },
    { name: 'Projects', regex: /(projects|academic projects|key projects)/i },
    { name: 'Certifications', regex: /(certifications|certificates|courses|credentials)/i },
    { name: 'Achievements/Experience', regex: /(experience|work experience|employment|history|achievements|honors)/i }
  ];

  let detectedSectionsCount = 0;
  sectionsToCheck.forEach(section => {
    if (section.regex.test(lowercaseText)) {
      detectedSectionsCount++;
    } else {
      suggestions.push(`Add a clear "${section.name}" section to structure your resume for applicant tracking systems.`);
    }
  });
  sectionScores.sections = detectedSectionsCount * 5; // Max 30

  // 2. Length Check (Max 10 pts)
  const words = text.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = words.length;
  if (wordCount >= 350 && wordCount <= 800) {
    sectionScores.length = 10;
  } else if (wordCount < 350) {
    sectionScores.length = 5;
    suggestions.push(`Your resume has only ${wordCount} words (ideal: 350-800). Expand your descriptions, especially regarding projects and technical achievements.`);
  } else {
    sectionScores.length = 5;
    suggestions.push(`Your resume is very long (${wordCount} words; ideal: 350-800). Condense explanations to prevent critical information from being buried.`);
  }

  // 3. Quantifiable Achievements (Max 15 pts)
  // Look for action verbs followed by a number/percentage in close proximity
  const actionVerbRegex = /(improved|reduced|built|increased|developed|implemented|delivered|led|managed|achieved|designed|created|optimized|saved|won|scaled)\b.{1,50}?\b(\d+%|\d+)/gi;
  const matches = lowercaseText.match(actionVerbRegex) || [];
  const quantifiableCount = matches.length;
  sectionScores.quantifiable = Math.min(quantifiableCount * 3, 15);
  if (sectionScores.quantifiable < 15) {
    suggestions.push('Include more quantifiable achievements in your project descriptions (e.g., "improved page load speed by 35%" or "managed a team of 4").');
  }

  // 4. Skill Keyword Overlap (Max 15 pts)
  if (studentSkills.length > 0) {
    let matchedSkillsCount = 0;
    studentSkills.forEach(skillName => {
      // Use regex with word boundaries for exact match, case insensitive
      const escSkill = skillName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
      const skillRegex = new RegExp(`\\b${escSkill}\\b`, 'i');
      if (skillRegex.test(lowercaseText)) {
        matchedSkillsCount++;
      }
    });
    const overlapRatio = matchedSkillsCount / studentSkills.length;
    sectionScores.skillsOverlap = Math.round(overlapRatio * 15);
    
    if (matchedSkillsCount < studentSkills.length) {
      const missingSkills = studentSkills.filter(s => {
        const escSkill = s.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
        return !new RegExp(`\\b${escSkill}\\b`, 'i').test(lowercaseText);
      });
      suggestions.push(`Mention your declared skills like "${missingSkills.slice(0, 3).join(', ')}" explicitly in the text of your resume.`);
    }
  } else {
    sectionScores.skillsOverlap = 0;
    suggestions.push('No skills declared on your profile. Update your skills to evaluate resume alignment.');
  }

  // 5. Contact Info Validity (Max 10 pts)
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
  const phoneRegex = /(\b\d{10}\b|\b\d{3}[-.]?\d{3}[-.]?\d{4}\b)/i;

  const hasEmail = emailRegex.test(lowercaseText);
  const hasPhone = phoneRegex.test(lowercaseText);

  if (hasEmail) sectionScores.contact += 5;
  else suggestions.push('A valid email address was not detected. Ensure your email is clearly visible.');

  if (hasPhone) sectionScores.contact += 5;
  else suggestions.push('A valid contact phone number was not detected. Ensure your phone number is listed.');

  // 6. ATS Red Flags (Max 10 pts)
  // Deduct 3 points for each flag
  let flagsCount = 0;
  const redFlags = [
    { name: 'marital status', regex: /(marital status|married|single|divorced)/i },
    { name: 'religion', regex: /(religion|religious|sect)/i },
    { name: 'personal photos', regex: /(photo|picture|photograph) (included|required|attached)/i }, // basic check
    { name: 'personal details', regex: /(birth date|date of birth|dob|age:|gender:|nationality:)/i },
    { name: 'references references', regex: /references available upon request/i }
  ];

  redFlags.forEach(flag => {
    if (flag.regex.test(lowercaseText)) {
      flagsCount++;
      suggestions.push(`Remove references to personal properties like "${flag.name}" to keep the resume professional and ATS-friendly.`);
    }
  });
  sectionScores.atsFlags = Math.max(10 - flagsCount * 3, 0);

  // 7. Bullet Structure (Max 10 pts)
  // Split into lines and check for bullets
  const lines = text.split('\n');
  let bulletLinesCount = 0;
  lines.forEach(line => {
    if (/^\s*[-•*+]\s+/.test(line)) {
      bulletLinesCount++;
    }
  });

  if (bulletLinesCount >= 5) {
    sectionScores.bullets = 10;
  } else if (bulletLinesCount > 0) {
    sectionScores.bullets = 5;
    suggestions.push('Format your project tasks and work experience with more bullets (aim for at least 5) to improve structural readability.');
  } else {
    sectionScores.bullets = 0;
    suggestions.push('Avoid dense paragraphs. Present project descriptions and experiences using bullet points for better visual parsing.');
  }

  // Combine scores
  const totalScore = 
    sectionScores.sections +
    sectionScores.length +
    sectionScores.quantifiable +
    sectionScores.skillsOverlap +
    sectionScores.contact +
    sectionScores.atsFlags +
    sectionScores.bullets;

  return {
    score: Math.min(totalScore, 100),
    sectionScores,
    suggestions
  };
};

module.exports = { analyzeResume };
