// Global Express error-handling middleware that normalizes Mongoose and runtime errors into clean JSON.
function errorHandler(err, req, res, next) {
  // Mongoose schema validation failure (missing required fields, regex, min/max, enum).
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // MongoDB duplicate key error (e.g., duplicate email or duplicate trackingId).
  if (err.code === 11000) {
    const field = err.keyValue ? Object.keys(err.keyValue)[0] : 'Record';
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  // Mongoose invalid ObjectId cast error (e.g., malformed :id parameter).
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid id',
    });
  }

  // Fallback for explicit HTTP errors or unexpected failures; never expose stack traces to clients.
  const status = err.status || 500;
  return res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}

module.exports = errorHandler;
