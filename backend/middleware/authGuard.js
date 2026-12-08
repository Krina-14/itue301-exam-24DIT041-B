const jwt = require('jsonwebtoken');

// Verifies the Bearer JWT in the Authorization header and attaches { id, role } to req.user.
function authGuard(req, res, next) {
  const authHeader = req.headers.authorization;

  // Reject immediately if the header is missing or does not use the Bearer scheme.
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required: missing Bearer token',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verify signature and expiry using the secret from environment variables.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
}

module.exports = authGuard;
