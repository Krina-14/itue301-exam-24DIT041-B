const mongoose = require('mongoose');

// Connect to MongoDB using the URI from environment variables so credentials are never hardcoded.
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is missing in environment variables');
  }

  // Mongoose manages the connection pool automatically for all models.
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
