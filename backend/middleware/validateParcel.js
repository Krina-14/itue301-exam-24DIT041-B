const ALLOWED_SERVICES = ['standard', 'express'];

// Validates POST /parcels payload up front so malformed requests fail fast before hitting MongoDB.
function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;

  // Ensure destinationCity is a non-empty string.
  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity must be a non-empty string',
    });
  }

  // Ensure weightKg is provided as an actual finite number (not string, null, or NaN).
  if (typeof weightKg !== 'number' || Number.isNaN(weightKg)) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a valid number',
    });
  }

  // Allow serviceType to be omitted (defaults to 'standard'), otherwise enforce enum values.
  if (serviceType !== undefined && !ALLOWED_SERVICES.includes(serviceType)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  // Ensure an originHubId value is provided in the request body.
  if (!originHubId || String(originHubId).trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'originHubId is required',
    });
  }

  return next();
}

module.exports = validateParcel;
