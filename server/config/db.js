const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const seedDB = require('../utils/seed');

let mongoServer;

const connectDB = async () => {
  const connUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillbridge_ai';
  try {
    // Attempt standard local connection with a 2-second timeout
    const conn = await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`MongoDB Connected (Standard): ${conn.connection.host}`);

    // If standard DB is connected, check if users collection is empty
    const User = require('../models/User');
    const studentCount = await User.countDocuments({});
    if (studentCount === 0) {
      console.log('Local database is empty. Executing seed sequence...');
      await seedDB(false); // Seed without disconnecting Mongoose
    }
  } catch (error) {
    console.log('Standard MongoDB connection refused. Starting programmatic in-memory server...');
    try {
      // Boot MongoMemoryServer
      mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();

      // Connect to memory instance
      const conn = await mongoose.connect(memoryUri);
      console.log(`MongoDB Connected (In-Memory Fallback): ${conn.connection.host}`);

      // Auto-seed
      console.log('Auto-seeding in-memory database records...');
      await seedDB(false); // Seed without disconnecting Mongoose

      // Save reference to prevent garbage collection
      global.mongoMemoryServer = mongoServer;
    } catch (memError) {
      console.error(`Fatal in-memory server boot error: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
