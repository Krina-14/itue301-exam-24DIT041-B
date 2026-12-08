const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { listCustomers } = require('../controllers/customerController');

const router = express.Router();

// Admin-only endpoint to inspect the customer & staff directory.
router.get('/', authGuard, authorize('admin'), listCustomers);

module.exports = router;
