const path = require('path');
const express = require('express');
const cors = require('cors');

// 1. Load environment variables before anything else reads process.env.
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

// 2. Database connector and once-registered notification listener.
const connectDB = require('./config/db');
require('./listeners/notificationListener');

const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const customerRoutes = require('./routes/customerRoutes');

const app = express();

// 3. Global middleware order: CORS (exposing X-Cache to browser) -> request logger -> JSON body parser.
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(requestLogger);
app.use(express.json());

// 4. Health check and resource routers mounted under /api/v1.
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'SwiftParcel API is running' });
});
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api/v1/customers', customerRoutes);

// 5. Fallback 404 and global error handler must always be registered last.
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first so the server never serves requests without an active DB connection.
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

if (require.main === module) {
  startServer();
}

module.exports = app;
