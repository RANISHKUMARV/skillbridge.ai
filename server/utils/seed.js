const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

const User = require('../models/User');
const Skill = require('../models/Skill');
const Project = require('../models/Project');
const Certification = require('../models/Certification');
const Resume = require('../models/Resume');
const Question = require('../models/Question');
const Company = require('../models/Company');
const ScoreHistory = require('../models/ScoreHistory');
const AptitudeAttempt = require('../models/AptitudeAttempt');
const CommunicationAnswer = require('../models/CommunicationAnswer');

const { calculateScore, saveScoreHistory } = require('./scoreCalculator');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedDB = async (shouldDisconnect = true) => {
  try {
    console.log('Clearing old collections for seeding...');
    await User.deleteMany({});
    await Skill.deleteMany({});
    await Project.deleteMany({});
    await Certification.deleteMany({});
    await Resume.deleteMany({});
    await Question.deleteMany({});
    await Company.deleteMany({});
    await ScoreHistory.deleteMany({});
    await AptitudeAttempt.deleteMany({});
    await CommunicationAnswer.deleteMany({});

    console.log('Collections cleared.');

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('Admin@123', salt);
    const studentPasswordHash = await bcrypt.hash('Student@123', salt);

    // 1. Create Admin
    console.log('Seeding admin account...');
    await User.create({
      name: 'Training & Placement Officer',
      email: 'admin@skillbridge.ai',
      passwordHash: adminPasswordHash,
      role: 'admin'
    });

    // 2. Create Students
    console.log('Seeding student accounts...');
    const studentsData = [
      {
        name: 'Arjun Mehta',
        email: 'arjun@gmail.com',
        passwordHash: studentPasswordHash,
        role: 'student',
        department: 'CSE',
        year: 4,
        cgpa: 8.9,
        domainTrack: 'Software/IT',
        githubUsername: 'arjun-dev-99',
        githubRepoCount: 8,
        githubLanguages: ['JavaScript', 'Python', 'C++']
      },
      {
        name: 'Priyanka Sen',
        email: 'priyanka@gmail.com',
        passwordHash: studentPasswordHash,
        role: 'student',
        department: 'ECE',
        year: 4,
        cgpa: 8.2,
        domainTrack: 'Core/Hardware',
        githubUsername: 'priyanka-ece',
        githubRepoCount: 4,
        githubLanguages: ['Verilog', 'C']
      },
      {
        name: 'Rahul Sharma',
        email: 'rahul@gmail.com',
        passwordHash: studentPasswordHash,
        role: 'student',
        department: 'Mechanical',
        year: 3,
        cgpa: 7.1,
        domainTrack: 'Core/Hardware',
        githubUsername: 'rahulmech',
        githubRepoCount: 1,
        githubLanguages: ['Python']
      },
      {
        name: 'Amit Patel',
        email: 'amit@gmail.com',
        passwordHash: studentPasswordHash,
        role: 'student',
        department: 'CSE',
        year: 3,
        cgpa: 6.4,
        domainTrack: 'Software/IT',
        githubUsername: '',
        githubRepoCount: 0,
        githubLanguages: []
      },
      {
        name: 'Sneha Rao',
        email: 'sneha@gmail.com',
        passwordHash: studentPasswordHash,
        role: 'student',
        department: 'ECE',
        year: 4,
        cgpa: 9.3,
        domainTrack: 'Core/Hardware',
        githubUsername: 'sneha-vlsi',
        githubRepoCount: 6,
        githubLanguages: ['Verilog', 'VHDL', 'Assembly']
      }
    ];

    const students = await User.insertMany(studentsData);
    console.log(`Seeded ${students.length} students.`);

    // 3. Seed Skills for Students
    console.log('Seeding skills...');
    const skillsData = [
      // Arjun (CSE)
      { userId: students[0]._id, name: 'Data Structures & Algorithms', level: 4, source: 'self' },
      { userId: students[0]._id, name: 'Web Development (React/Node)', level: 5, source: 'self' },
      { userId: students[0]._id, name: 'Database Management (SQL/NoSQL)', level: 4, source: 'self' },
      { userId: students[0]._id, name: 'Python Programming', level: 4, source: 'self' },
      
      // Priyanka (ECE)
      { userId: students[1]._id, name: 'Embedded Systems & Microcontrollers', level: 4, source: 'self' },
      { userId: students[1]._id, name: 'Verilog/VHDL', level: 4, source: 'self' },
      { userId: students[1]._id, name: 'Digital Electronics', level: 4, source: 'self' },
      
      // Rahul (Mechanical)
      { userId: students[2]._id, name: 'CAD & SolidWorks', level: 3, source: 'self' },
      { userId: students[2]._id, name: 'Thermodynamics & Heat Transfer', level: 4, source: 'self' },
      
      // Amit (CSE)
      { userId: students[3]._id, name: 'Data Structures & Algorithms', level: 2, source: 'self' },
      { userId: students[3]._id, name: 'Web Development (React/Node)', level: 2, source: 'self' },
      
      // Sneha (ECE)
      { userId: students[4]._id, name: 'VLSI Design', level: 5, source: 'self' },
      { userId: students[4]._id, name: 'Verilog/VHDL', level: 5, source: 'self' },
      { userId: students[4]._id, name: 'Digital Electronics', level: 5, source: 'self' },
      { userId: students[4]._id, name: 'Embedded Systems & Microcontrollers', level: 4, source: 'self' }
    ];
    await Skill.insertMany(skillsData);

    // 4. Seed Projects for Students
    console.log('Seeding projects...');
    const projectsData = [
      // Arjun
      {
        userId: students[0]._id,
        title: 'E-Commerce Platform Backend',
        description: 'Developed scalable Node.js microservices for shopping operations. Achieved 25% decrease in request latencies.',
        techStack: ['Node.js', 'Express', 'MongoDB'],
        link: 'https://github.com/arjun-dev-99/e-comm'
      },
      {
        userId: students[0]._id,
        title: 'Collaborative Code Editor',
        description: 'Built a real-time web editor for dual developers. Managed multi-user synchronization with Socket.io.',
        techStack: ['React', 'Socket.io', 'Express'],
        link: 'https://github.com/arjun-dev-99/editor'
      },

      // Priyanka
      {
        userId: students[1]._id,
        title: 'Smart Home Automation Node',
        description: 'Programmed ESP32 nodes to communicate thermostat alerts. Reduced power consumption metrics by 15%.',
        techStack: ['ESP32', 'C++', 'MQTT'],
        link: ''
      },

      // Rahul
      {
        userId: students[2]._id,
        title: 'Heat Exchanger Optimization Layout',
        description: 'Designed CAD schematics for heat flow in commercial cooling. Verified fluid behavior models.',
        techStack: ['SolidWorks', 'MATLAB'],
        link: ''
      },

      // Amit
      {
        userId: students[3]._id,
        title: 'Simple Portfolio Site',
        description: 'Created basic webpage showing standard details.',
        techStack: ['HTML', 'CSS'],
        link: ''
      },

      // Sneha
      {
        userId: students[4]._id,
        title: 'High-Speed 8-Bit ALU Circuit',
        description: 'Simulated layout gates in Verilog. Achieved 400MHz clock frequency under post-layout conditions.',
        techStack: ['Verilog', 'ModelSim'],
        link: 'https://github.com/sneha-vlsi/alu'
      }
    ];
    await Project.insertMany(projectsData);

    // 5. Seed Certifications
    console.log('Seeding certifications...');
    const certificationsData = [
      { userId: students[0]._id, name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', link: '' },
      { userId: students[4]._id, name: 'Certified VLSI Engineer', issuer: 'Cadence Design Systems', link: '' }
    ];
    await Certification.insertMany(certificationsData);

    // 6. Seed Resume Records (dummy scores)
    console.log('Seeding resumes...');
    await Resume.create({
      userId: students[0]._id,
      fileUrl: `uploads/${students[0]._id}_resume.pdf`,
      rawText: 'Arjun Mehta Software Engineer arjun@gmail.com phone 9876543210 Education B.Tech CSE CGPA 8.9 Skills Data Structures Algorithms Web Development React Node Python SQL Projects E-Commerce Platform backend Node.js Express MongoDB built improved decreased by 25% Certifications AWS Cloud Achievements first place hackathon bullets - designed - managed - updated',
      score: 85,
      sectionScores: { sections: 30, length: 10, quantifiable: 12, skillsOverlap: 13, contact: 10, atsFlags: 10, bullets: 10 },
      suggestions: ['Add links to your public project repositories.', 'Consider expanding on cloud-specific system design patterns.']
    });

    await Resume.create({
      userId: students[4]._id,
      fileUrl: `uploads/${students[4]._id}_resume.pdf`,
      rawText: 'Sneha Rao VLSI Circuit Architect sneha@gmail.com 9988776655 Education B.Tech ECE CGPA 9.3 Skills VLSI Design Verilog VHDL Digital Electronics Embedded Systems Projects High-Speed ALU Circuit ModelSim simulated achieved 400MHz Certifications Certified VLSI Engineer bullets * designed * simulated * tested * debugged',
      score: 92,
      sectionScores: { sections: 30, length: 10, quantifiable: 15, skillsOverlap: 12, contact: 10, atsFlags: 10, bullets: 10 },
      suggestions: ['No major improvements needed. Outstanding resume template.']
    });

    // 7. Seed Aptitude Questions
    console.log('Seeding aptitude questions...');
    const questionsData = [
      // Quant
      {
        category: 'Quantitative Aptitude',
        text: 'If a train runs at 60 km/hr, how many meters does it travel in 18 seconds?',
        options: ['200 meters', '250 meters', '300 meters', '350 meters'],
        correctIndex: 2
      },
      {
        category: 'Quantitative Aptitude',
        text: 'A sum of money doubles itself at simple interest in 8 years. What is the rate of interest?',
        options: ['10%', '12.5%', '15%', '18%'],
        correctIndex: 1
      },
      {
        category: 'Quantitative Aptitude',
        text: 'Find the average of the first 40 natural numbers.',
        options: ['20.5', '20.0', '21.5', '21.0'],
        correctIndex: 0
      },
      {
        category: 'Quantitative Aptitude',
        text: 'Solve: 15% of 160 + 24% of 50 = ?',
        options: ['30', '32', '36', '40'],
        correctIndex: 2
      },
      {
        category: 'Quantitative Aptitude',
        text: 'A shopkeeper sells an article for $240 at a 20% loss. What is the cost price?',
        options: ['$260', '$280', '$290', '$300'],
        correctIndex: 3
      },

      // Logical Reasoning
      {
        category: 'Logical Reasoning',
        text: 'Look at this series: 2, 1, 1/2, 1/4, ... What number should come next?',
        options: ['1/3', '1/8', '2/8', '1/16'],
        correctIndex: 1
      },
      {
        category: 'Logical Reasoning',
        text: 'Which word does not belong with the others?',
        options: ['Parsley', 'Basil', 'Dill', 'Mayonnaise'],
        correctIndex: 3
      },
      {
        category: 'Logical Reasoning',
        text: "Pointing to a photograph, a man said, 'I have no brother or sister but that man's father is my father's son.' Whose photograph was it?",
        options: ["His son's", "His father's", "His nephew's", "His own"],
        correctIndex: 0
      },
      {
        category: 'Logical Reasoning',
        text: 'If LIGHT is coded as MJHIT, how is DARK coded?',
        options: ['EASL', 'EBSK', 'EBSL', 'ECSL'],
        correctIndex: 2
      },
      {
        category: 'Logical Reasoning',
        text: 'If A + B means A is the brother of B; A - B means A is the sister of B; what does P + Q - R mean?',
        options: ['P is the sister of R', 'P is the brother of R', 'P is the cousin of R', 'P is the uncle of R'],
        correctIndex: 1
      },

      // Verbal Ability
      {
        category: 'Verbal Ability',
        text: 'Choose the word which is most nearly opposite in meaning to ENORMOUS.',
        options: ['Soft', 'Average', 'Tiny', 'Weak'],
        correctIndex: 2
      },
      {
        category: 'Verbal Ability',
        text: 'Complete the sentence: The candidate was so ______ that the interview panel was highly impressed.',
        options: ['Articulate', 'Hesitant', 'Loud', 'Verbose'],
        correctIndex: 0
      },
      {
        category: 'Verbal Ability',
        text: 'Find the synonym of COMPASSIONATE.',
        options: ['Hostile', 'Empathetic', 'Apathetic', 'Indifferent'],
        correctIndex: 1
      },
      {
        category: 'Verbal Ability',
        text: "Identify the grammatical error in the following: 'Each of the students have completed their assignments.'",
        options: ["'Each of'", "'have completed'", "'their assignments'", "No error"],
        correctIndex: 1
      },
      {
        category: 'Verbal Ability',
        text: 'Select the correct spelling.',
        options: ['Accomodation', 'Accommodation', 'Acomodation', 'Accommodatione'],
        correctIndex: 1
      },

      // Data Interpretation
      {
        category: 'Data Interpretation',
        text: 'A company spends 20% on R&D, 30% on salaries, and 50% on operations. If the total budget is $100,000, how much is spent on salaries?',
        options: ['$20,000', '$25,000', '$30,000', '$50,000'],
        correctIndex: 2
      },
      {
        category: 'Data Interpretation',
        text: "In a pie chart representing student grades, 90 degrees represents 'A' grade. What percentage of students got an 'A' grade?",
        options: ['25%', '30%', '33.3%', '50%'],
        correctIndex: 0
      },
      {
        category: 'Data Interpretation',
        text: 'Year-wise production (in tons): 2021: 100, 2022: 120, 2023: 150. What is the percentage increase in production from 2021 to 2023?',
        options: ['20%', '30%', '40%', '50%'],
        correctIndex: 3
      },
      {
        category: 'Data Interpretation',
        text: 'In a bar graph showing quarterly sales: Q1: 40K, Q2: 60K, Q3: 50K, Q4: 80K. What is the average sales per quarter?',
        options: ['55K', '57.5K', '60K', '62.5K'],
        correctIndex: 1
      },
      {
        category: 'Data Interpretation',
        text: 'The ratio of male to female employees is 3:2. If there are 120 employees in total, how many are female?',
        options: ['48', '60', '72', '80'],
        correctIndex: 0
      }
    ];
    await Question.insertMany(questionsData);

    // 8. Seed Aptitude Quiz Attempts for students
    console.log('Seeding student aptitude attempts...');
    await AptitudeAttempt.create({
      userId: students[0]._id,
      categoryScores: {
        'Quantitative Aptitude': 80,
        'Logical Reasoning': 100,
        'Verbal Ability': 80,
        'Data Interpretation': 80
      },
      overallScore: 85,
      takenAt: new Date(Date.now() - 3600000 * 24 * 5)
    });

    await AptitudeAttempt.create({
      userId: students[4]._id,
      categoryScores: {
        'Quantitative Aptitude': 100,
        'Logical Reasoning': 80,
        'Verbal Ability': 100,
        'Data Interpretation': 100
      },
      overallScore: 95,
      takenAt: new Date(Date.now() - 3600000 * 24 * 2)
    });

    // 9. Seed Communication Answers
    console.log('Seeding student communication answers...');
    await CommunicationAnswer.create({
      userId: students[0]._id,
      question: 'Tell me about yourself.',
      answerText: 'I am a final year computer science student. I have built full stack web applications and managed backend APIs using Node.js and MongoDB. I recently developed an e-commerce microservice platform where I reduced database query latencies by 25 percent. I enjoy solving algorithmic challenges on platforms like LeetCode and working in agile teams.',
      score: 90,
      feedback: ['Excellent answer! Specific, quantitative, and well structured.']
    });

    await CommunicationAnswer.create({
      userId: students[4]._id,
      question: 'Tell me about yourself.',
      answerText: 'I am an electronics and communication student specialized in VLSI design. I have simulated complex logic gates using Verilog and ModelSim. In my major project, I developed an 8-bit ALU circuit which achieved 400MHz clock rates under layout testing. I am eager to apply my microelectronic knowledge at product companies.',
      score: 92,
      feedback: ['Excellent answer! Highly specific to hardware engineering domain.']
    });

    // 10. Seed Companies
    console.log('Seeding company records...');
    const companiesData = [
      {
        name: 'Google',
        minCgpa: 8.5,
        requiredSkills: [
          { name: 'Data Structures & Algorithms', minLevel: 4 },
          { name: 'Web Development (React/Node)', minLevel: 3 }
        ],
        departments: ['CSE'],
        description: 'Software Engineer Role - focus on design and implementation of highly scalable applications.'
      },
      {
        name: 'Microsoft',
        minCgpa: 8.0,
        requiredSkills: [
          { name: 'Data Structures & Algorithms', minLevel: 4 },
          { name: 'Java/C++ Programming', minLevel: 4 }
        ],
        departments: ['CSE', 'ECE'],
        description: 'SDE Role - write core code for cloud platforms, operating systems, or productivity suites.'
      },
      {
        name: 'Qualcomm',
        minCgpa: 7.5,
        requiredSkills: [
          { name: 'Embedded Systems & Microcontrollers', minLevel: 4 },
          { name: 'Verilog/VHDL', minLevel: 4 },
          { name: 'Digital Electronics', minLevel: 3 }
        ],
        departments: ['ECE'],
        description: 'Hardware System Engineer - write firmware drivers and simulate digital circuits on SOC testbeds.'
      },
      {
        name: 'Intel',
        minCgpa: 8.0,
        requiredSkills: [
          { name: 'VLSI Design', minLevel: 4 },
          { name: 'Verilog/VHDL', minLevel: 3 }
        ],
        departments: ['ECE'],
        description: 'Silicon Architect - design post-layout silicon chips, microprocessors, and custom logic blocks.'
      },
      {
        name: 'Tata Motors',
        minCgpa: 7.0,
        requiredSkills: [
          { name: 'CAD & SolidWorks', minLevel: 4 },
          { name: 'Thermodynamics & Heat Transfer', minLevel: 3 }
        ],
        departments: ['Mechanical'],
        description: 'Graduate Engineer Trainee - design structural frames and thermal heat shields in heavy commercial trucks.'
      },
      {
        name: 'L&T Technology Services',
        minCgpa: 6.5,
        requiredSkills: [
          { name: 'CAD & SolidWorks', minLevel: 3 },
          { name: 'Robotics & Automation', minLevel: 3 }
        ],
        departments: ['Mechanical', 'ECE'],
        description: 'Automation Engineer - draft mechanical CAD profiles and implement PLC automation routines.'
      },
      {
        name: 'TCS',
        minCgpa: 6.0,
        requiredSkills: [
          { name: 'Python Programming', minLevel: 2 },
          { name: 'Database Management (SQL/NoSQL)', minLevel: 2 }
        ],
        departments: ['CSE', 'ECE', 'Mechanical'],
        description: 'Systems Engineer - entry-level role handling client IT support, software maintenance, and testing.'
      },
      {
        name: 'Infosys',
        minCgpa: 6.0,
        requiredSkills: [
          { name: 'Java/C++ Programming', minLevel: 2 },
          { name: 'Web Development (React/Node)', minLevel: 2 }
        ],
        departments: ['CSE', 'ECE', 'Mechanical'],
        description: 'Systems Associate - entry-level developer for database support and front-end interface adjustments.'
      }
    ];
    await Company.insertMany(companiesData);
    console.log('Seeded companies.');

    // 11. Run Scoring Calculations for All Students
    console.log('Calculating initial scores and histories...');
    for (let s of students) {
      const scores = await calculateScore(s);
      await saveScoreHistory(s._id, scores.breakdown, scores.total);
      
      // Seed historical records for charts
      await ScoreHistory.create({
        userId: s._id,
        breakdown: {
          technical: Math.max(scores.breakdown.technical - 15, 0),
          resume: Math.max(scores.breakdown.resume - 10, 0),
          projects: Math.max(scores.breakdown.projects - 20, 0),
          communication: Math.max(scores.breakdown.communication - 10, 0),
          coding: Math.max(scores.breakdown.coding - 10, 0),
          aptitude: Math.max(scores.breakdown.aptitude - 15, 0)
        },
        total: Math.max(scores.total - 12, 0),
        date: new Date(Date.now() - 3600000 * 24 * 30)
      });

      await ScoreHistory.create({
        userId: s._id,
        breakdown: {
          technical: Math.max(scores.breakdown.technical - 5, 0),
          resume: Math.max(scores.breakdown.resume - 5, 0),
          projects: Math.max(scores.breakdown.projects - 10, 0),
          communication: Math.max(scores.breakdown.communication - 5, 0),
          coding: Math.max(scores.breakdown.coding - 5, 0),
          aptitude: Math.max(scores.breakdown.aptitude - 5, 0)
        },
        total: Math.max(scores.total - 5, 0),
        date: new Date(Date.now() - 3600000 * 24 * 15)
      });
    }

    console.log('Database seeding successfully completed.');
    if (shouldDisconnect) {
      await mongoose.disconnect();
      console.log('Mongoose disconnected.');
    }
  } catch (error) {
    console.error('Seeding error details:', error);
    if (shouldDisconnect) {
      process.exit(1);
    } else {
      throw error;
    }
  }
};

// Check if run directly from command line
if (require.main === module) {
  seedDB(true);
}

module.exports = seedDB;
