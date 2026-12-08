// Generates a unique-looking tracking ID: 'SP' + epoch milliseconds + 3 random digits.
function generateTrackingId() {
  // Pad with leading zeros so the random suffix is always 3 digits (000-999).
  const randomSuffix = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `SP${Date.now()}${randomSuffix}`;
}

module.exports = { generateTrackingId };
