// Role-based access guard factory: allows the request only if req.user.role is in the allowed roles.
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to perform this action',
      });
    }
    return next();
  };
}

module.exports = authorize;
