// Catch-all 404 middleware for requests that do not match any defined route.
function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
}

module.exports = notFound;
