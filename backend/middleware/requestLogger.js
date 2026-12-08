// Global request logger that prints method, original path, final status code, and response duration.
function requestLogger(req, res, next) {
  const startTime = Date.now();

  // Wait until the response is sent so res.statusCode reflects the final status set by routes/errors.
  res.on('finish', () => {
    const durationMs = Date.now() - startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${durationMs} ms]`);
  });

  next();
}

module.exports = requestLogger;
