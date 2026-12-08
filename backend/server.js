const path = require('path');
const express = require('express');
const cors = require('cors');

// Load environment variables from backend/.env before reading process.env values.
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const connectDB = require('./config/db');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Enable Cross-Origin Resource Sharing and JSON request body parsing.
app.use(cors());
app.use(express.json());

// Basic health check endpoint under the required /api/v1/ base path.
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running' });
});

// Register 404 and global error handlers after all application routes.
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first so the server never accepts requests without a database connection.
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SwiftParcel server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

// Start the server only when executed directly (allows importing app for tests if needed).
if (require.main === module) {
  startServer();
}

module.exports = app;
