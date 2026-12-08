// Computes courier charge in rupees using the fixed SwiftParcel tariff formula.
function calculateCharge(weightKg, serviceType) {
  // Base tariff: Rs 50 flat handling fee plus Rs 20 per kilogram.
  const baseCharge = 50 + 20 * weightKg;

  // Express service adds a 1.5x priority multiplier over standard shipping.
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;

  // Round to the nearest whole rupee so amounts match UI and invoices.
  return Math.round(finalCharge);
}

module.exports = { calculateCharge };
