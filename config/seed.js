// config/seed.js — Run with: node config/seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Article  = require('../models/Article');
const Topic    = require('../models/Topic');

const ARTICLES = [
  { title: 'Advantages and Constraints of a Hybrid Model K-12 E-Learning Assistant Chatbot', journal: 'IEEE Access', year: 2020, keywords: ['chatbot', 'e-learning', 'K-12'], witIntent: 'cbot_paper' },
  { title: 'Using the SOCIO Chatbot for UML Modeling: A Second Family of Experiments on Usability', journal: 'IEEE Access', year: 2022, keywords: ['chatbot', 'UML', 'usability'], witIntent: 'cbot_paper' },
  { title: 'Xatkit: A Multimodal Low-Code Chatbot Development Framework', journal: 'IEEE Access', year: 2020, keywords: ['chatbot', 'low-code', 'NLP'], witIntent: 'cbot_paper' },
  { title: 'KBot: A Knowledge Graph Based ChatBot for Natural Language Understanding', journal: 'IEEE Access', year: 2020, keywords: ['chatbot', 'knowledge graph', 'NLU'], witIntent: 'cbot_paper' },
  { title: 'An AI-Based Medical Chatbot Model for Infectious Disease Prediction', journal: 'IEEE Access', year: 2022, keywords: ['chatbot', 'AI', 'healthcare'], witIntent: 'cbot_paper' },
  { title: 'Bio-Inspiring Learning Style Chatbot Inventory Using Brain Computing Interface', journal: 'IEEE Access', year: 2020, keywords: ['chatbot', 'BCI', 'e-learning'], witIntent: 'cbot_paper' },
  { title: 'Marginal Deep Architecture: Stacking Feature Learning Modules', journal: 'IEEE Access', year: 2019, keywords: ['deep learning', 'neural network', 'architecture'], witIntent: 'cbot_paper' },
  { title: 'A Conversation-Driven Approach for Chatbot Management', journal: 'IEEE Access', year: 2022, keywords: ['chatbot', 'CMP', 'management'], witIntent: 'cbot_paper' },
  { title: 'DCD-Based Joint Sparse Channel Estimation for OFDM', journal: 'IEEE Access', year: 2021, keywords: ['OFDM', 'channel estimation', 'signal processing'], witIntent: 'cbot_info' },
  { title: 'An Agile-Based Integrated Framework for Mobile Application Development', journal: 'IEEE Access', year: 2020, keywords: ['agile', 'Scrum', 'mobile'], witIntent: 'cbot_info' },
  { title: 'Using the SOCIO Chatbot for UML Modelling: A Family of Experiments', journal: 'IEEE Trans. Soft. Eng.', year: 2023, keywords: ['chatbot', 'UML', 'experiment'], witIntent: 'cbot_paper' },
  { title: 'Machine Learning for IoT Data Analysis in Smart Buildings', journal: 'IEEE Access', year: 2021, keywords: ['machine learning', 'IoT', 'smart building'], witIntent: 'cbot_paper' },
  { title: 'Deep Learning Approaches for Natural Language Processing', journal: 'IEEE Access', year: 2021, keywords: ['deep learning', 'NLP', 'BERT'], witIntent: 'cbot_paper' },
  { title: 'Neural Network Optimization Techniques for Edge Computing', journal: 'IEEE Access', year: 2022, keywords: ['neural network', 'edge computing', 'optimization'], witIntent: 'cbot_paper' },
  { title: 'IoT Sensor Fusion for Autonomous Vehicle Navigation', journal: 'IEEE Access', year: 2021, keywords: ['IoT', 'sensor fusion', 'autonomous'], witIntent: 'cbot_paper' },
  { title: 'Transfer Learning in Medical Image Classification', journal: 'IEEE Access', year: 2022, keywords: ['machine learning', 'transfer learning', 'medical'], witIntent: 'cbot_paper' },
  { title: 'Federated Learning for Privacy-Preserving AI Models', journal: 'IEEE Access', year: 2023, keywords: ['machine learning', 'federated', 'privacy'], witIntent: 'cbot_paper' },
  { title: 'Convolutional Neural Networks for Industrial Defect Detection', journal: 'IEEE Access', year: 2020, keywords: ['neural network', 'CNN', 'defect detection'], witIntent: 'cbot_paper' },
  { title: 'AI-Powered Solar Irradiation Forecasting Models', journal: 'IEEE Access', year: 2021, keywords: ['AI', 'solar', 'forecasting'], witIntent: 'cbot_paper' },
  { title: 'Reinforcement Learning for Adaptive Robot Control Systems', journal: 'IEEE Access', year: 2022, keywords: ['machine learning', 'reinforcement', 'control'], witIntent: 'cbot_paper' },
];

const USERS = [
  {
    studentId: '20211234',
    email:     '20211234@unitec.edu',
    password:  'student123',
    name:      'Joel Ramiro Caballero',
    role:      'student',
    faculty:   'Faculty of Engineering',
    campus:    'San Pedro Sula, Honduras',
    semester:  '2024 — Semester 2',
    advisor:   'Eng. José Luis Ordóñez',
  },
  {
    studentId: 'ADV-001',
    email:     'advisor@unitec.edu',
    password:  'advisor123',
    name:      'María Alicia Reyes',
    role:      'advisor',
    faculty:   'Faculty of Engineering',
  },
  {
    studentId: 'ADM-001',
    email:     'admin@unitec.edu',
    password:  'admin123',
    name:      'Admin User',
    role:      'admin',
    faculty:   'Administration',
  },
];

const DEMO_TOPICS = [
  { name: 'Machine learning classification', status: 'cr', confidence: 94, matchedKeywords: ['machine learning'] },
  { name: 'IoT sensor fusion',               status: 'cr', confidence: 89, matchedKeywords: ['iot'] },
  { name: 'Neural network optimization',     status: 'cr', confidence: 91, matchedKeywords: ['neural network'] },
  { name: 'Climate change mitigation',       status: 'nr', confidence: 8,  matchedKeywords: ['climate'] },
  { name: 'Robotics path planning',          status: 'nr', confidence: 15, matchedKeywords: ['robotics'] },
  { name: 'ML in healthcare diagnostics',    status: 'sr', confidence: 45, matchedKeywords: [] },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅  Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany(), Article.deleteMany(), Topic.deleteMany()]);
    console.log('🗑️   Cleared existing data');

    // Seed articles
    await Article.insertMany(ARTICLES);
    console.log(`📚  Inserted ${ARTICLES.length} Scopus articles`);

    // Seed users (passwords hashed by pre-save hook)
    const createdUsers = await Promise.all(USERS.map((u) => User.create(u)));
    console.log(`👥  Inserted ${createdUsers.length} users`);

    // Seed demo topics for student user
    const studentUser = createdUsers.find((u) => u.role === 'student');
    const topicsWithUser = DEMO_TOPICS.map((t) => ({ ...t, user: studentUser._id }));
    await Topic.insertMany(topicsWithUser);
    console.log(`📝  Inserted ${topicsWithUser.length} demo topics for ${studentUser.name}`);

    console.log('\n🎉  Seed complete!');
    console.log('─────────────────────────────────────────────');
    console.log('Login credentials:');
    USERS.forEach((u) => console.log(`  ${u.role.padEnd(8)} ${u.email} / ${u.password}`));
    console.log('─────────────────────────────────────────────');
    process.exit(0);
  } catch (err) {
    console.error('❌  Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
