const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Connect to MongoDB
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/aptitude', require('./routes/aptitude'));
app.use('/api/communication', require('./routes/communication'));
app.use('/api/companies', require('./routes/companies'));
app.use('/api/admin', require('./routes/admin'));

// Basic health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'SkillBridge AI Server is running' });
});

// Serve static uploads if needed (e.g. dummy resume file retrieval)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Start Listening
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
