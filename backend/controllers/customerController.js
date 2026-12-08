const Customer = require('../models/Customer');

// Lists all registered accounts for admins, explicitly excluding password hashes.
async function listCustomers(req, res, next) {
  try {
    const customers = await Customer.find().sort({ createdAt: -1 }).select('-password');

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listCustomers,
};
